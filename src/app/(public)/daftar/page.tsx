import { PrismaClient } from '@prisma/client'
import { redirect } from 'next/navigation'

const prisma = new PrismaClient()

async function submitForm(formData: FormData) {
  'use server'
  
  const nama = formData.get('nama') as string
  const nim = formData.get('nim') as string
  const fakultas = formData.get('fakultas') as string
  const prodi = formData.get('prodi') as string
  const angkatan = formData.get('angkatan') as string
  const noWa = formData.get('noWa') as string
  const email = formData.get('email') as string
  const sabukSaatIni = formData.get('sabukSaatIni') as string
  const alasan = formData.get('alasan') as string

  await prisma.registration.create({
    data: {
      nama, nim, fakultas, prodi, angkatan, noWa, email, sabukSaatIni, alasan
    }
  })

  redirect('/daftar?success=1')
}

export default function Daftar({
  searchParams,
}: {
  searchParams: { success?: string }
}) {
  return (
    <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold mb-8 text-center">Pendaftaran Anggota Baru</h1>
      
      {searchParams.success ? (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">Berhasil! </strong>
          <span className="block sm:inline">Pendaftaran Anda telah kami terima. Admin akan segera menghubungi Anda.</span>
        </div>
      ) : (
        <form action={submitForm} className="space-y-6 bg-white p-8 shadow rounded-lg">
          <div>
            <label className="block text-sm font-medium text-gray-700">Nama Lengkap</label>
            <input required type="text" name="nama" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">NIM</label>
            <input required type="text" name="nim" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input required type="email" name="email" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Fakultas</label>
              <select required name="fakultas" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border">
                <option value="">Pilih Fakultas</option>
                <option value="Teknik">Teknik</option>
                <option value="Ilmu Komputer">Ilmu Komputer</option>
                <option value="Ekonomi dan Bisnis">Ekonomi dan Bisnis</option>
                <option value="Desain">Desain</option>
                <option value="Kesehatan">Kesehatan</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Program Studi</label>
              <select required name="prodi" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border">
                <option value="">Pilih Program Studi</option>
                <option value="Teknik Informatika">Teknik Informatika</option>
                <option value="Sistem Informasi">Sistem Informasi</option>
                <option value="Manajemen">Manajemen</option>
                <option value="Akuntansi">Akuntansi</option>
                <option value="Desain Komunikasi Visual">Desain Komunikasi Visual</option>
                <option value="Farmasi">Farmasi</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Angkatan</label>
              <input required type="text" name="angkatan" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">No WhatsApp</label>
              <input required type="text" name="noWa" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Sabuk Saat Ini</label>
            <select name="sabukSaatIni" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border">
              <option value="Putih">Putih</option>
              <option value="Kuning">Kuning</option>
              <option value="Hijau">Hijau</option>
              <option value="Biru">Biru</option>
              <option value="Merah">Merah</option>
              <option value="Hitam">Hitam</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Alasan Bergabung</label>
            <textarea required name="alasan" rows={3} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border"></textarea>
          </div>
          <button type="submit" className="w-full bg-red-700 text-white py-2 px-4 rounded-md hover:bg-red-800 font-medium">
            Kirim Pendaftaran
          </button>
        </form>
      )}
    </div>
  )
}
