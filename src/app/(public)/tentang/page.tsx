import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default async function Tentang() {
  const officers = await prisma.officer.findMany({ orderBy: { urutan: 'asc' } })

  return (
    <div>
      {/* Hero */}
      <section className="hero-gradient text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-extrabold">Tentang Taekwondo UBG</h1>
          <p className="mt-4 text-lg text-gray-300 max-w-2xl mx-auto">
            Mengenal lebih jauh UKM Taekwondo Universitas Buana Graha — sejarah, visi misi, dan pengurus kami.
          </p>
        </div>
      </section>

      {/* Sejarah & Visi Misi */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                <span className="text-[#8B0000] mr-3 text-3xl">📜</span> Sejarah
              </h2>
              <p className="text-gray-600 leading-relaxed">
                UKM Taekwondo UBG berdiri sejak tahun 2010, diprakarsai oleh sekelompok mahasiswa yang memiliki semangat tinggi dalam seni bela diri. Dengan bimbingan pelatih berpengalaman, UKM ini terus berkembang dan telah menghasilkan banyak atlet berprestasi tingkat regional dan nasional.
              </p>
              <p className="text-gray-600 leading-relaxed mt-4">
                Kini, dengan lebih dari 50 anggota aktif, Taekwondo UBG terus berkomitmen melahirkan generasi penerus yang tangguh, disiplin, dan berkarakter.
              </p>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                <span className="text-[#8B0000] mr-3 text-3xl">🎯</span> Visi & Misi
              </h2>
              <div className="mb-4">
                <h3 className="font-semibold text-[#8B0000] mb-2">Visi</h3>
                <p className="text-gray-600">Menjadi UKM Taekwondo terbaik di tingkat nasional yang melahirkan atlet berprestasi dan mahasiswa berkarakter.</p>
              </div>
              <div>
                <h3 className="font-semibold text-[#8B0000] mb-2">Misi</h3>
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

      {/* Susunan Pengurus */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Susunan Pengurus</h2>
            <p className="text-gray-500 mt-2">Tim yang berkomitmen mengelola UKM Taekwondo UBG</p>
          </div>
          {officers.length === 0 ? (
            <p className="text-center text-gray-500">Data pengurus belum tersedia.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
              {officers.map((officer) => (
                <div key={officer.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 text-center card-hover">
                  <div className="w-20 h-20 bg-gradient-to-br from-[#8B0000] to-red-900 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl font-bold shadow-md">
                    {officer.nama.charAt(0)}
                  </div>
                  <h3 className="font-bold text-gray-900 text-sm">{officer.nama}</h3>
                  <p className="text-xs text-[#8B0000] font-medium mt-1">{officer.jabatan}</p>
                  <p className="text-xs text-gray-400 mt-1">{officer.periode}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
