import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { revalidatePath } from 'next/cache'

export default async function PengaturanPage() {
  await requireRole('ADMIN')
  const settings = await prisma.siteSetting.findMany()
  const getVal = (k: string) => settings.find(s => s.key === k)?.value || ''

  async function saveSettings(formData: FormData) {
    'use server'
    await requireRole('ADMIN')
    const fields = ['site_name', 'contact_wa', 'site_logo', 'home_tagline']
    for (const key of fields) {
      const value = formData.get(key) as string
      if (value !== null) {
        await prisma.siteSetting.upsert({
          where: { key },
          update: { value },
          create: { key, value }
        })
      }
    }
    revalidatePath('/')
    revalidatePath('/admin/pengaturan')
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Pengaturan Situs</h1>
      <form action={saveSettings} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 max-w-xl space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700">Nama Website</label>
          <input type="text" name="site_name" defaultValue={getVal('site_name')} className="mt-1 w-full p-2 border rounded-md" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Logo URL</label>
          <input type="text" name="site_logo" defaultValue={getVal('site_logo')} placeholder="https://... atau /logo.png" className="mt-1 w-full p-2 border rounded-md" />
          {getVal('site_logo') && <img src={getVal('site_logo')} alt="Logo" className="mt-2 h-12 object-contain" />}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Tagline / Teks Beranda</label>
          <input type="text" name="home_tagline" defaultValue={getVal('home_tagline')} placeholder="Slogan UKM Taekwondo..." className="mt-1 w-full p-2 border rounded-md" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Nomor WhatsApp Kontak</label>
          <input type="text" name="contact_wa" defaultValue={getVal('contact_wa')} placeholder="628123456789" className="mt-1 w-full p-2 border rounded-md" />
          <p className="text-xs text-gray-400 mt-1">Format tanpa + atau tanda hubung, misal: 6281234567890</p>
        </div>
        <button type="submit" className="bg-red-700 text-white px-6 py-2 rounded-md hover:bg-red-800 font-semibold">Simpan Pengaturan</button>
      </form>
    </div>
  )
}