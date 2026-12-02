import prisma from '@/lib/prisma'
import Image from 'next/image'
import { getSiteSettings } from '@/lib/site-settings'
import { siteSetting } from '@/lib/site-setting-values'

type OfficerType = {
  id: string; nama: string; jabatan: string; periode: string;
  fotoUrl: string | null; urutan: number; parentId: string | null;
}

function OfficerCard({ officer, level = 0 }: { officer: OfficerType, level?: number }) {
  const ringColors = [
    'ring-4 ring-yellow-400',
    'ring-4 ring-blue-400',
    'ring-4 ring-green-400',
    'ring-4 ring-purple-400',
    'ring-4 ring-gray-400',
  ]
  const ringClass = ringColors[Math.min(level, ringColors.length - 1)]

  return (
    <div className="flex flex-col items-center bg-white rounded-xl shadow-sm border border-gray-100 p-4 text-center card-hover min-w-[140px] max-w-[180px] z-10 relative">
      {officer.fotoUrl ? (
        <div className={`relative w-20 h-20 rounded-full overflow-hidden bg-gray-100 mx-auto mb-3 shadow-md ${ringClass}`}>
          <Image src={officer.fotoUrl} alt={officer.nama} fill className="object-cover" unoptimized />
        </div>
      ) : (
        <div className={`w-20 h-20 bg-gradient-to-br from-[var(--tkd-primary)] to-red-900 rounded-full mx-auto mb-3 flex items-center justify-center text-white text-2xl font-bold shadow-md ${ringClass}`}>
          {officer.nama.charAt(0).toUpperCase()}
        </div>
      )}
      <h3 className="font-bold text-gray-900 text-sm">{officer.nama}</h3>
      <p className="text-xs text-[var(--tkd-primary)] font-medium mt-1">{officer.jabatan}</p>
    </div>
  )
}

function OfficerNode({ officer, officers, level = 0 }: { officer: OfficerType; officers: OfficerType[], level?: number }) {
  const children = officers.filter(o => o.parentId === officer.id).sort((a, b) => a.urutan - b.urutan)

  return (
    <div className="flex flex-col items-center relative">
      <OfficerCard officer={officer} level={level} />
      {children.length > 0 && (
        <>
          {/* Garis vertikal ke bawah dari induk */}
          <div className="w-px h-8 bg-gray-400" />
          <div className="flex items-start justify-center relative w-full">
            {/* Garis horizontal pembagi */}
            {children.length > 1 && (
              <div
                className="absolute top-0 h-px bg-gray-400"
                style={{
                  left: 'calc(50% / ' + children.length + ' + 1rem)', // Perkiraan untuk memusatkan
                  right: 'calc(50% / ' + children.length + ' + 1rem)',
                  width: 'calc(100% - 100% / ' + children.length + ')'
                }}
              />
            )}

            <div className="flex gap-4 items-start w-full justify-center">
              {children.map((child, i) => {
                return (
                  <div key={child.id} className="flex flex-col items-center relative flex-1">
                    {/* Garis horizontal individu jika lebih dari 1 anak */}
                    {children.length > 1 && (
                      <div
                        className="absolute top-0 h-px bg-gray-400"
                        style={{
                          left: i === 0 ? '50%' : '0',
                          right: i === children.length - 1 ? '50%' : '0',
                        }}
                      />
                    )}
                    {/* Garis vertikal ke anak + Panah */}
                    <div className="relative w-full flex justify-center h-8">
                      <div className="w-px h-full bg-gray-400 relative">
                         {/* Panah */}
                         <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[6px] border-t-gray-400" />
                      </div>
                    </div>
                    <OfficerNode officer={child} officers={officers} level={level + 1} />
                  </div>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}


export default async function Tentang() {
  const [officers, settings] = await Promise.all([
    prisma.officer.findMany({ orderBy: { urutan: 'asc' } }),
    getSiteSettings(),
  ])
  const roots = officers.filter(o => !o.parentId)
  const tahunBerdiri = siteSetting(settings, 'tahun_berdiri')
  const missions = siteSetting(settings, 'site_mission', 'Menyelenggarakan latihan yang teratur dan aman.\nMengembangkan kemampuan Kyorugi dan Poomsae.\nMembentuk sikap disiplin, sportif, dan bertanggung jawab.').split('\n').map(item => item.trim()).filter(Boolean)

  return (
    <div>
      {/* Hero */}
      <section className="hero-gradient text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-extrabold">Tentang {siteSetting(settings, 'site_name', 'Taekwondo UBG')}</h1>
          <p className="mt-4 text-lg text-gray-300 max-w-2xl mx-auto">{siteSetting(settings, 'about_intro', 'Sejarah, visi misi, dan susunan pengurus UKM.')}</p>
          {tahunBerdiri && <p className="mt-3 text-sm font-semibold text-red-200">Berdiri sejak {tahunBerdiri}</p>}
        </div>
      </section>

      {/* Sejarah & Visi Misi */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                <span className="text-[var(--tkd-primary)] mr-3 text-3xl">📜</span> Sejarah
              </h2>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">{siteSetting(settings, 'site_history', 'UKM Taekwondo Universitas Bumigora menjadi wadah bagi mahasiswa untuk berlatih, mengembangkan kemampuan, dan membangun sikap disiplin.')}</p>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                <span className="text-[var(--tkd-primary)] mr-3 text-3xl">🎯</span> Visi &amp; Misi
              </h2>
              <div className="mb-4">
                <h3 className="font-semibold text-[var(--tkd-primary)] mb-2">Visi</h3>
                <p className="text-gray-600 whitespace-pre-line">{siteSetting(settings, 'site_vision', 'Menjadi wadah pembinaan Taekwondo yang berprestasi, disiplin, dan terbuka bagi mahasiswa.')}</p>
              </div>
              <div>
                <h3 className="font-semibold text-[var(--tkd-primary)] mb-2">Misi</h3>
                <ul className="text-gray-600 space-y-2 list-disc list-inside">{missions.map((mission, index) => <li key={`${index}-${mission}`}>{mission}</li>)}</ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Susunan Pengurus – Organigram */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Susunan Pengurus</h2>
            <p className="text-gray-500 mt-2">Tim yang berkomitmen mengelola Taekwondo UBG</p>
          </div>
          {officers.length === 0 ? (
            <p className="text-center text-gray-500">Data pengurus belum tersedia.</p>
          ) : roots.length > 0 ? (
            <div className="overflow-x-auto">
              <div className="flex gap-12 justify-center flex-wrap py-4 min-w-max mx-auto">
                {roots.map(root => (
                  <OfficerNode key={root.id} officer={root} officers={officers} />
                ))}
              </div>
            </div>
          ) : (
            // Fallback: daftar biasa jika tidak ada hierarki
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 justify-center">
              {officers.map((officer) => (
                <OfficerCard key={officer.id} officer={officer} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
