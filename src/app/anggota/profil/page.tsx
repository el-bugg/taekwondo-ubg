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
      <h1 className="text-3xl font-bold text-[var(--tkd-ink)] mb-6">Profil Saya</h1>
      <div className="bg-[var(--tkd-surface)] rounded-lg shadow p-6 max-w-2xl space-y-8">

        {/* Info readonly */}
        <div className="space-y-4">
          <div>
            <label className="label-tkd">Nama</label>
            <input type="text" readOnly defaultValue={user?.nama || ''} className="input-tkd mt-1" />
          </div>
          <div>
            <label className="label-tkd">Email</label>
            <input type="email" readOnly defaultValue={user?.email || ''} className="input-tkd mt-1" />
          </div>
          <div>
            <label className="label-tkd">NIM</label>
            <input type="text" readOnly defaultValue={user?.nim || '-'} className="input-tkd mt-1" />
          </div>
          <div>
            <label className="label-tkd">Sabuk Saat Ini</label>
            <input type="text" readOnly defaultValue={user?.profile?.sabukSaatIni || 'Putih'} className="input-tkd mt-1" />
          </div>
        </div>

        {/* Update WA */}
        <form action={updateProfil} className="border-t pt-6 space-y-4">
          <h3 className="text-lg font-semibold text-[var(--tkd-ink)]">Update Kontak</h3>
          <div>
            <label className="label-tkd">Nomor WhatsApp</label>
            <input type="text" name="noWa" defaultValue={user?.profile?.noWa || ''} className="input-tkd mt-1" />
          </div>
          <button type="submit" className="btn-primary btn-sm">Simpan Kontak</button>
        </form>

        {/* Ubah password */}
        <form action={ubahPassword} className="border-t pt-6 space-y-4">
          <h3 className="text-lg font-semibold text-[var(--tkd-ink)]">Ubah Password</h3>
          <div>
            <label className="label-tkd">Password Lama</label>
            <input type="password" name="passwordLama" required className="input-tkd mt-1" />
          </div>
          <div>
            <label className="label-tkd">Password Baru</label>
            <input type="password" name="passwordBaru" required className="input-tkd mt-1" />
          </div>
          <button type="submit" className="btn-primary btn-sm">Ubah Password</button>
        </form>
      </div>
    </div>
  )
}
