import Link from 'next/link'
import Image from 'next/image'

export default function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center overflow-hidden">
                <Image src="/logo.png" alt="Logo" width={40} height={40} className="object-contain p-0.5" />
              </div>
              <span className="text-white font-bold text-lg">Taekwondo UBG</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              Unit Kegiatan Mahasiswa Taekwondo Universitas Buana Graha. Membentuk atlet berprestasi dan jiwa ksatria.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Menu</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="hover:text-white transition-colors">Beranda</Link></li>
              <li><Link href="/tentang" className="hover:text-white transition-colors">Tentang UKM</Link></li>
              <li><Link href="/jadwal" className="hover:text-white transition-colors">Jadwal Latihan</Link></li>
              <li><Link href="/agenda" className="hover:text-white transition-colors">Agenda</Link></li>
              <li><Link href="/prestasi" className="hover:text-white transition-colors">Prestasi</Link></li>
              <li><Link href="/berita" className="hover:text-white transition-colors">Berita</Link></li>
              <li><Link href="/galeri" className="hover:text-white transition-colors">Galeri</Link></li>
              <li><Link href="/kontak" className="hover:text-white transition-colors">Kontak</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Kontak</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start space-x-2">
                <span>📍</span>
                <span>Kampus UBG, Jl. Rektorat No. 1</span>
              </li>
              <li className="flex items-center space-x-2">
                <span>📱</span>
                <a href="https://wa.me/081234567890" className="hover:text-white transition-colors">081234567890</a>
              </li>
              <li className="flex items-center space-x-2">
                <span>📸</span>
                <a href="https://instagram.com/taekwondo_ubg" className="hover:text-white transition-colors">@taekwondo_ubg</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-gray-800 text-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} Taekwondo UBG. Hak cipta dilindungi.</p>
        </div>
      </div>
    </footer>
  )
}
