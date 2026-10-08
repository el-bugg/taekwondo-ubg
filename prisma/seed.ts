import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  const passwordHash = await bcrypt.hash('password123', 10)

  // 1. Create Users (idempotent: upsert by email/nim)
  await prisma.user.upsert({
    where: { email: 'admin@taekwondo-ubg.com' },
    update: {},
    create: {
      nama: 'Admin UKM',
      email: 'admin@taekwondo-ubg.com',
      nim: '000000',
      passwordHash,
      role: 'ADMIN',
      profile: {
        create: {
          fakultas: 'Ilmu Komputer',
          prodi: 'Teknik Informatika',
          angkatan: '2020',
          noWa: '081234567890',
          sabukSaatIni: 'Hitam',
        }
      }
    }
  })

  await prisma.user.upsert({
    where: { email: 'andi@mhs.ubg.ac.id' },
    update: {},
    create: {
      nama: 'Anggota Andi',
      email: 'andi@mhs.ubg.ac.id',
      nim: '210123',
      passwordHash,
      role: 'ANGGOTA',
      profile: {
        create: {
          fakultas: 'Ekonomi',
          prodi: 'Manajemen',
          angkatan: '2021',
          noWa: '085612341234',
          sabukSaatIni: 'Kuning',
        }
      }
    }
  })

  await prisma.user.upsert({
    where: { email: 'budi@mhs.ubg.ac.id' },
    update: {},
    create: {
      nama: 'Anggota Budi',
      email: 'budi@mhs.ubg.ac.id',
      nim: '210124',
      passwordHash,
      role: 'ANGGOTA',
      profile: {
        create: {
          fakultas: 'Teknik',
          prodi: 'Sipil',
          angkatan: '2021',
          noWa: '085612345678',
          sabukSaatIni: 'Putih',
        }
      }
    }
  })

  // 2. Training Schedule
  const existingSchedules = await prisma.trainingSchedule.count()
  if (existingSchedules === 0) {
    await prisma.trainingSchedule.createMany({
      data: [
        { hari: 'Senin', jamMulai: '15:30', jamSelesai: '17:30', lokasi: 'Lapangan Rektorat UBG', keterangan: 'Latihan Fisik' },
        { hari: 'Kamis', jamMulai: '15:30', jamSelesai: '17:30', lokasi: 'Lapangan Rektorat UBG', keterangan: 'Latihan Teknik' }
      ]
    })
  }

  // 3. News
  await prisma.news.upsert({
    where: { slug: 'penerimaan-anggota-baru-2026' },
    update: {},
    create: {
      judul: 'Penerimaan Anggota Baru 2026',
      slug: 'penerimaan-anggota-baru-2026',
      isi: 'Taekwondo UBG membuka pendaftaran untuk anggota baru. Mari bergabung dan kembangkan potensi diri Anda.',
      kategori: 'Pengumuman',
      status: 'PUBLISHED',
      tanggalTerbit: new Date()
    }
  })

  // 4. Achievement
  const existingAchievements = await prisma.achievement.count()
  if (existingAchievements === 0) {
    await prisma.achievement.create({
      data: {
        judul: 'Juara 1 Kyorugi Putra',
        kejuaraan: 'Kejuaraan Mahasiswa Nasional 2025',
        kategori: 'Kyorugi',
        namaAtlet: 'Budi Santoso',
        tahun: 2025
      }
    })
  }

  // 5. Event
  const existingEvents = await prisma.event.count()
  if (existingEvents === 0) {
    await prisma.event.create({
      data: {
        judul: 'Ujian Kenaikan Sabuk Periode I 2026',
        deskripsi: 'Ujian kenaikan tingkat untuk seluruh anggota.',
        tanggal: new Date(new Date().setMonth(new Date().getMonth() + 1)),
        lokasi: 'GOR UBG',
        kategori: 'Ujian'
      }
    })
  }

  // 6. Site Setting
  await prisma.siteSetting.upsert({
    where: { key: 'site_name' },
    update: {},
    create: { key: 'site_name', value: 'Taekwondo UBG' }
  })
  await prisma.siteSetting.upsert({
    where: { key: 'contact_wa' },
    update: {},
    create: { key: 'contact_wa', value: '081234567890' }
  })
  await prisma.siteSetting.upsert({
    where: { key: 'contact_ig' },
    update: {},
    create: { key: 'contact_ig', value: '@taekwondo_ubg' }
  })
  await prisma.siteSetting.upsert({
    where: { key: 'tahun_berdiri' },
    update: {},
    create: { key: 'tahun_berdiri', value: '2010' }
  })

  // 7. Officer
  const existingOfficers = await prisma.officer.count()
  if (existingOfficers === 0) {
    await prisma.officer.create({
      data: {
        nama: 'Siti Aminah',
        jabatan: 'Ketua Umum',
        periode: '2026-2027',
        urutan: 1,
        parentId: null
      }
    })
  }

  console.log('Seeding finished.')
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
