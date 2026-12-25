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

async function setSetting(key, value) {
  await client.execute({
    sql: 'INSERT INTO "SiteSetting" ("id", "key", "value") VALUES (?, ?, ?) ON CONFLICT("key") DO UPDATE SET "value" = excluded."value"',
    args: [randomUUID(), key, value],
  })
}

const TINGKAT_RULES = [
  ['Internasional', ['%internasional%', '%international%']],
  ['Nasional', ['%nasional%', '%national%']],
  ['Provinsi', ['%provinsi%', '%wilayah%', '%regional%', '%bintang mataram%']],
  ['Kota', ['%kota%', '%unram cup%']],
  ['Universitas', ['%universitas%', '%university%']],
]

try {
  if (!(await tableExists('Achievement')) || !(await tableExists('Officer')) || !(await tableExists('SiteSetting'))) {
    console.log('Tabel belum tersedia; migrasi v8 dilewati.')
    process.exit(0)
  }

  let changes = 0

  const achievementColumns = await columns('Achievement')
  if (!achievementColumns.includes('tingkat')) {
    await client.execute('ALTER TABLE "Achievement" ADD COLUMN "tingkat" TEXT')
    changes += 1
  }

  const officerColumns = await columns('Officer')
  if (!officerColumns.includes('jurusan')) {
    await client.execute('ALTER TABLE "Officer" ADD COLUMN "jurusan" TEXT')
    changes += 1
  }

  // Isi tingkat kejuaraan yang masih kosong berdasarkan nama kejuaraan.
  for (const [tingkat, patterns] of TINGKAT_RULES) {
    for (const pattern of patterns) {
      const result = await client.execute({
        sql: `UPDATE "Achievement"
              SET "tingkat" = ?
              WHERE ("tingkat" IS NULL OR trim("tingkat") = '')
                AND lower("kejuaraan") LIKE ?`,
        args: [tingkat, pattern],
      })
      changes += result.rowsAffected
    }
  }

  // Lengkapi jurusan pengurus dari data prestasi yang namanya sama (jika tersedia).
  const officerFill = await client.execute({
    sql: `UPDATE "Officer"
          SET "jurusan" = (
            SELECT a."jurusan"
            FROM "Achievement" a
            WHERE a."namaAtlet" = "Officer"."nama"
              AND a."jurusan" IS NOT NULL
              AND trim(a."jurusan") <> ''
            ORDER BY a."tahun" DESC
            LIMIT 1
          )
          WHERE ("jurusan" IS NULL OR trim("jurusan") = '')
            AND EXISTS (
              SELECT 1 FROM "Achievement" a
              WHERE a."namaAtlet" = "Officer"."nama"
                AND a."jurusan" IS NOT NULL
                AND trim(a."jurusan") <> ''
            )`,
  })
  changes += officerFill.rowsAffected

  await setSetting('schema_version', '8')
  console.log(changes > 0 ? `Migrasi v8 selesai (${changes} perubahan).` : 'Migrasi v8 sudah aktif.')
} finally {
  client.close()
}
