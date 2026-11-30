import Link from 'next/link'
import Image from 'next/image'
import { siteSetting, whatsappUrl, type SiteSettings } from '@/lib/site-setting-values'

export default function Footer({ settings = {} }: { settings?: SiteSettings }) {
  const siteName = siteSetting(settings, 'site_name', 'Taekwondo UBG')
  const contactWa = siteSetting(settings, 'contact_wa')
  const instagram = siteSetting(settings, 'instagram')
  const waLink = whatsappUrl(contactWa)

  return (
    <footer className="bg-gray-950 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center overflow-hidden">
                <Image src={siteSetting(settings, 'site_logo', '/logo.jpeg')} alt={`Logo ${siteName}`} width={40} height={40} className="object-contain p-0.5" unoptimized />
              </div>
              <span className="text-white font-bold text-lg">{siteName}</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              {siteSetting(settings, 'footer_description', 'Unit Kegiatan Mahasiswa Taekwondo Universitas Bumigora.')}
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
                <span>{siteSetting(settings, 'campus_address', 'Universitas Bumigora')}</span>
              </li>
              <li className="flex items-center space-x-2">
                <span>📱</span>
                {waLink ? <a href={waLink} className="hover:text-white transition-colors">{contactWa}</a> : <span>Kontak WhatsApp belum diatur</span>}
              </li>
              <li className="flex items-center space-x-2">
                <span>📸</span>
                {instagram ? <a href={instagram.startsWith('http') ? instagram : `https://instagram.com/${instagram.replace(/^@/, '')}`} className="hover:text-white transition-colors">{instagram}</a> : <span>Instagram belum diatur</span>}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-gray-800 text-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} {siteName}. Hak cipta dilindungi.</p>
        </div>
      </div>
    </footer>
  )
}
