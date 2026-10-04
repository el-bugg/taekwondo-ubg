import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  const passwordHash = await bcrypt.hash('password123', 10)

  // 1. Create Users
  const admin = await prisma.user.create({
    data: {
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

  const pelatih = await prisma.user.create({
    data: {
      nama: 'Pelatih Budi',
      email: 'pelatih@taekwondo-ubg.com',
      passwordHash,
      role: 'PELATIH',
      profile: {
        create: {
          noWa: '089876543210',
          sabukSaatIni: 'Hitam DAN 2',
        }
      }
    }
  })

  const anggota1 = await prisma.user.create({
    data: {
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

  const anggota2 = await prisma.user.create({
    data: {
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
  await prisma.trainingSchedule.createMany({
    data: [
      { hari: 'Senin', jamMulai: '15:30', jamSelesai: '17:30', lokasi: 'Lapangan Rektorat UBG', keterangan: 'Latihan Fisik' },
      { hari: 'Kamis', jamMulai: '15:30', jamSelesai: '17:30', lokasi: 'Lapangan Rektorat UBG', keterangan: 'Latihan Teknik' }
    ]
  })

  // 3. News
  await prisma.news.create({
    data: {
      judul: 'Penerimaan Anggota Baru 2026',
      slug: 'penerimaan-anggota-baru-2026',
      isi: 'Taekwondo UBG membuka pendaftaran untuk anggota baru. Mari bergabung dan kembangkan potensi diri Anda.',
      kategori: 'Pengumuman',
      status: 'PUBLISHED',
      tanggalTerbit: new Date()
    }
  })

  // 4. Achievement
  await prisma.achievement.create({
    data: {
      judul: 'Juara 1 Kyorugi Putra',
      kejuaraan: 'Kejuaraan Mahasiswa Nasional 2025',
      kategori: 'Kyorugi',
      namaAtlet: 'Budi Santoso',
      tahun: 2025
    }
  })

  // 5. Event
  await prisma.event.create({
    data: {
      judul: 'Ujian Kenaikan Sabuk Periode I 2026',
      deskripsi: 'Ujian kenaikan tingkat untuk seluruh anggota.',
      tanggal: new Date(new Date().setMonth(new Date().getMonth() + 1)),
      lokasi: 'GOR UBG',
      kategori: 'Ujian'
    }
  })

  // 6. Site Setting
  await prisma.siteSetting.createMany({
    data: [
      { key: 'site_name', value: 'Taekwondo UBG' },
      { key: 'contact_wa', value: '081234567890' },
      { key: 'contact_ig', value: '@taekwondo_ubg' }
    ]
  })

  // 7. Officer
  await prisma.officer.create({
    data: {
      nama: 'Siti Aminah',
      jabatan: 'Ketua Umum',
      periode: '2026-2027',
      urutan: 1
    }
  })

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
