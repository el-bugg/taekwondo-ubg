import { auth } from "@/lib/auth"
import prisma from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

export default async function ProfilAnggota() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { profile: true }
  })

  async function updateProfil(formData: FormData) {
    'use server'
    const s = await auth()
    if (!s?.user) return

    const noWa = formData.get('noWa') as string
    await prisma.memberProfile.upsert({
      where: { userId: s.user.id },
      update: { noWa },
      create: { userId: s.user.id, noWa }
    })
    revalidatePath('/anggota/profil')
  }

  async function ubahPassword(formData: FormData) {
    'use server'
    const s = await auth()
    if (!s?.user) return

    const passwordLama = formData.get('passwordLama') as string
    const passwordBaru = formData.get('passwordBaru') as string

    const u = await prisma.user.findUnique({ where: { id: s.user.id } })
    if (!u) return

    const valid = await bcrypt.compare(passwordLama, u.passwordHash)
    if (!valid) return

    const hash = await bcrypt.hash(passwordBaru, 10)
    await prisma.user.update({ where: { id: s.user.id }, data: { passwordHash: hash } })
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Profil Saya</h1>
      <div className="bg-white rounded-lg shadow p-6 max-w-2xl space-y-8">

        {/* Info readonly */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Nama</label>
            <input type="text" readOnly defaultValue={user?.nama || ''} className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3 bg-gray-50 text-gray-500 sm:text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input type="email" readOnly defaultValue={user?.email || ''} className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3 bg-gray-50 text-gray-500 sm:text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">NIM</label>
            <input type="text" readOnly defaultValue={user?.nim || '-'} className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3 bg-gray-50 text-gray-500 sm:text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Sabuk Saat Ini</label>
            <input type="text" readOnly defaultValue={user?.profile?.sabukSaatIni || 'Putih'} className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3 bg-gray-50 text-gray-500 sm:text-sm" />
          </div>
        </div>

        {/* Update WA */}
        <form action={updateProfil} className="border-t pt-6 space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Update Kontak</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700">Nomor WhatsApp</label>
            <input type="text" name="noWa" defaultValue={user?.profile?.noWa || ''} className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm" />
          </div>
          <button type="submit" className="bg-red-700 text-white px-4 py-2 rounded-md hover:bg-red-800 text-sm font-medium">Simpan Kontak</button>
        </form>

        {/* Ubah password */}
        <form action={ubahPassword} className="border-t pt-6 space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Ubah Password</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password Lama</label>
            <input type="password" name="passwordLama" required className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password Baru</label>
            <input type="password" name="passwordBaru" required className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm" />
          </div>
          <button type="submit" className="bg-gray-800 text-white px-4 py-2 rounded-md hover:bg-gray-900 text-sm font-medium">Ubah Password</button>
        </form>
      </div>
    </div>
  )
}
