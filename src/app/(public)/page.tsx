import { auth } from '@/lib/auth'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import Image from 'next/image'
import { getSiteSettings } from '@/lib/site-settings'
import { siteSetting } from '@/lib/site-setting-values'

export default async function Home() {
  const session = await auth()
  const isLoggedIn = !!session?.user
  const isAdminOrPelatih = session?.user?.role === 'ADMIN' || session?.user?.role === 'PELATIH'

  const [berita, events, achievements, jadwal, stats, settings] = await Promise.all([
    prisma.news.findMany({ where: { status: 'PUBLISHED' }, orderBy: { tanggalTerbit: 'desc' }, take: 3 }),
    prisma.event.findMany({ where: { tanggal: { gte: new Date() } }, orderBy: { tanggal: 'asc' }, take: 3 }),
    prisma.achievement.findMany({ orderBy: { tahun: 'desc' }, take: 4 }),
    prisma.trainingSchedule.findMany({ orderBy: { hari: 'asc' } }),
    Promise.all([
      prisma.user.count({ where: { isActive: true, role: 'ANGGOTA' } }),
      prisma.achievement.count(),
      prisma.trainingSchedule.count(),
      prisma.event.count({ where: { tanggal: { gte: new Date() } } }),
    ]),
    getSiteSettings(),
  ])

  const [anggotaAktif, jumlahPrestasi, jumlahJadwal, agendaMendatang] = stats

  const hariUrutan: Record<string, number> = { Senin: 1, Selasa: 2, Rabu: 3, Kamis: 4, Jumat: 5, Sabtu: 6, Minggu: 7 }
  const jadwalSorted = [...jadwal].sort((a, b) => (hariUrutan[a.hari] || 9) - (hariUrutan[b.hari] || 9))

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-gradient text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-10 w-64 h-64 rounded-full bg-white" style={{filter: 'blur(80px)'}}></div>
          <div className="absolute bottom-10 left-10 w-48 h-48 rounded-full bg-red-400" style={{filter: 'blur(60px)'}}></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 md:py-36 text-center relative z-10">
          <div className="animate-fade-in-up">
            <div className="inline-flex items-center bg-red-800/60 rounded-full px-4 py-2 text-sm font-medium mb-6 border border-red-600/50">
              🥋 {siteSetting(settings, 'site_name', 'Taekwondo UBG')}
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">{siteSetting(settings, 'home_title', 'Latih Diri, Raih Prestasi')}</h1>
            <p className="mt-2 text-3xl md:text-5xl font-extrabold text-red-300">{siteSetting(settings, 'home_accent', 'Jadilah Juara')}</p>
            <p className="mt-6 text-lg md:text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed">
              {siteSetting(settings, 'home_tagline', 'Bergabunglah dengan komunitas Taekwondo UBG dan kembangkan potensi diri Anda.')}
            </p>
            <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
              {!isLoggedIn ? (
                <Link href="/daftar" className="bg-[var(--tkd-primary)] hover:bg-[var(--tkd-primary-dark)] text-white font-bold py-4 px-10 rounded-xl shadow-xl text-base transition-all hover:scale-105">
                  Daftar Sekarang →
                </Link>
              ) : (
                <Link href={isAdminOrPelatih ? "/admin" : "/anggota"} className="bg-[var(--tkd-primary)] hover:bg-[var(--tkd-primary-dark)] text-white font-bold py-4 px-10 rounded-xl shadow-xl text-base transition-all hover:scale-105">
                  Kembali ke Menu {isAdminOrPelatih ? "Admin" : "Anggota"} →
                </Link>
              )}
              <Link href="/tentang" className="bg-white/10 hover:bg-white/20 text-white font-bold py-4 px-10 rounded-xl border border-white/30 text-base transition-all backdrop-blur-sm">
                Pelajari Lebih Lanjut
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section – data dari database */}
      <section className="bg-[var(--tkd-primary)] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <p className="text-3xl font-extrabold">{anggotaAktif}+</p>
              <p className="text-red-200 text-sm mt-1">Anggota Aktif</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold">{jumlahJadwal}</p>
              <p className="text-red-200 text-sm mt-1">Jadwal Latihan</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold">{jumlahPrestasi}+</p>
              <p className="text-red-200 text-sm mt-1">Prestasi Diraih</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold">{agendaMendatang}</p>
              <p className="text-red-200 text-sm mt-1">Agenda Mendatang</p>
            </div>
          </div>
        </div>
      </section>

      {/* Berita Terbaru */}
      {berita.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-gray-900">Berita Terbaru</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {berita.map((item) => (
                <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden card-hover">
                  <div className="relative h-36 bg-gradient-to-br from-[var(--tkd-primary)] to-red-900 flex items-center justify-center">
                    {item.gambarUrl ? <Image src={item.gambarUrl} alt={item.judul} fill className="object-cover" unoptimized /> : <span className="text-4xl">📰</span>}
                  </div>
                  <div className="p-5">
                    <span className="text-xs font-medium text-red-700 bg-red-50 px-2 py-0.5 rounded-full">{item.kategori}</span>
                    <h3 className="font-bold text-gray-900 mt-2 text-base leading-snug">{item.judul}</h3>
                    <p className="text-gray-500 text-sm mt-2 leading-relaxed">{item.isi.substring(0, 100)}...</p>
                    <Link href={`/berita/${item.slug}`} className="mt-4 inline-block text-sm text-[var(--tkd-primary)] font-semibold hover:underline">
                      Baca selengkapnya →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link href="/berita" className="text-[var(--tkd-primary)] font-semibold hover:underline">Lihat semua berita →</Link>
            </div>
          </div>
        </section>
      )}

      {/* Agenda Mendatang */}
      {events.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-gray-900">Agenda Mendatang</h2>
            </div>
            <div className="space-y-4 max-w-3xl mx-auto">
              {events.map((e) => (
                <div key={e.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-start space-x-4 card-hover">
                  <div className="flex-shrink-0 w-14 text-center bg-[var(--tkd-primary)] text-white rounded-xl p-2">
                    <p className="text-2xl font-bold">{new Date(e.tanggal).getDate()}</p>
                    <p className="text-xs">{new Date(e.tanggal).toLocaleString('id-ID', { month: 'short' })}</p>
                  </div>
                  <div>
                    <span className="text-xs font-medium text-red-700 bg-red-50 px-2 py-0.5 rounded-full">{e.kategori}</span>
                    <h3 className="font-bold text-gray-900 mt-1">{e.judul}</h3>
                    <p className="text-sm text-gray-500">{e.lokasi}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link href="/agenda" className="text-[var(--tkd-primary)] font-semibold hover:underline">Lihat semua agenda →</Link>
            </div>
          </div>
        </section>
      )}

      {/* Jadwal Latihan */}
      {jadwalSorted.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-gray-900">Jadwal Latihan</h2>
              <p className="text-gray-500 mt-2">Bergabung dan latih diri bersama kami</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
              {jadwalSorted.map((j) => (
                <div key={j.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 card-hover">
                  <div className="flex items-center space-x-3">
                    <div className="h-12 w-12 rounded-xl bg-red-50 flex items-center justify-center text-[var(--tkd-primary)] font-bold text-sm text-center leading-tight">
                      {j.hari.substring(0, 3).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{j.hari}</p>
                      <p className="text-sm text-gray-500">{j.jamMulai} – {j.jamSelesai}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-gray-600">{j.lokasi}</p>
                  {j.keterangan && <p className="mt-1 text-xs text-red-700 font-medium">{j.keterangan}</p>}
                </div>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link href="/jadwal" className="text-[var(--tkd-primary)] font-semibold hover:underline">Lihat jadwal lengkap →</Link>
            </div>
          </div>
        </section>
      )}

      {/* Prestasi */}
      {achievements.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-gray-900">Prestasi</h2>
              <p className="text-gray-500 mt-2">Dedikasi dan kerja keras membuahkan hasil</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {achievements.map((a) => (
                <div key={a.id} className="bg-gradient-to-br from-red-50 to-white border border-red-100 rounded-xl p-5 card-hover">
                  {a.fotoUrl ? (
                    <div className="relative w-14 h-14 rounded-full overflow-hidden mx-auto mb-3 shadow-md">
                      <Image src={a.fotoUrl} alt={a.namaAtlet} fill className="object-cover" unoptimized />
                    </div>
                  ) : (
                    <div className="text-2xl mb-2 text-center">🏆</div>
                  )}
                  <h3 className="font-bold text-gray-900 text-sm text-center">{a.judul}</h3>
                  <p className="text-xs text-gray-500 mt-1 text-center">{a.namaAtlet}</p>
                  <p className="text-xs text-[var(--tkd-primary)] font-medium mt-1 text-center">{a.kejuaraan}</p>
                  <span className="mt-2 inline-block text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">{a.tahun}</span>
                </div>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link href="/prestasi" className="text-[var(--tkd-primary)] font-semibold hover:underline">Lihat semua prestasi →</Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20 hero-gradient text-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          {!isLoggedIn ? (
            <>
              <h2 className="text-3xl font-extrabold mb-4">Siap Bergabung?</h2>
              <p className="text-gray-300 mb-8">Daftarkan diri Anda sekarang dan mulai perjalanan sebagai atlet Taekwondo UBG.</p>
              <Link href="/daftar" className="bg-white text-[var(--tkd-primary)] hover:bg-red-100 font-bold py-4 px-12 rounded-xl shadow-lg text-base transition-all hover:scale-105 inline-block">
                Daftar Sekarang
              </Link>
            </>
          ) : (
            <>
              <h2 className="text-3xl font-extrabold mb-4">Kembali ke Dashboard</h2>
              <p className="text-gray-300 mb-8">Lanjutkan aktivitas Anda di sistem Taekwondo UBG.</p>
              <Link href={isAdminOrPelatih ? "/admin" : "/anggota"} className="bg-white text-[var(--tkd-primary)] hover:bg-red-100 font-bold py-4 px-12 rounded-xl shadow-lg text-base transition-all hover:scale-105 inline-block">
                Kembali ke Menu {isAdminOrPelatih ? "Admin" : "Anggota"}
              </Link>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
