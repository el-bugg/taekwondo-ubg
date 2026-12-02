import prisma from '@/lib/prisma'
import { getSiteSettings } from '@/lib/site-settings'
import { siteSetting } from '@/lib/site-setting-values'

const hariUrutan: Record<string, number> = { Senin: 1, Selasa: 2, Rabu: 3, Kamis: 4, Jumat: 5, Sabtu: 6, Minggu: 7 }

export default async function Jadwal() {
  const [jadwal, settings] = await Promise.all([
    prisma.trainingSchedule.findMany(),
    getSiteSettings(),
  ])
  const sorted = [...jadwal].sort((a, b) => (hariUrutan[a.hari] || 9) - (hariUrutan[b.hari] || 9))
  const rainPlan = siteSetting(settings, 'rain_plan')
  const attendancePolicy = siteSetting(settings, 'attendance_policy')

  return (
    <div>
      <section className="hero-gradient text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-extrabold">Jadwal Latihan</h1>
          <p className="mt-4 text-gray-300 max-w-xl mx-auto">Bergabung dan latih diri secara rutin bersama kami setiap minggu.</p>
        </div>
      </section>

      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {sorted.length === 0 ? (
          <div className="text-center text-gray-500 py-20">Belum ada jadwal latihan.</div>
        ) : (
          <div className="space-y-4">
            {sorted.map((item) => (
              <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center space-x-6 card-hover">
                <div className="w-16 h-16 rounded-xl bg-[#8B0000] text-white flex items-center justify-center font-bold text-sm text-center shrink-0">
                  {item.hari.substring(0, 3).toUpperCase()}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 text-lg">{item.hari}</h3>
                  <p className="text-gray-500 text-sm mt-1">⏰ {item.jamMulai} – {item.jamSelesai}</p>
                  <p className="text-gray-500 text-sm">📍 {item.lokasi}</p>
                </div>
                {item.keterangan && (
                  <span className="bg-red-50 text-[#8B0000] text-xs font-medium px-3 py-1 rounded-full shrink-0">{item.keterangan}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {(rainPlan || attendancePolicy) && (
        <section className="pb-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-4 md:grid-cols-2">
            {rainPlan && (
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
                <h2 className="font-bold text-gray-900">🌧️ Rencana saat hujan</h2>
                <p className="mt-2 text-sm text-gray-700 whitespace-pre-line">{rainPlan}</p>
              </div>
            )}
            {attendancePolicy && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
                <h2 className="font-bold text-gray-900">🎯 Kehadiran &amp; seleksi turnamen</h2>
                <p className="mt-2 text-sm text-gray-700 whitespace-pre-line">{attendancePolicy}</p>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
