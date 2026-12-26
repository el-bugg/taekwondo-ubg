import path from 'node:path'
import { createClient } from '@libsql/client'

function resolveDatabaseUrl() {
  const raw = process.env.DATABASE_URL || 'file:./dev.db'
  if (!raw.startsWith('file:')) return raw
  if (raw === 'file:./dev.db') {
    return 'file:' + path.join(process.cwd(), 'prisma', 'dev.db').split(path.sep).join('/')
  }
  return raw
}

const client = createClient({
  url: resolveDatabaseUrl(),
  authToken: process.env.DATABASE_AUTH_TOKEN,
})

async function tableExists(name) {
  const result = await client.execute({
    sql: "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",
    args: [name],
  })
  return result.rows.length > 0
}

async function columnsOf(table) {
  const result = await client.execute(`PRAGMA table_info("${table}")`)
  return new Set(result.rows.map(row => String(row.name)))
}

try {
  if (!(await tableExists('Achievement'))) {
    console.log('Tabel Achievement belum tersedia; migrasi v11 dilewati.')
    process.exit(0)
  }

  const columns = await columnsOf('Achievement')
  let changes = 0

  if (!columns.has('deskripsi')) {
    await client.execute('ALTER TABLE "Achievement" ADD COLUMN "deskripsi" TEXT')
    changes += 1
  }

  if (!columns.has('beritaUrl')) {
    await client.execute('ALTER TABLE "Achievement" ADD COLUMN "beritaUrl" TEXT')
    changes += 1
  }

  console.log(changes > 0 ? `Migrasi v11 selesai (${changes} kolom ditambahkan).` : 'Migrasi v11 sudah aktif.')
} finally {
  client.close()
}
