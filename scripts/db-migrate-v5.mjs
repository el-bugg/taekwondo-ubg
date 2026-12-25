import path from 'node:path'
import { randomUUID } from 'node:crypto'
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

const SLOGAN_UPDATES = [
  { key: 'home_title', from: 'Latih Diri, Raih Prestasi', to: 'Taekwondo UBG,' },
  { key: 'home_accent', from: 'Jadilah Juara', to: 'GO FIGHT' },
]

try {
  if (!(await tableExists('SiteSetting'))) {
    console.log('Database kosong; migrasi v5 dilewati (skema dibuat oleh db-init).')
    process.exit(0)
  }

  let updated = 0
  for (const item of SLOGAN_UPDATES) {
    const result = await client.execute({
      sql: 'UPDATE "SiteSetting" SET "value" = ? WHERE "key" = ? AND "value" = ?',
      args: [item.to, item.key, item.from],
    })
    updated += Number(result.rowsAffected ?? 0)
  }

  await client.execute({
    sql: 'INSERT INTO "SiteSetting" ("id", "key", "value") VALUES (?, ?, ?) ON CONFLICT("key") DO UPDATE SET "value" = excluded."value"',
    args: [randomUUID(), 'schema_version', '5'],
  })
  console.log(updated > 0 ? `Migrasi v5 selesai (slogan beranda diperbarui: ${updated}).` : 'Migrasi v5 sudah aktif.')
} finally {
  client.close()
}
