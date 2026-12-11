import path from 'node:path'
import { PrismaClient } from '@prisma/client'
import { PrismaLibSQL } from '@prisma/adapter-libsql'

function resolveDatabaseUrl() {
  const raw = process.env.DATABASE_URL || 'file:./dev.db'
  if (!raw.startsWith('file:')) return raw
  if (raw === 'file:./dev.db') {
    return 'file:' + path.join(process.cwd(), 'prisma', 'dev.db').split(path.sep).join('/')
  }
  return raw
}

const prisma = new PrismaClient({
  adapter: new PrismaLibSQL({
    url: resolveDatabaseUrl(),
    authToken: process.env.DATABASE_AUTH_TOKEN,
  }),
})

const confirmedSettings: Record<string, string> = {
  site_name: 'Taekwondo UBG',
  site_logo: '/logo.jpg',
  footer_description: 'Unit Kegiatan Mahasiswa Taekwondo Universitas Bumigora.',
  home_title: 'Latih Diri, Raih Prestasi',
  home_accent: 'Jadilah Juara',
  home_tagline: 'Bergabunglah dengan komunitas Taekwondo UBG dan kembangkan potensi diri Anda.',
  tahun_berdiri: '2012',
  about_intro: 'Sejarah, visi misi, dan struktur pengurus organisasi UKM.',
  contact_instagram: '@taekwondoubg_',
  carrd_url: 'https://taekwondoubg.carrd.co/',
  maps_url: 'https://maps.app.goo.gl/SuPXhjX85kvNPXDD8',
  wa_channel: 'https://whatsapp.com/channel/0029VbBOJTx2UPBEo6ZZ5i0K',
  rain_plan: 'Ajukan izin ruang latihan secara berkala. Tentukan satu orang untuk mengecek dan mengumumkan tempat cadangan saat hujan.',
  history_text: 'UKM Taekwondo Universitas Bumigora menjadi wadah bagi mahasiswa untuk berlatih, mengembangkan kemampuan, dan membangun sikap disiplin.',
  vision_text: 'Menjadi wadah pembinaan Taekwondo yang berprestasi, disiplin, dan terbuka bagi mahasiswa.',
  mission_text: 'Menyelenggarakan latihan yang teratur dan aman.\nMengembangkan kemampuan Kyorugi dan Poomsae.\nMembentuk sikap disiplin, sportif, dan bertanggung jawab.',
}

const publicLetters = [
  {
    slug: 'surat-izin-orang-tua',
    judul: 'Surat Izin Orang Tua',
    deskripsi: 'Surat izin orang tua/wali untuk kegiatan latihan, kejuaraan, atau kegiatan luar kampus.',
    fileUrl: '/templates/surat-izin-orang-tua.html',
    urutan: 1,
  },
  {
    slug: 'surat-keterangan-aktif-organisasi',
    judul: 'Surat Keterangan Aktif Organisasi',
    deskripsi: 'Surat keterangan bahwa anggota aktif dalam UKM Taekwondo Universitas Bumigora.',
    fileUrl: '/templates/surat-keterangan-aktif-organisasi.html',
    urutan: 2,
  },
] as const

async function main() {
  for (const [key, value] of Object.entries(confirmedSettings)) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: {},
      create: { key, value },
    })
  }

  for (const letter of publicLetters) {
    await prisma.letterTemplate.upsert({
      where: { slug: letter.slug },
      update: {},
      create: { ...letter, visibility: 'PUBLIC' },
    })
  }

  console.log('Seed selesai: pengaturan resmi dan template surat publik siap.')
}

main()
  .catch(error => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
