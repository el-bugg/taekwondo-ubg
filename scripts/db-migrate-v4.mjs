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

try {
  if (!(await tableExists('User'))) {
    console.log('Database kosong; migrasi v4 dilewati (skema dibuat oleh db-init).')
    process.exit(0)
  }

  let added = 0
  if (!(await tableExists('PasswordReset'))) {
    await client.execute(`CREATE TABLE IF NOT EXISTS "PasswordReset" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "userId" TEXT NOT NULL,
      "codeHash" TEXT NOT NULL,
      "expiresAt" DATETIME NOT NULL,
      "attempts" INTEGER NOT NULL DEFAULT 0,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`)
    added += 1
  }
  await client.execute('CREATE UNIQUE INDEX IF NOT EXISTS "PasswordReset_userId_key" ON "PasswordReset"("userId")')

  await client.execute({
    sql: 'INSERT INTO "SiteSetting" ("id", "key", "value") VALUES (?, ?, ?) ON CONFLICT("key") DO UPDATE SET "value" = excluded."value"',
    args: [randomUUID(), 'schema_version', '4'],
  })
  console.log(added > 0 ? `Migrasi v4 selesai (${added} perubahan).` : 'Skema v4 sudah aktif.')
} finally {
  client.close()
}
