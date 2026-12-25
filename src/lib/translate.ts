import { createHash } from 'node:crypto'
import prisma from '@/lib/prisma'
import type { Lang } from '@/lib/i18n'

const memo = new Map<string, string>()

function parseGoogleSegments(data: unknown): string | null {
  if (!Array.isArray(data)) return null
  if (data.every(item => typeof item === 'string')) return (data as string[]).join('').trim() || null
  if (Array.isArray(data[0])) {
    const out = (data[0] as unknown[])
      .map(segment => (Array.isArray(segment) ? String(segment[0] ?? '') : ''))
      .join('')
      .trim()
    return out || null
  }
  return null
}

async function googleClients5(text: string): Promise<string | null> {
  try {
    const url = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=id&tl=en&q=${encodeURIComponent(text)}`
    const res = await fetch(url, {
      signal: AbortSignal.timeout(6000),
      headers: { 'User-Agent': 'Mozilla/5.0' },
      cache: 'no-store',
    })
    if (!res.ok) return null
    const data = (await res.json()) as unknown
    return parseGoogleSegments(data)
  } catch {
    return null
  }
}

async function googleGtx(text: string): Promise<string | null> {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=id&tl=en&dt=t&q=${encodeURIComponent(text)}`
    const res = await fetch(url, {
      signal: AbortSignal.timeout(6000),
      headers: { 'User-Agent': 'Mozilla/5.0' },
      cache: 'no-store',
    })
    if (!res.ok) return null
    const data = (await res.json()) as unknown
    return parseGoogleSegments(data)
  } catch {
    return null
  }
}

async function myMemory(text: string): Promise<string | null> {
  if (text.length > 450) return null
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=id|en`
    const res = await fetch(url, {
      signal: AbortSignal.timeout(6000),
      headers: { 'User-Agent': 'Mozilla/5.0' },
      cache: 'no-store',
    })
    if (!res.ok) return null
    const data = (await res.json()) as { responseData?: { translatedText?: string }; responseStatus?: number }
    const out = data?.responseData?.translatedText?.trim()
    if (!out || /MYMEMORY WARNING/i.test(out)) return null
    return out
  } catch {
    return null
  }
}

async function translateChunk(text: string): Promise<string> {
  return (await googleClients5(text)) ?? (await googleGtx(text)) ?? (await myMemory(text)) ?? text
}

function chunkText(text: string, limit = 1200): string[] {
  if (text.length <= limit) return [text]
  const chunks: string[] = []
  let current = ''
  for (const line of text.split(/(?<=\n)/)) {
    if (line.length > limit) {
      if (current) {
        chunks.push(current)
        current = ''
      }
      for (let i = 0; i < line.length; i += limit) chunks.push(line.slice(i, i + limit))
      continue
    }
    if (current.length + line.length > limit) {
      chunks.push(current)
      current = line
    } else {
      current += line
    }
  }
  if (current) chunks.push(current)
  return chunks
}

async function googleTranslate(text: string): Promise<string | null> {
  const chunks = chunkText(text)
  const parts = await Promise.all(chunks.map(async chunk => ({ source: chunk, result: await translateChunk(chunk) })))
  if (parts.every(part => part.result === part.source)) return null
  const out = parts.map(part => part.result).join('').trim()
  return out || null
}

async function translateOne(source: string, memoKey: string): Promise<string> {
  const cached = memo.get(memoKey)
  if (cached) return cached
  try {
    const row = await prisma.translation.findUnique({ where: { key: memoKey } })
    if (row) {
      memo.set(memoKey, row.value)
      return row.value
    }
  } catch {
    // cache table may not exist yet on an older deploy; fall through to live translation
  }
  const translated = await googleTranslate(source)
  if (!translated) return source
  memo.set(memoKey, translated)
  try {
    await prisma.translation.upsert({
      where: { key: memoKey },
      create: { key: memoKey, value: translated },
      update: { value: translated },
    })
  } catch {
    // ignore cache write failures
  }
  return translated
}

export async function translateText(text: string | null | undefined, lang: Lang): Promise<string> {
  const raw = text ?? ''
  const source = raw.trim()
  if (lang === 'id' || !source) return raw
  const key = 'en:' + createHash('sha256').update(source).digest('hex')
  const result = await translateOne(source, key)
  return raw.replace(source, result)
}

export async function translateMany(texts: (string | null | undefined)[], lang: Lang): Promise<string[]> {
  if (lang === 'id') return texts.map(item => item ?? '')
  const results: string[] = new Array(texts.length).fill('')
  const tasks: { index: number; source: string; key: string }[] = []
  texts.forEach((text, index) => {
    const raw = text ?? ''
    const source = raw.trim()
    if (!source) {
      results[index] = raw
      return
    }
    tasks.push({ index, source, key: 'en:' + createHash('sha256').update(source).digest('hex') })
  })

  let cursor = 0
  const worker = async () => {
    while (cursor < tasks.length) {
      const task = tasks[cursor++]
      const translated = await translateOne(task.source, task.key)
      results[task.index] = (texts[task.index] ?? '').replace(task.source, translated)
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, tasks.length) }, () => worker()))
  return results
}
