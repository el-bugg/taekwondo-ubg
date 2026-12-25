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

const UNRAM_CUP = 'Kejuaraan Taekwondo Unram Cup 1 2026'
const BINTANG_CUP = 'Kejuaraan Bintang Mataram Cup 2 2025'
const BALI_CHAMPIONS = 'Kejuaraan Nasional Taekwondo Wilayah 6 dan Open Bali Champions 2023'

const PRESTASI_SEED = [
  {
    id: 'ach-v7-unram-01',
    judul: 'Juara 2 Kyorugi Pemula Senior Putra',
    kejuaraan: UNRAM_CUP,
    kategori: 'Kyorugi',
    namaAtlet: 'Muhammad Ghazi Sahasika Putra',
    jurusan: 'S1 Ilmu Komputer',
    tahun: 2026,
    tanggal: null,
    fotoUrl: null,
  },
  {
    id: 'ach-v7-unram-02',
    judul: 'Juara 2 Kyorugi Prestasi Senior Putra',
    kejuaraan: UNRAM_CUP,
    kategori: 'Kyorugi',
    namaAtlet: 'Raditya Anwar',
    jurusan: 'S1 Ilmu Komputer',
    tahun: 2026,
    tanggal: null,
    fotoUrl: null,
  },
  {
    id: 'ach-v7-unram-03',
    judul: 'Juara 2 Kyorugi Pemula Senior Putri',
    kejuaraan: UNRAM_CUP,
    kategori: 'Kyorugi',
    namaAtlet: 'Lola Apriza',
    jurusan: 'S1 Hukum',
    tahun: 2026,
    tanggal: null,
    fotoUrl: null,
  },
  {
    id: 'ach-v7-unram-04',
    judul: 'Juara 2 Kyorugi Pemula Senior Putri',
    kejuaraan: UNRAM_CUP,
    kategori: 'Kyorugi',
    namaAtlet: 'Wana Rizki Ramadhani',
    jurusan: 'S1 Ilmu Komputer',
    tahun: 2026,
    tanggal: null,
    fotoUrl: null,
  },
  {
    id: 'ach-v7-unram-05',
    judul: 'Juara 1 Kyorugi Pemula Senior Putra',
    kejuaraan: UNRAM_CUP,
    kategori: 'Kyorugi',
    namaAtlet: 'Yazid Arrizal Akbar',
    jurusan: 'S1 Teknologi Informasi',
    tahun: 2026,
    tanggal: null,
    fotoUrl: null,
  },
  {
    id: 'ach-v7-unram-06',
    judul: 'Juara 1 Kyorugi Pemula Senior Putra',
    kejuaraan: UNRAM_CUP,
    kategori: 'Kyorugi',
    namaAtlet: 'Ramzy Maulana',
    jurusan: 'S1 Ilmu Komputer',
    tahun: 2026,
    tanggal: null,
    fotoUrl: null,
  },
  {
    id: 'ach-v7-unram-07',
    judul: 'Juara 2 Kyorugi Pemula Senior Putri',
    kejuaraan: UNRAM_CUP,
    kategori: 'Kyorugi',
    namaAtlet: 'Nasriani Ayuningsih',
    jurusan: 'S1 Ilmu Komputer',
    tahun: 2026,
    tanggal: null,
    fotoUrl: null,
  },
  {
    id: 'ach-v7-unram-08',
    judul: 'Juara 2 Kyorugi Pemula Senior Putra',
    kejuaraan: UNRAM_CUP,
    kategori: 'Kyorugi',
    namaAtlet: 'I Gede Nala Amertha Ditha',
    jurusan: 'S1 Manajemen',
    tahun: 2026,
    tanggal: null,
    fotoUrl: null,
  },
  {
    id: 'ach-v7-unram-09',
    judul: 'Juara 1 Poomsae Pemula Senior Putri',
    kejuaraan: UNRAM_CUP,
    kategori: 'Poomsae',
    namaAtlet: 'Latifa Berliana Putri',
    jurusan: 'S1 Desain Komunikasi Visual',
    tahun: 2026,
    tanggal: null,
    fotoUrl: null,
  },
  {
    id: 'ach-v7-bintang-01',
    judul: 'Juara 1 Kyorugi Senior Under 76 Kg Putra',
    kejuaraan: BINTANG_CUP,
    kategori: 'Kyorugi',
    namaAtlet: 'Kamiruddin',
    jurusan: null,
    tahun: 2025,
    tanggal: '2025-07-01T00:00:00.000Z',
    fotoUrl: null,
  },
  {
    id: 'ach-v7-bintang-02',
    judul: 'Juara 1 Kyorugi Senior Under 46 Kg Putri',
    kejuaraan: BINTANG_CUP,
    kategori: 'Kyorugi',
    namaAtlet: 'Istiqomah Fathonah',
    jurusan: null,
    tahun: 2025,
    tanggal: '2025-07-01T00:00:00.000Z',
    fotoUrl: null,
  },
  {
    id: 'ach-v7-bintang-03',
    judul: 'Juara 1 Poomsae Individual Putri',
    kejuaraan: BINTANG_CUP,
    kategori: 'Poomsae',
    namaAtlet: 'Wana Rizki Ramadhani',
    jurusan: 'S1 Ilmu Komputer',
    tahun: 2025,
    tanggal: '2025-07-01T00:00:00.000Z',
    fotoUrl: null,
  },
  {
    id: 'ach-v7-bintang-04',
    judul: 'Juara 2 Kyorugi Senior Under 63 Kg Putri',
    kejuaraan: BINTANG_CUP,
    kategori: 'Kyorugi',
    namaAtlet: 'Lola Apriza',
    jurusan: 'S1 Hukum',
    tahun: 2025,
    tanggal: '2025-07-01T00:00:00.000Z',
    fotoUrl: null,
  },
  {
    id: 'ach-v7-bintang-05',
    judul: 'Juara 2 Kyorugi Senior Under 54 Kg Putri',
    kejuaraan: BINTANG_CUP,
    kategori: 'Kyorugi',
    namaAtlet: 'Ria Permata Andini',
    jurusan: null,
    tahun: 2025,
    tanggal: '2025-07-01T00:00:00.000Z',
    fotoUrl: null,
  },
  {
    id: 'ach-v7-bintang-06',
    judul: 'Juara 3 Kyorugi Senior Under 58 Kg Putra',
    kejuaraan: BINTANG_CUP,
    kategori: 'Kyorugi',
    namaAtlet: 'Ahmad Zaki Aldrin',
    jurusan: 'S1 Ilmu Komputer',
    tahun: 2025,
    tanggal: '2025-07-01T00:00:00.000Z',
    fotoUrl: null,
  },
  {
    id: 'ach-v7-bintang-07',
    judul: 'Juara 3 Kyorugi Senior Under 54 Kg Putra',
    kejuaraan: BINTANG_CUP,
    kategori: 'Kyorugi',
    namaAtlet: 'Muhammad Ghazi Sahasika Putra',
    jurusan: 'S1 Ilmu Komputer',
    tahun: 2025,
    tanggal: '2025-07-01T00:00:00.000Z',
    fotoUrl: null,
  },
  {
    id: 'ach-v7-bali-01',
    judul: 'Juara 2 Kyorugi Senior Putra Under 65',
    kejuaraan: BALI_CHAMPIONS,
    kategori: 'Kyorugi',
    namaAtlet: 'M. Firman Hartadi',
    jurusan: 'S1 Akuntansi',
    tahun: 2023,
    tanggal: '2023-07-07T00:00:00.000Z',
    fotoUrl: '/prestasi/m-firman-hartadi.jpg',
  },
  {
    id: 'ach-v7-bali-02',
    judul: 'Juara 1 Kyorugi Senior Putra Under 63',
    kejuaraan: BALI_CHAMPIONS,
    kategori: 'Kyorugi',
    namaAtlet: 'Muhammad Yusril',
    jurusan: 'S1 Ilmu Komputer',
    tahun: 2023,
    tanggal: '2023-07-07T00:00:00.000Z',
    fotoUrl: '/prestasi/muhammad-yusril.jpg',
  },
  {
    id: 'ach-v7-bali-03',
    judul: 'Juara 2 Poomsae Senior Putri',
    kejuaraan: BALI_CHAMPIONS,
    kategori: 'Poomsae',
    namaAtlet: "Baiq Lulu'il Mansyuro",
    jurusan: 'S1 Ilmu Komputer',
    tahun: 2023,
    tanggal: '2023-07-07T00:00:00.000Z',
    fotoUrl: '/prestasi/baiq-luluil-mansyuro.jpg',
  },
]

