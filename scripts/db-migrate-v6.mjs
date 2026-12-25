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

const JADWAL_SEED = [
  {
    hari: 'Selasa',
    jamMulai: '19:00',
    jamSelesai: '21:30',
    lokasi: 'Dojang UKM Taekwondo UBG, Lapangan Universitas Bumigora',
    keterangan: 'Malam Rabu',
  },
  {
    hari: 'Jumat',
    jamMulai: '19:00',
    jamSelesai: '21:30',
    lokasi: 'Dojang UKM Taekwondo UBG, Lapangan Universitas Bumigora',
    keterangan: 'Malam Sabtu',
  },
]

const PESERTA = [
  'Muhammad Ghazi Sahasika Putra (Ilmu Komputer) — Juara 2 Kyorugi Pemula Senior Putra',
  'Raditya Anwar (Ilmu Komputer) — Juara 2 Kyorugi Prestasi Senior Putra',
  'Lola Apriza (Hukum) — Juara 2 Kyorugi Pemula Senior Putri',
  'Wana Rizki Ramadhani (Ilmu Komputer) — Juara 2 Kyorugi Pemula Senior Putri',
  'Yazid Arrizal Akbar (Teknologi Informasi) — Juara 1 Kyorugi Pemula Senior Putra',
  'Ramzy Maulana (Ilmu Komputer) — Juara 1 Kyorugi Pemula Senior Putra',
  'Nasriani Ayuningsih (Ilmu Komputer) — Juara 2 Kyorugi Pemula Senior Putri',
  'I Gede Nala Amertha Ditha (Manajemen) — Juara 2 Kyorugi Pemula Senior Putra',
  'Latifa Berliana Putri (Desain Komunikasi Visual) — Juara 1 Poomsae Pemula Senior Putri',
]

const NEWS_SEED = [
  {
    judul: 'Mahasiswa Universitas Bumigora Raih 9 Prestasi di Kejuaraan Taekwondo Regional',
    slug: 'mahasiswa-universitas-bumigora-raih-9-prestasi-di-kejuaraan-taekwondo-regional',
    kategori: 'Kejuaraan',
    sumberNama: 'RRI.co.id',
    sumberUrl:
      'https://rri.co.id/mataram/olimpik/2484142/mahasiswa-universitas-bumigora-raih-9-prestasi-di-kejuaraan-taekwondo-regional',
    gambarUrl: '/berita/ubg-9-prestasi-taekwondo-regional-rri.jpg',
    tanggalTerbit: new Date(Date.UTC(2026, 5, 11)),
    isi: `Sebanyak sembilan mahasiswa Universitas Bumigora (UBG) meraih gelar juara di berbagai kategori pada Kejuaraan Taekwondo Tingkat Regional Tahun 2026 yang diikuti atlet dari sejumlah perguruan tinggi dan klub taekwondo.

Peraih prestasi tersebut:
${PESERTA.map(item => `• ${item}`).join('\n')}

Wakil Rektor III Bidang Kemahasiswaan Universitas Bumigora, Lilik Widyawati, mengapresiasi capaian tersebut. Menurutnya, keberhasilan ini merupakan hasil latihan yang konsisten, kedisiplinan, serta komitmen mahasiswa dalam mengembangkan kemampuan di bidang olahraga. Ia berharap prestasi ini menjadi motivasi bagi mahasiswa lain untuk terus mengembangkan bakat, minat, dan kemampuan, baik di bidang akademik maupun non-akademik.

Sumber: RRI.co.id (11 Juni 2026).`,
  },
  {
    judul: 'Mahasiswa Universitas Bumigora Raih Sembilan Prestasi pada Kejuaraan Taekwondo Tingkat Regional Tahun 2026',
    slug: 'mahasiswa-universitas-bumigora-raih-sembilan-prestasi-pada-kejuaraan-taekwondo-tingkat-regional-tahun-2026',
    kategori: 'Kejuaraan',
    sumberNama: 'SUARANTB.com',
    sumberUrl:
      'https://suarantb.com/2026/06/09/mahasiswa-universitas-bumigora-raih-sembilan-prestasi-pada-kejuaraan-taekwondo-tingkat-regional-tahun-2026/',
    gambarUrl: '/berita/ubg-9-prestasi-taekwondo-regional-suarantb.jpg',
    tanggalTerbit: new Date(Date.UTC(2026, 5, 9)),
    isi: `Prestasi kembali ditorehkan mahasiswa Universitas Bumigora (UBG). Sembilan mahasiswa UBG berhasil meraih gelar juara pada berbagai kategori dalam Kejuaraan Taekwondo Tingkat Regional Tahun 2026 yang diikuti atlet dari berbagai perguruan tinggi dan klub taekwondo.

Mahasiswa yang meraih prestasi:
${PESERTA.map(item => `• ${item}`).join('\n')}

Wakil Rektor III Bidang Kemahasiswaan Universitas Bumigora, Lilik Widyawati, menyampaikan apresiasi tinggi. Menurutnya, prestasi tersebut adalah hasil proses latihan yang konsisten, kedisiplinan, serta semangat untuk terus berkembang dan berkompetisi secara sehat. Universitas Bumigora berkomitmen mendukung pengembangan prestasi mahasiswa melalui pembinaan dan kesempatan mengikuti kompetisi regional, nasional, hingga internasional.

Sumber: SUARANTB.com (9 Juni 2026).`,
  },
]

