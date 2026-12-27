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

const portrait = [780, 1040]
const landscape = [1040, 780]
const tall = [960, 1280]
const phone = [720, 1280]

// Album Makrab 2024-2026 yang sebelumnya hanya ditanam sebagai fallback di halaman publik.
// Sekarang dimasukkan ke database agar muncul dan bisa dikelola di menu Konten -> Galeri.
const ALBUMS = [
  {
    slug: 'makrab-2024',
    caption: 'Makrab 2024',
    tanggal: '2024-12-01T00:00:00.000Z',
    items: [
      [...portrait, 'Anggota berkumpul dan mengobrol di pasir dekat tenda dan pohon kelapa.'],
      [...portrait, 'Foto bersama seluruh peserta di area tenda, sebagian memberi tanda damai.'],
      [...portrait, 'Lima atlet berbaris di pasir dengan latar tebing hijau dan pohon kelapa.'],
      [...portrait, 'Barisan peserta berpose di antara tenda dan pepohonan kelapa.'],
      [...portrait, 'Suasana santai peserta di tepi tenda saat siang menuju sore.'],
      [...portrait, 'Peserta berpose bersama, sebagian melipat tangan dan tersenyum ke kamera.'],
      [...portrait, 'Foto kelompok dengan satu anggota memberi isyarat tangan ke kamera.'],
      [...portrait, 'Satu atlet mengambil sikap kuda-kuda di garis pantai sementara teman-temannya menonton.'],
    ],
  },
  {
    slug: 'makrab-2025',
    caption: 'Makrab 2025',
    tanggal: '2025-10-01T00:00:00.000Z',
    items: [
      [...landscape, 'Foto bersama seluruh anggota dengan banner UKM Taekwondo UBG di pantai.'],
      [...landscape, 'Barisan berdiri dan duduk berpose santai, banner dipegang di tengah.'],
      [...landscape, 'Anggota berpose dengan tangan terlipat di depan tebing hijau.'],
      [...landscape, 'Foto kelompok; banner UKM dipegang pada baris tengah.'],
      [...landscape, 'Baris depan duduk di pasir, baris belakang berdiri memegang banner.'],
      [...landscape, 'Sebagian anggota menunjuk banner UKM saat foto bersama.'],
      [...tall, 'Ambil gambar lebar: kelompok berdiri di belakang lingkaran api unggun.'],
      [...tall, 'Kelompok berpose di sekitar tempat api unggun di pasir.'],
      [...tall, 'Peserta duduk dan berdiri mengelilingi lingkaran api unggun.'],
      [...tall, 'Peserta melambaikan tangan ke kamera dari sekitar api unggun.'],
    ],
  },
  {
    slug: 'makrab-2026',
    caption: 'Makrab 2026',
    tanggal: '2026-12-01T00:00:00.000Z',
    items: [
      [...phone, 'Kelompok kecil peserta berpose di pantai dengan tebing hijau di belakang.'],
      [...phone, 'Barisan yang sama memberi jempol ke kamera, tenda biru terlihat di samping.'],
      [...phone, 'Foto kelompok dengan latar tenda biru dan pohon kelapa.'],
      [...phone, 'Empat anggota jongkok di baris depan, sisanya berdiri di pasir.'],
      [...phone, 'Peserta berkumpul di tepi pasir dengan tebing dan tenda di belakang.'],
    ],
  },
]

try {
  if (!(await tableExists('GalleryPost')) || !(await tableExists('GalleryItem')) || !(await tableExists('SiteSetting'))) {
    console.log('Tabel galeri belum tersedia; migrasi v13 dilewati.')
    process.exit(0)
  }

  let changes = 0
  const alreadySeeded = await getSetting('seed_gallery_makrab_2026')
  if (!alreadySeeded) {
    const now = new Date().toISOString()
    for (const album of ALBUMS) {
      const postId = `gallery-${album.slug}`
      const postResult = await client.execute({
        sql: `INSERT OR IGNORE INTO "GalleryPost" ("id", "caption", "tanggal", "ratio", "createdAt")
              VALUES (?, ?, ?, ?, ?)`,
        args: [postId, album.caption, album.tanggal, 'auto', now],
      })
      changes += postResult.rowsAffected

      for (let index = 0; index < album.items.length; index += 1) {
        const [width, height, caption] = album.items[index]
        const name = `${album.slug}-${String(index + 1).padStart(2, '0')}`
        const itemResult = await client.execute({
          sql: `INSERT OR IGNORE INTO "GalleryItem"
                ("id", "postId", "fotoUrl", "videoUrl", "caption", "ratio", "width", "height", "urutan", "createdAt")
                VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?, ?)`,
          args: [name, postId, `/galeri/${name}.jpeg`, caption, 'auto', width, height, index, now],
        })
        changes += itemResult.rowsAffected
      }
    }
    await client.execute({
      sql: `INSERT INTO "SiteSetting" ("id", "key", "value") VALUES (?, ?, ?)
            ON CONFLICT("key") DO UPDATE SET "value" = excluded."value"`,
      args: ['seed-gallery-makrab-2026', 'seed_gallery_makrab_2026', '1'],
    })
  }

  console.log(changes > 0 ? `Migrasi v13 selesai (${changes} data galeri ditambahkan).` : 'Migrasi v13 sudah aktif.')
} finally {
  client.close()
}
