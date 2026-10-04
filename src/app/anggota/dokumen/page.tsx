import prisma from '@/lib/prisma'

export default async function DokumenPage() {
  const docs = await prisma.document.findMany()
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Unduhan Dokumen</h1>
      <ul className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y">
        {docs.length === 0 ? <li className="p-6 text-gray-500">Tidak ada dokumen</li> : docs.map(d => (
          <li key={d.id} className="p-4 flex justify-between items-center">
            <div>
              <p className="font-bold">{d.judul}</p>
              <p className="text-xs text-gray-500">{d.kategori}</p>
            </div>
            <a href={d.fileUrl} download className="text-blue-600 font-medium text-sm">Unduh</a>
          </li>
        ))}
      </ul>
    </div>
  )
}