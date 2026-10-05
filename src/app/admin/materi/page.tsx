import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export default async function PelatihMateriPage() {
  const materi = await prisma.material.findMany({ orderBy: { id: 'desc' } })

  async function tambahMateri(formData: FormData) {
    'use server'
    const judul = formData.get('judul') as string
    const kategori = formData.get('kategori') as string
    const tingkatSabuk = formData.get('tingkatSabuk') as string
    const tipe = formData.get('tipe') as string
    const url = formData.get('url') as string
    
    await prisma.material.create({
      data: { judul, kategori, tingkatSabuk, tipe, url }
    })
    revalidatePath('/pelatih/materi')
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Kelola Materi Latihan</h1>
      <form action={tambahMateri} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8 max-w-xl space-y-4">
        <h2 className="font-semibold">Tambah Materi Baru</h2>
        <input type="text" name="judul" required placeholder="Judul Materi" className="w-full p-2 border rounded-md" />
        <div className="grid grid-cols-2 gap-4">
          <input type="text" name="kategori" required placeholder="Kategori (Misal: Poomsae)" className="w-full p-2 border rounded-md" />
          <input type="text" name="tingkatSabuk" required placeholder="Tingkat Sabuk" className="w-full p-2 border rounded-md" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <select name="tipe" required className="w-full p-2 border rounded-md">
            <option value="VIDEO">Video / YouTube</option>
            <option value="PDF">Dokumen / PDF</option>
            <option value="LINK">Tautan Web</option>
          </select>
          <input type="url" name="url" required placeholder="URL Tautan" className="w-full p-2 border rounded-md" />
        </div>
        <button type="submit" className="bg-red-700 text-white px-4 py-2 rounded-md hover:bg-red-800">Tambah Materi</button>
      </form>

      <div className="grid grid-cols-1 gap-4">
        {materi.map(m => (
          <div key={m.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
            <div>
              <p className="font-bold">{m.judul}</p>
              <p className="text-sm text-gray-500">{m.kategori} - Sabuk {m.tingkatSabuk}</p>
            </div>
            <a href={m.url} target="_blank" className="text-blue-600 text-sm font-medium">Buka Materi ({m.tipe})</a>
          </div>
        ))}
      </div>
    </div>
  )
}
