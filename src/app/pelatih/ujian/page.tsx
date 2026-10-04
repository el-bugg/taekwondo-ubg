import prisma from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export default async function UjianSabukPage() {
  const anggotaList = await prisma.user.findMany({
    where: { role: 'ANGGOTA' },
    include: { profile: true }
  })
  
  const ujianList = await prisma.beltExam.findMany({
    include: { user: true },
    orderBy: { tanggal: 'desc' }
  })

  async function inputUjian(formData: FormData) {
    'use server'
    const userId = formData.get('userId') as string
    const tanggal = formData.get('tanggal') as string
    const keSabuk = formData.get('keSabuk') as string
    const hasil = formData.get('hasil') as string

    const user = await prisma.memberProfile.findUnique({ where: { userId } })
    if (!user) return

    await prisma.beltExam.create({
      data: {
        userId,
        tanggal: new Date(tanggal),
        dariSabuk: user.sabukSaatIni || 'Putih',
        keSabuk,
        hasil
      }
    })

    if (hasil === 'Lulus') {
      await prisma.memberProfile.update({
        where: { userId },
        data: { sabukSaatIni: keSabuk }
      })
    }
    revalidatePath('/pelatih/ujian')
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Input Ujian Sabuk</h1>
      
      <form action={inputUjian} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8 max-w-md">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium">Anggota</label>
            <select name="userId" className="w-full p-2 border rounded-md" required>
              {anggotaList.map(a => <option key={a.id} value={a.id}>{a.nama} - {a.profile?.sabukSaatIni}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium">Tanggal Ujian</label>
            <input type="date" name="tanggal" required className="w-full p-2 border rounded-md" />
          </div>
          <div>
            <label className="block text-sm font-medium">Sabuk Tujuan</label>
            <select name="keSabuk" required className="w-full p-2 border rounded-md">
              <option value="Kuning">Kuning</option>
              <option value="Hijau">Hijau</option>
              <option value="Biru">Biru</option>
              <option value="Merah">Merah</option>
              <option value="Hitam">Hitam</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium">Hasil</label>
            <select name="hasil" required className="w-full p-2 border rounded-md">
              <option value="Lulus">Lulus</option>
              <option value="Tidak Lulus">Tidak Lulus</option>
            </select>
          </div>
          <button type="submit" className="w-full bg-red-700 text-white p-2 rounded-md hover:bg-red-800">Simpan Hasil</button>
        </div>
      </form>

      <h2 className="text-xl font-bold mb-4">Riwayat Ujian</h2>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden p-4">
        <ul>
          {ujianList.map(u => (
            <li key={u.id} className="border-b py-2 flex justify-between">
              <span>{u.user.nama} (ke {u.keSabuk}) - {new Date(u.tanggal).toLocaleDateString()}</span>
              <span className={u.hasil === 'Lulus' ? 'text-green-600' : 'text-red-600'}>{u.hasil}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}