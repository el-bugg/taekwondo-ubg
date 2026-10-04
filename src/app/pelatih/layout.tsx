import Link from 'next/link'

export default function PelatihLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-white shadow-md">
        <div className="p-4 bg-red-700 text-white">
          <h2 className="text-xl font-bold">Taekwondo UBG</h2>
          <p className="text-sm opacity-80">Area Pelatih</p>
        </div>
        <nav className="p-4 space-y-2">
          <Link href="/pelatih" className="block px-4 py-2 text-gray-700 hover:bg-red-50 hover:text-red-700 rounded-md">Dashboard</Link>
          <Link href="/pelatih/sesi" className="block px-4 py-2 text-gray-700 hover:bg-red-50 hover:text-red-700 rounded-md">Sesi & Absensi</Link>
          <Link href="/pelatih/ujian" className="block px-4 py-2 text-gray-700 hover:bg-red-50 hover:text-red-700 rounded-md">Ujian Sabuk</Link>
          <Link href="/pelatih/materi" className="block px-4 py-2 text-gray-700 hover:bg-red-50 hover:text-red-700 rounded-md">Materi Latihan</Link>
        </nav>
      </aside>
      <main className="flex-1 p-4 md:p-8">
        {children}
      </main>
    </div>
  )
}
