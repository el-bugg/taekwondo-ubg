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

const BERITA_BINTANG = {
  judul: 'Mahasiswa Universitas Bumigora Sabet Tujuh Medali di Kejuaraan Taekwondo Bintang Mataram Cup 2',
  slug: 'mahasiswa-universitas-bumigora-sabet-tujuh-medali-di-kejuaraan-taekwondo-bintang-mataram-cup-2',
  kategori: 'Kejuaraan',
  sumberNama: 'Lombok Post',
  sumberUrl:
    'https://lombokpost.jawapos.com/pendidikan/2507030111/mahasiswa-universitas-bumi-gora-sabet-tujuh-medali-di-kejuaraan-taekwondo-bintang-mataram-cup-2',
  gambarUrl: '/berita/ubg-7-medali-bintang-mataram-cup-2-lombokpost.jpg',
  tanggalTerbit: new Date(Date.UTC(2025, 6, 3)),
  isi: `Universitas Bumigora kembali menorehkan prestasi di ajang Kejuaraan Taekwondo Bintang Mataram Cup 2 tingkat Provinsi NTB. Tujuh medali berhasil dibawa pulang oleh perwakilan mahasiswa UBG, terdiri dari tiga medali emas, dua medali perak, dan dua medali perunggu.

Peraih medali:
• Kamiruddin — Juara 1 Kyorugi Senior Under 76 Kg Putra
• Istiqomah Fathonah — Juara 1 Kyorugi Senior Under 46 Kg Putri
• Wana Rizki Ramadhani — Juara 1 Poomsae Individual Putri
• Lola Apriza — Juara 2 Kyorugi Senior Under 63 Kg Putri
• Ria Permata Andini — Juara 2 Kyorugi Senior Under 54 Kg Putri
• Ahmad Zaki Aldrin — Juara 3 Kyorugi Senior Under 58 Kg Putra
• Muhammad Ghazi Sahasika Putra — Juara 3 Kyorugi Senior Under 54 Kg Putra

Rektor Universitas Bumigora Prof. Anthony Anggrawan menyampaikan apresiasi atas pencapaian tersebut. Menurutnya, prestasi ini adalah cerminan dari potensi luar biasa, disiplin, dan semangat juang yang tinggi, serta menjadi teladan bagi mahasiswa lainnya. Ia juga menegaskan komitmen kampus untuk terus mendukung pengembangan bakat dan potensi mahasiswa, baik di bidang akademik maupun non-akademik.

Kejuaraan Taekwondo Bintang Mataram Cup 2 tingkat Provinsi NTB digelar pada 27–29 Juni 2025 di Arena Budaya Universitas Mataram. Para mahasiswa UBG menunjukkan performa di berbagai kategori, baik Kyorugi (pertarungan) maupun Poomsae (jurus).

Sumber: Lombok Post (3 Juli 2025).`,
}

try {
  if (!(await tableExists('Achievement')) || !(await tableExists('News')) || !(await tableExists('SiteSetting'))) {
    console.log('Tabel belum tersedia; migrasi v9 dilewati.')
    process.exit(0)
  }

  let changes = 0

  // Tidak ada lagi tingkat "Kota": prestasi tingkat kota/regional masuk ke Provinsi.
  const tingkatFix = await client.execute({
    sql: `UPDATE "Achievement"
          SET "tingkat" = 'Provinsi'
          WHERE lower(trim(COALESCE("tingkat", ''))) IN ('kota', 'city', 'regional')`,
    args: [],
  })
  changes += tingkatFix.rowsAffected

  // Tambahkan berita Bintang Mataram Cup 2 2025 dari sumber Lombok Post.
  const exists = await client.execute({
    sql: 'SELECT 1 FROM "News" WHERE "slug" = ?',
    args: [BERITA_BINTANG.slug],
  })
  if (exists.rows.length === 0) {
    await client.execute({
      sql: `INSERT INTO "News" ("id", "judul", "slug", "isi", "kategori", "gambarUrl", "sumberNama", "sumberUrl", "status", "tanggalTerbit", "createdAt")
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PUBLISHED', ?, ?)`,
      args: [
        randomUUID(),
        BERITA_BINTANG.judul,
        BERITA_BINTANG.slug,
        BERITA_BINTANG.isi,
        BERITA_BINTANG.kategori,
        BERITA_BINTANG.gambarUrl,
        BERITA_BINTANG.sumberNama,
        BERITA_BINTANG.sumberUrl,
        BERITA_BINTANG.tanggalTerbit.toISOString(),
        new Date().toISOString(),
      ],
    })
    changes += 1
  }

  if (!(await getSetting('seed_berita_v9'))) {
    await setSetting('seed_berita_v9', '1')
  }

  await setSetting('schema_version', '9')
  console.log(changes > 0 ? `Migrasi v9 selesai (${changes} perubahan).` : 'Migrasi v9 sudah aktif.')
} finally {
  client.close()
}
