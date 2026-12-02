import { createClient } from '@libsql/client'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

const url = process.env.DATABASE_URL || 'file:./dev.db'

if (url.startsWith('file:')) {
  const result = spawnSync('npx', ['prisma', 'migrate', 'deploy'], { stdio: 'inherit', shell: true })
  if (result.status !== 0) process.exit(result.status ?? 1)
  process.exit(0)
}

// Database remote (Turso/libSQL): terapkan DDL idempoten dari prisma/schema.sql.
const client = createClient({
  url,
  authToken: process.env.DATABASE_AUTH_TOKEN,
})

const sql = readFileSync(new URL('../prisma/schema.sql', import.meta.url), 'utf8')
const statements = sql
  .split(';')
  .map(statement => statement.trim())
  .filter(statement => statement && !statement.split('\n').every(line => line.trim().startsWith('--')))

try {
  for (const statement of statements) {
    await client.execute(statement)
  }
  const tables = await client.execute("SELECT count(*) AS total FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
  console.log(`Skema database siap (${tables.rows[0]?.total ?? 0} tabel).`)
} finally {
  client.close()
}
