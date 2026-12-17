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

async function columns(table) {
  const result = await client.execute(`PRAGMA table_info("${table}")`)
  return result.rows.map(row => String(row.name))
}

try {
  if (!(await tableExists('User'))) {
    console.log('Database kosong; migrasi v3 dilewati (skema dibuat oleh db-init).')
    process.exit(0)
  }

  const userColumns = await columns('User')
  const additions = [
    ['totpSecret', '"totpSecret" TEXT'],
    ['totpEnabled', '"totpEnabled" BOOLEAN NOT NULL DEFAULT false'],
    ['totpBackupCodes', '"totpBackupCodes" TEXT'],
    ['totpLastUsedStep', '"totpLastUsedStep" INTEGER'],
  ]
  let added = 0
  for (const [name, definition] of additions) {
    if (!userColumns.includes(name)) {
      await client.execute(`ALTER TABLE "User" ADD COLUMN ${definition}`)
      added += 1
    }
  }

  if (!(await tableExists('RateLimit'))) {
    await client.execute(`CREATE TABLE IF NOT EXISTS "RateLimit" (
      "key" TEXT NOT NULL PRIMARY KEY,
      "count" INTEGER NOT NULL DEFAULT 0,
      "resetAt" DATETIME NOT NULL
    )`)
    added += 1
  }

  await client.execute({
    sql: 'INSERT INTO "SiteSetting" ("id", "key", "value") VALUES (?, ?, ?) ON CONFLICT("key") DO UPDATE SET "value" = excluded."value"',
    args: [randomUUID(), 'schema_version', '3'],
  })
  console.log(added > 0 ? `Migrasi v3 selesai (${added} perubahan).` : 'Skema v3 sudah aktif.')
} finally {
  client.close()
}