try {
  if (!(await tableExists('Achievement')) || !(await tableExists('SiteSetting'))) {
    console.log('Tabel belum tersedia; migrasi v7 dilewati.')
    process.exit(0)
  }

  if (await getSetting('seed_prestasi_v7')) {
    console.log('Migrasi v7 sudah aktif.')
  } else {
  let inserted = 0
  for (const item of PRESTASI_SEED) {
    const result = await client.execute({
      sql: `INSERT OR IGNORE INTO "Achievement"
            ("id", "judul", "kejuaraan", "kategori", "namaAtlet", "nim", "jurusan", "instagram", "tahun", "tanggal", "fotoUrl")
            VALUES (?, ?, ?, ?, ?, NULL, ?, NULL, ?, ?, ?)`,
      args: [
        item.id,
        item.judul,
        item.kejuaraan,
        item.kategori,
        item.namaAtlet,
        item.jurusan,
        item.tahun,
        item.tanggal,
        item.fotoUrl,
      ],
    })
    if (result.rowsAffected > 0) inserted += 1
  }

  await setSetting('seed_prestasi_v7', '1')
  console.log(inserted > 0 ? `Migrasi v7 selesai (${inserted} prestasi ditambahkan).` : 'Migrasi v7 selesai (data prestasi sudah ada).')
  }
} finally {
  client.close()
}
