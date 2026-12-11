import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { createClient } from '@libsql/client'
import { readFileSync } from 'node:fs'

function resolveUrl() {
  const raw = process.env.DATABASE_URL || 'file:./dev.db'
  if (!raw.startsWith('file:')) return raw
  if (raw === 'file:./dev.db') {
    return 'file:' + path.join(process.cwd(), 'prisma', 'dev.db').split(path.sep).join('/')
  }
  return raw
}

const client = createClient({
  url: resolveUrl(),
  authToken: process.env.DATABASE_AUTH_TOKEN,
})

const sql = readFileSync(new URL('../prisma/schema.sql', import.meta.url), 'utf8')
const statements = sql
  .split(';')
  .map(statement => statement.trim())
  .filter(statement => statement && !statement.split('\n').every(line => line.trim().startsWith('--')))

const publicLetters = [
  {
    judul: 'Surat Izin Orang Tua',
    slug: 'surat-izin-orang-tua',
    deskripsi: 'Surat izin orang tua/wali untuk kegiatan latihan, kejuaraan, atau kegiatan luar kampus.',
    fileUrl: '/templates/surat-izin-orang-tua.html',
    urutan: 1,
  },
  {
    judul: 'Surat Keterangan Aktif Organisasi',
    slug: 'surat-keterangan-aktif-organisasi',
    deskripsi: 'Surat keterangan bahwa anggota aktif dalam UKM Taekwondo Universitas Bumigora.',
    fileUrl: '/templates/surat-keterangan-aktif-organisasi.html',
    urutan: 2,
  },
]

try {
  for (const statement of statements) {
    await client.execute(statement)
  }
  for (const letter of publicLetters) {
    await client.execute({
      sql: `INSERT OR IGNORE INTO "LetterTemplate" ("id", "judul", "slug", "deskripsi", "fileUrl", "visibility", "urutan")
        VALUES (?, ?, ?, ?, ?, 'PUBLIC', ?)`,
      args: [randomUUID(), letter.judul, letter.slug, letter.deskripsi, letter.fileUrl, letter.urutan],
    })
  }
  const tables = await client.execute("SELECT count(*) AS total FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
  console.log(`Skema database siap (${tables.rows[0]?.total ?? 0} tabel).`)
} finally {
  client.close()
}
