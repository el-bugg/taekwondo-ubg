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

async function getSetting(key) {
  const result = await client.execute({ sql: 'SELECT "value" FROM "SiteSetting" WHERE "key" = ?', args: [key] })
  return result.rows[0] ? String(result.rows[0].value) : null
}

async function setSetting(key, value) {
  await client.execute({
    sql: 'INSERT INTO "SiteSetting" ("id", "key", "value") VALUES (?, ?, ?) ON CONFLICT("key") DO UPDATE SET "value" = excluded."value"',
    args: [randomUUID(), key, value],
  })
}

const PERIODE_AKTIF = '2024 - sekarang'
const PERIODE_ARSIP = '2023 - 2024'

// Daftar pengurus 2023 - 2024 sesuai draf kepengurusan UKM Taekwondo UBG.
const PENGURUS_2023 = [
  { nama: 'Lalu Puguh Aryasyapitra', jabatan: 'Ketua Umum' },
  { nama: 'Siti Nurchaliza', jabatan: 'Sekretaris' },
  { nama: 'Baiq Shella Azzahra', jabatan: 'Bendahara' },
  { nama: 'I Gede Pandu', jabatan: 'Koordinator Divisi Perlengkapan' },
  { nama: 'Diana', jabatan: 'Anggota Divisi Perlengkapan' },
  { nama: 'Badri Alhakim', jabatan: 'Anggota Divisi Perlengkapan' },
  { nama: 'Lestari Ayu Apriani', jabatan: 'Anggota Divisi Perlengkapan' },
  { nama: 'Farhan', jabatan: 'Koordinator Divisi Humas' },
  { nama: 'Tandur', jabatan: 'Anggota Divisi Humas' },
  { nama: 'Arda', jabatan: 'Anggota Divisi Humas' },
  { nama: 'Nugroho', jabatan: 'Anggota Divisi Humas' },
  { nama: 'Muhammad Yusril', jabatan: 'Koordinator Divisi Media' },
  { nama: 'M. Alvin Albarri', jabatan: 'Anggota Divisi Media' },
  { nama: 'Lina Susanti', jabatan: 'Anggota Divisi Media' },
]

try {
  if (!(await tableExists('Officer')) || !(await tableExists('SiteSetting'))) {
    console.log('Tabel belum tersedia; migrasi v10 dilewati.')
    process.exit(0)
  }

  let changes = 0

  const periodeAktif = await client.execute({
    sql: `UPDATE "Officer"
          SET "periode" = ?
          WHERE "periode" IS NULL
             OR trim("periode") = ''
             OR lower(trim("periode")) LIKE 'periode belum%'`,
    args: [PERIODE_AKTIF],
  })
  changes += periodeAktif.rowsAffected

  for (let index = 0; index < PENGURUS_2023.length; index += 1) {
    const officer = PENGURUS_2023[index]
    const exists = await client.execute({
      sql: 'SELECT 1 FROM "Officer" WHERE "periode" = ? AND lower("nama") = lower(?) AND "jabatan" = ?',
      args: [PERIODE_ARSIP, officer.nama, officer.jabatan],
    })
    if (exists.rows.length > 0) continue
    await client.execute({
      sql: `INSERT INTO "Officer" ("id", "nama", "jabatan", "periode", "urutan")
            VALUES (?, ?, ?, ?, ?)`,
      args: [randomUUID(), officer.nama, officer.jabatan, PERIODE_ARSIP, index],
    })
    changes += 1
  }

  if (!(await getSetting('seed_pengurus_v10'))) {
    await setSetting('seed_pengurus_v10', '1')
  }

  await setSetting('schema_version', '10')
  console.log(changes > 0 ? `Migrasi v10 selesai (${changes} perubahan).` : 'Migrasi v10 sudah aktif.')
} finally {
  client.close()
}
