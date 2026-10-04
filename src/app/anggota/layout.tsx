import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { logoutAction } from "@/app/actions/auth"

export default async function AnggotaLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ANGGOTA') {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-white shadow-md">
        <div className="p-4 bg-red-700 text-white">
          <h2 className="text-xl font-bold">Taekwondo UBG</h2>
          <p className="text-sm opacity-80">Area Anggota</p>
        </div>
        <nav className="p-4 space-y-2">
          <Link href="/anggota" className="block px-4 py-2 text-gray-700 hover:bg-red-50 rounded-md">Dashboard</Link>
          <Link href="/anggota/profil" className="block px-4 py-2 text-gray-700 hover:bg-red-50 rounded-md">Profil</Link>
          <Link href="/anggota/absensi" className="block px-4 py-2 text-gray-700 hover:bg-red-50 rounded-md">Absensi</Link>
          <Link href="/anggota/sabuk" className="block px-4 py-2 text-gray-700 hover:bg-red-50 rounded-md">Sabuk & Kejuaraan</Link>
          <Link href="/anggota/iuran" className="block px-4 py-2 text-gray-700 hover:bg-red-50 rounded-md">Iuran</Link>
          <Link href="/anggota/pengumuman" className="block px-4 py-2 text-gray-700 hover:bg-red-50 rounded-md">Pengumuman</Link>
          <Link href="/anggota/materi" className="block px-4 py-2 text-gray-700 hover:bg-red-50 rounded-md">Materi Latihan</Link>
          <Link href="/anggota/dokumen" className="block px-4 py-2 text-gray-700 hover:bg-red-50 rounded-md">Dokumen</Link>
          <form action={logoutAction}>
            <button type="submit" className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded-md font-medium">Keluar</button>
          </form>
        </nav>
      </aside>
      <main className="flex-1 p-8">
        {children}
      </main>
    </div>
  )
}
