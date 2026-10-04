import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export default async function PengaturanPage() {
  const settings = await prisma.siteSetting.findMany()
  const getVal = (k: string) => settings.find(s => s.key === k)?.value || ''

  async function saveSettings(formData: FormData) {
    'use server'
    const name = formData.get('name') as string
    const wa = formData.get('wa') as string
    
    await prisma.siteSetting.upsert({
      where: { key: 'site_name' },
      update: { value: name },
      create: { key: 'site_name', value: name }
    })
    
    await prisma.siteSetting.upsert({
      where: { key: 'contact_wa' },
      update: { value: wa },
      create: { key: 'contact_wa', value: wa }
    })
    
    revalidatePath('/admin/pengaturan')
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Pengaturan Situs</h1>
      <form action={saveSettings} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 max-w-xl space-y-4">
        <div>
          <label className="block text-sm font-medium">Nama Website</label>
          <input type="text" name="name" defaultValue={getVal('site_name')} className="mt-1 w-full p-2 border rounded-md" />
        </div>
        <div>
          <label className="block text-sm font-medium">Nomor WhatsApp Kontak</label>
          <input type="text" name="wa" defaultValue={getVal('contact_wa')} className="mt-1 w-full p-2 border rounded-md" />
        </div>
        <button type="submit" className="bg-red-700 text-white px-4 py-2 rounded-md hover:bg-red-800">Simpan Pengaturan</button>
      </form>
    </div>
  )
}