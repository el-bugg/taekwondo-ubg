import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { logoutAction } from "@/app/actions/auth"

const menuItems = [
  { href: '/admin', label: 'Dashboard', icon: '📊' },
  { href: '/admin/pendaftaran', label: 'Pendaftaran', icon: '📋' },
  { href: '/admin/anggota', label: 'Kelola Anggota', icon: '👥' },
  { href: '/admin/sesi', label: 'Sesi Latihan', icon: '🥋' },
  { href: '/admin/materi', label: 'Materi Latihan', icon: '📚' },
  { href: '/admin/ujian', label: 'Ujian Sabuk', icon: '🏅' },
  { href: '/admin/iuran', label: 'Kelola Iuran', icon: '💰' },
  { href: '/admin/pesan', label: 'Pesan Masuk', icon: '✉️' },
  { href: '/admin/panduan', label: 'Panduan Pengurus', icon: '🧭' },
  { href: '/admin/rekap', label: 'Rekap & Ekspor', icon: '📤' },
]

const kontenMenu = [
  { href: '/admin/konten/berita', label: 'Berita', icon: '📰' },
  { href: '/admin/konten/galeri', label: 'Galeri', icon: '🖼️' },
  { href: '/admin/konten/agenda', label: 'Agenda', icon: '📅' },
  { href: '/admin/konten/prestasi', label: 'Prestasi', icon: '🏆' },
  { href: '/admin/konten/jadwal', label: 'Jadwal Latihan', icon: '⏰' },
  { href: '/admin/konten/pengurus', label: 'Pengurus', icon: '🎖️' },
  { href: '/admin/konten/pengumuman', label: 'Pengumuman', icon: '📢' },
  { href: '/admin/konten/dokumen', label: 'Dokumen', icon: '📄' },
]

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-950 text-gray-300 flex flex-col shrink-0 overflow-y-auto">
        <div className="p-5 border-b border-slate-800">
          <Link href="/admin" className="flex items-center space-x-3">
            <div className="relative h-10 w-10 bg-white rounded-full flex items-center justify-center overflow-hidden shadow-sm">
              <Image src="/logo.jpeg" alt="Logo Taekwondo UBG" width={40} height={40} className="object-contain p-0.5" unoptimized />
            </div>
            <div>
              <p className="text-white font-bold text-sm">Panel Admin</p>
              <p className="text-xs text-slate-400">Taekwondo UBG</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {menuItems.map((item) => (
            <Link key={item.href} href={item.href} className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm hover:bg-slate-800 hover:text-white transition-colors">
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}

          <div className="pt-4 pb-1 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Manajemen Konten</div>
          {kontenMenu.map((item) => (
            <Link key={item.href} href={item.href} className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm hover:bg-slate-800 hover:text-white transition-colors">
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}

          <div className="pt-4 pb-1 px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Sistem</div>
          <Link href="/admin/pengaturan" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm hover:bg-slate-800 hover:text-white transition-colors">
            <span>⚙️</span><span>Pengaturan Situs</span>
          </Link>
          <Link href="/admin/log" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm hover:bg-slate-800 hover:text-white transition-colors">
            <span>📝</span><span>Log Aktivitas</span>
          </Link>
          <Link href="/" className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm hover:bg-slate-800 hover:text-white transition-colors">
            <span>🌐</span><span>Lihat Website</span>
          </Link>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="mb-3 px-3">
            <p className="text-xs text-slate-400">Login sebagai</p>
            <p className="text-sm font-medium text-white truncate">{session.user.name}</p>
          </div>
          <form action={logoutAction}>
            <button type="submit" className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-slate-800 transition-colors">
              <span>🚪</span><span>Keluar</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
