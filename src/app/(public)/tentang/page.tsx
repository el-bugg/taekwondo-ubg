import prisma from '@/lib/prisma'
import Image from 'next/image'

type OfficerType = {
  id: string; nama: string; jabatan: string; periode: string;
  fotoUrl: string | null; urutan: number; parentId: string | null;
}

function OfficerCard({ officer }: { officer: OfficerType }) {
  return (
    <div className="flex flex-col items-center bg-white rounded-xl shadow-sm border border-gray-100 p-4 text-center card-hover min-w-[120px] max-w-[150px]">
      {officer.fotoUrl ? (
        <div className="relative w-20 h-20 rounded-full overflow-hidden bg-gray-100 mx-auto mb-3 shadow-md">
          <Image src={officer.fotoUrl} alt={officer.nama} fill className="object-cover" unoptimized />
        </div>
      ) : (
        <div className="w-20 h-20 bg-gradient-to-br from-[var(--tkd-primary)] to-red-900 rounded-full mx-auto mb-3 flex items-center justify-center text-white text-2xl font-bold shadow-md">
          {officer.nama.charAt(0)}
        </div>
      )}
      <h3 className="font-bold text-gray-900 text-sm">{officer.nama}</h3>
      <p className="text-xs text-[var(--tkd-primary)] font-medium mt-1">{officer.jabatan}</p>
      <p className="text-xs text-gray-400 mt-1">{officer.periode}</p>
    </div>
  )
}

function OfficerNode({ officer, officers }: { officer: OfficerType; officers: OfficerType[] }) {
  const children = officers.filter(o => o.parentId === officer.id).sort((a, b) => a.urutan - b.urutan)

  return (
    <div className="flex flex-col items-center">
      <OfficerCard officer={officer} />
      {children.length > 0 && (
        <>
          <div className="w-px h-8 bg-gray-300 mt-2" />
          <div className="flex gap-4 items-start">
            {children.map((child, i) => (
              <div key={child.id} className="flex flex-col items-center relative">
                {children.length > 1 && (
                  <div
                    className="absolute top-0 h-px bg-gray-300"
                    style={{
                      left: i === 0 ? '50%' : '0',
                      right: i === children.length - 1 ? '50%' : '0',
                    }}
                  />
                )}
                <div className="w-px h-8 bg-gray-300" />
                <OfficerNode officer={child} officers={officers} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default async function Tentang() {
  const officers = await prisma.officer.findMany({ orderBy: { urutan: 'asc' } })
  const roots = officers.filter(o => !o.parentId)

  return (
    <div>
      {/* Hero */}
      <section className="hero-gradient text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-extrabold">Tentang Taekwondo UBG</h1>
          <p className="mt-4 text-lg text-gray-300 max-w-2xl mx-auto">
            Mengenal lebih jauh Taekwondo Universitas Bumigora — sejarah, visi misi, dan pengurus kami.
          </p>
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
              <p className="text-gray-600 leading-relaxed">
                Taekwondo UBG berdiri sejak tahun 2010, diprakarsai oleh sekelompok mahasiswa yang memiliki semangat tinggi dalam seni bela diri. Dengan bimbingan pelatih berpengalaman, UKM ini terus berkembang dan telah menghasilkan banyak atlet berprestasi tingkat regional dan nasional.
              </p>
              <p className="text-gray-600 leading-relaxed mt-4">
                Kini, dengan lebih dari 50 anggota aktif, Taekwondo UBG terus berkomitmen melahirkan generasi penerus yang tangguh, disiplin, dan berkarakter.
              </p>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                <span className="text-[var(--tkd-primary)] mr-3 text-3xl">🎯</span> Visi &amp; Misi
              </h2>
              <div className="mb-4">
                <h3 className="font-semibold text-[var(--tkd-primary)] mb-2">Visi</h3>
                <p className="text-gray-600">Menjadi Taekwondo terbaik di tingkat nasional yang melahirkan atlet berprestasi dan mahasiswa berkarakter.</p>
              </div>
              <div>
                <h3 className="font-semibold text-[var(--tkd-primary)] mb-2">Misi</h3>
                <ul className="text-gray-600 space-y-2 list-disc list-inside">
                  <li>Menyelenggarakan latihan rutin yang terstruktur dan berkualitas</li>
                  <li>Mengikuti kejuaraan di tingkat lokal, regional, dan nasional</li>
                  <li>Membentuk karakter anggota yang disiplin, sportif, dan bertanggung jawab</li>
                  <li>Membangun komunitas taekwondo yang positif di lingkungan kampus</li>
                </ul>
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
