import prisma from '@/lib/prisma'

const WINDOW_MS = 15 * 60 * 1000
const MAX_PER_EMAIL = 5
const MAX_PER_IP = 20

async function checkKey(key: string, max: number) {
  const entry = await prisma.rateLimit.findUnique({ where: { key } })
  const now = Date.now()
  if (!entry || entry.resetAt.getTime() <= now) return { allowed: true, retryAfter: 0 }
  if (entry.count >= max) {
    return { allowed: false, retryAfter: Math.ceil((entry.resetAt.getTime() - now) / 1000) }
  }
  return { allowed: true, retryAfter: 0 }
}

async function bumpKey(key: string, max: number, windowMs: number) {
  const now = new Date()
  const entry = await prisma.rateLimit.findUnique({ where: { key } })
  if (!entry || entry.resetAt.getTime() <= now.getTime()) {
    await prisma.rateLimit.upsert({
      where: { key },
      update: { count: 1, resetAt: new Date(now.getTime() + windowMs) },
      create: { key, count: 1, resetAt: new Date(now.getTime() + windowMs) },
    })
  } else if (entry.count < max) {
    await prisma.rateLimit.update({ where: { key }, data: { count: { increment: 1 } } })
  }
}

export async function checkLoginRateLimit(email: string, ip: string) {
  const emailCheck = await checkKey(`email:${email}`.slice(0, 200), MAX_PER_EMAIL)
  if (!emailCheck.allowed) return emailCheck
  return checkKey(`ip:${ip}`.slice(0, 200), MAX_PER_IP)
}

export async function recordLoginFailure(email: string, ip: string) {
  await bumpKey(`email:${email}`.slice(0, 200), MAX_PER_EMAIL, WINDOW_MS)
  await bumpKey(`ip:${ip}`.slice(0, 200), MAX_PER_IP, WINDOW_MS)
}

export async function clearLoginFailures(email: string) {
  await prisma.rateLimit.deleteMany({ where: { key: `email:${email}`.slice(0, 200) } })
}

export async function consumeRateLimit(bucket: string, max: number, windowMs: number) {
  const key = `limit:${bucket}`.slice(0, 200)
  const now = new Date()
  const entry = await prisma.rateLimit.findUnique({ where: { key } })
  if (!entry || entry.resetAt.getTime() <= now.getTime()) {
    await prisma.rateLimit.upsert({
      where: { key },
      update: { count: 1, resetAt: new Date(now.getTime() + windowMs) },
      create: { key, count: 1, resetAt: new Date(now.getTime() + windowMs) },
    })
    return { allowed: true, retryAfter: 0 }
  }
  if (entry.count >= max) {
    return { allowed: false, retryAfter: Math.ceil((entry.resetAt.getTime() - now.getTime()) / 1000) }
  }
  await prisma.rateLimit.update({ where: { key }, data: { count: { increment: 1 } } })
  return { allowed: true, retryAfter: 0 }
}