try {
  if (!(await tableExists('User'))) {
    console.log('Database kosong; migrasi v6 dilewati (skema dibuat oleh db-init).')
    process.exit(0)
  }

  const achievementColumns = await columns('Achievement')
  const additions = [
    ['nim', '"nim" TEXT'],
    ['jurusan', '"jurusan" TEXT'],
    ['instagram', '"instagram" TEXT'],
    ['tanggal', '"tanggal" DATETIME'],
  ]
  let added = 0
  for (const [name, definition] of additions) {
    if (!achievementColumns.includes(name)) {
      await client.execute(`ALTER TABLE "Achievement" ADD COLUMN ${definition}`)
      added += 1
    }
  }

  if (!(await tableExists('Translation'))) {
    await client.execute(`CREATE TABLE IF NOT EXISTS "Translation" (
      "key" TEXT NOT NULL PRIMARY KEY,
      "value" TEXT NOT NULL
    )`)
    added += 1
  }

  if (!(await getSetting('seed_jadwal_v6'))) {
    const count = await client.execute('SELECT count(*) AS total FROM "TrainingSchedule"')
    if (Number(count.rows[0]?.total ?? 0) === 0) {
      for (const row of JADWAL_SEED) {
        await client.execute({
          sql: 'INSERT INTO "TrainingSchedule" ("id", "hari", "jamMulai", "jamSelesai", "lokasi", "keterangan") VALUES (?, ?, ?, ?, ?, ?)',
          args: [randomUUID(), row.hari, row.jamMulai, row.jamSelesai, row.lokasi, row.keterangan],
        })
      }
      added += JADWAL_SEED.length
    }
    await setSetting('seed_jadwal_v6', '1')
  }

  if (!(await getSetting('seed_berita_v6'))) {
    for (const item of NEWS_SEED) {
      const exists = await client.execute({ sql: 'SELECT 1 FROM "News" WHERE "slug" = ?', args: [item.slug] })
      if (exists.rows.length > 0) continue
      await client.execute({
        sql: `INSERT INTO "News" ("id", "judul", "slug", "isi", "kategori", "gambarUrl", "sumberNama", "sumberUrl", "status", "tanggalTerbit", "createdAt")
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PUBLISHED', ?, ?)`,
        args: [
          randomUUID(),
          item.judul,
          item.slug,
          item.isi,
          item.kategori,
          item.gambarUrl,
          item.sumberNama,
          item.sumberUrl,
          item.tanggalTerbit.toISOString(),
          new Date().toISOString(),
        ],
      })
      added += 1
    }
    await setSetting('seed_berita_v6', '1')
  }

  await setSetting('schema_version', '6')
  console.log(added > 0 ? `Migrasi v6 selesai (${added} perubahan).` : 'Migrasi v6 sudah aktif.')
} finally {
  client.close()
}
