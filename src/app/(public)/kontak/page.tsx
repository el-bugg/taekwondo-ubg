import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { getSiteSettings } from '@/lib/site-settings'
import { siteSetting, whatsappUrl } from '@/lib/site-setting-values'



async function submitKontak(formData: FormData) {
  'use server'
  const nama = formData.get('nama') as string
  const email = formData.get('email') as string
  const pesan = formData.get('pesan') as string

  await prisma.contactMessage.create({ data: { nama, email, pesan } })
  redirect('/kontak?success=1')
}

export default async function Kontak() {
  const settings = await getSiteSettings()
  const contactWa = siteSetting(settings, 'contact_wa')
  const instagram = siteSetting(settings, 'instagram')
  const waLink = whatsappUrl(contactWa)

  return (
    <div>
      <section className="hero-gradient text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-extrabold">Hubungi Kami</h1>
          <p className="mt-4 text-gray-300 max-w-xl mx-auto">Ada pertanyaan atau ingin mengetahui lebih lanjut? Kirimkan pesan kepada kami.</p>
        </div>
      </section>

      <section className="py-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Info */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Informasi Kontak</h2>
            <div className="space-y-4">
              <div className="flex items-start space-x-4 bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <span className="text-2xl">📍</span>
                <div>
                  <p className="font-semibold text-gray-900">Alamat</p>
                  <p className="text-gray-500 text-sm">{siteSetting(settings, 'campus_address', 'Universitas Bumigora')}</p>
                </div>
              </div>
              <div className="flex items-start space-x-4 bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <span className="text-2xl">📱</span>
                <div>
                  <p className="font-semibold text-gray-900">WhatsApp</p>
                  {waLink ? <a href={waLink} className="text-[#8B0000] hover:underline text-sm">{contactWa}</a> : <span className="text-gray-500 text-sm">Kontak WhatsApp belum diatur.</span>}
                </div>
              </div>
              <div className="flex items-start space-x-4 bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <span className="text-2xl">📸</span>
                <div>
                  <p className="font-semibold text-gray-900">Instagram</p>
                  {instagram ? <a href={instagram.startsWith('http') ? instagram : `https://instagram.com/${instagram.replace(/^@/, '')}`} className="text-[#8B0000] hover:underline text-sm">{instagram}</a> : <span className="text-gray-500 text-sm">Instagram belum diatur.</span>}
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Kirim Pesan</h2>
            <form action={submitKontak} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                <input required name="nama" type="text" className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent" placeholder="Masukkan nama Anda" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input required name="email" type="email" className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent" placeholder="email@contoh.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pesan</label>
                <textarea required name="pesan" rows={5} className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent" placeholder="Tuliskan pesan Anda..."></textarea>
              </div>
              <button type="submit" className="w-full bg-[#8B0000] text-white py-3 px-4 rounded-lg hover:bg-red-900 font-semibold transition-colors">
                Kirim Pesan
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  )
}
