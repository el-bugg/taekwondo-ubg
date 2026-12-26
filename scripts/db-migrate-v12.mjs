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

async function getSetting(key) {
  const result = await client.execute({ sql: 'SELECT "value" FROM "SiteSetting" WHERE "key" = ?', args: [key] })
  return result.rows[0] ? String(result.rows[0].value) : null
}

// Daftar anggota dari Proposal Pengajuan Inventaris UKM 2026 revisi 18 Des 2026, bagian 2.3 Daftar Anggota.
// Proposal hanya mencantumkan nama; kolom lain sengaja dibiarkan kosong.
const ANGGOTA_PROPOSAL_2026 = [
  'Ahmad Zaki Aldrin',
  'Kamiruddin',
  'Nurchalizah',
  'Mardiana',
  'Lola Apriza',
  'Istiqamah Fathonah',
  'Nasriani',
  'Wayan Nara',
  'Muhammad Ghazi Sahasika Putra',
  'Laela Komala Dewi',
  'Ramzy Maulana',
  'Raditya Anwar',
  'Verni Agustin',
  'Muhammad Taqi Hafizh Abdullah',
  'Deni Wardani',
  'Yazid Arrizal Akbar',
  'Rini Nuriksani',
  'Latifa Berliana Putri',
  'Ni Wayan Ayu Widya Ningsih',
  'M. Aditiya Krisna',
  'Randa Soraya Agustina',
  'Rahardian Reno Wardana',
  'Ni Wayan Narawitiani',
  'Restiani',
  'Baiq Galuh Putri Anjani',
  'Momi Purnama Sari',
  'Nursafira',
  'Afla Fatharani',
  'M. Lutpi Amin',
  'Surya Saputra',
  'Rafika Aulia',
]

try {
  if (!(await tableExists('SiteSetting'))) {
    console.log('Tabel SiteSetting belum tersedia; migrasi v12 dilewati.')
    process.exit(0)
  }

  await client.execute(`CREATE TABLE IF NOT EXISTS "Member" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nama" TEXT NOT NULL,
    "nim" TEXT,
    "prodi" TEXT,
    "angkatan" TEXT,
    "kontak" TEXT,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`)

  let changes = 0
  const alreadySeeded = await getSetting('seed_members_proposal_2026')
  if (!alreadySeeded) {
    for (let index = 0; index < ANGGOTA_PROPOSAL_2026.length; index += 1) {
      const id = `member-proposal-2026-${String(index + 1).padStart(2, '0')}`
      const result = await client.execute({
        sql: `INSERT OR IGNORE INTO "Member" ("id", "nama", "urutan", "createdAt", "updatedAt")
              VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
        args: [id, ANGGOTA_PROPOSAL_2026[index], index + 1],
      })
      changes += result.rowsAffected
    }
    await client.execute({
      sql: `INSERT INTO "SiteSetting" ("id", "key", "value") VALUES (?, ?, ?)
            ON CONFLICT("key") DO UPDATE SET "value" = excluded."value"`,
      args: ['seed-members-proposal-2026', 'seed_members_proposal_2026', '1'],
    })
  }

  console.log(changes > 0 ? `Migrasi v12 selesai (${changes} anggota dari proposal ditambahkan).` : 'Migrasi v12 sudah aktif.')
} finally {
  client.close()
}
