import Image from 'next/image'
import { revalidatePath } from 'next/cache'
import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'

const fields = [
  { key: 'site_name', label: 'Nama UKM', hint: 'Nama yang tampil di header dan footer.' },
  { key: 'site_logo', label: 'Logo URL', hint: 'Gunakan /logo.jpg (logo resmi) atau tautan gambar publik yang dapat diakses.' },
  { key: 'home_title', label: 'Judul utama beranda', hint: 'Teks besar pertama pada halaman utama.' },
  { key: 'home_accent', label: 'Judul aksen beranda', hint: 'Baris judul berwarna merah muda.' },
  { key: 'home_tagline', label: 'Pengantar beranda', multiline: true, hint: 'Ringkasan ajakan yang muncul di bawah judul utama.' },
  { key: 'footer_description', label: 'Ringkasan UKM di footer', multiline: true },
  { key: 'tahun_berdiri', label: 'Tahun berdiri', hint: 'Opsional. Isi setelah tahun berdiri terverifikasi.' },
  { key: 'about_intro', label: 'Pengantar halaman Tentang', multiline: true },
  { key: 'site_history', label: 'Sejarah UKM', multiline: true, hint: 'Isi fakta yang sudah dikonfirmasi; jangan masukkan perkiraan jumlah anggota atau prestasi.' },
  { key: 'site_vision', label: 'Visi', multiline: true },
  { key: 'site_mission', label: 'Misi', multiline: true, hint: 'Satu butir misi per baris.' },
  { key: 'campus_address', label: 'Alamat latihan/kontak', multiline: true },
  { key: 'contact_wa', label: 'Nomor WhatsApp', hint: 'Pakai kode negara, misalnya 6281234567890.' },
  { key: 'contact_ig', label: 'Instagram', hint: 'Isi @nama_akun atau tautan lengkap.' },
  { key: 'link_carrd', label: 'Tautan resmi (Carrd)', hint: 'Halaman tautan resmi UKM, misalnya https://taekwondoubg.carrd.co/' },
  { key: 'link_maps', label: 'Lokasi latihan (Google Maps)', hint: 'Tautan Google Maps lokasi/ruang latihan.' },
  { key: 'link_wa_channel', label: 'Kanal WhatsApp', hint: 'Tautan kanal WhatsApp resmi untuk pengumuman.' },
  { key: 'attendance_policy', label: 'Aturan kehadiran dan seleksi turnamen', multiline: true, hint: 'Tuliskan ambang yang sudah disepakati Ketua, pelatih, dan Pembina. Umumkan sebelum seleksi.' },
  { key: 'rain_plan', label: 'Rencana tempat saat hujan', multiline: true, hint: 'Cantumkan ruang cadangan dan siapa yang mengonfirmasi pemakaiannya.' },
  { key: 'cash_policy', label: 'Aturan kas dan laporan', multiline: true, hint: 'Catat penerimaan, pengeluaran, bukti, dan pemeriksa kas.' },
  { key: 'weekly_rhythm', label: 'Ritme koordinasi pengurus', multiline: true, hint: 'Tulis jadwal pengumuman, pembagian tugas, dan pengecekan mingguan.' },
]

const defaults: Record<string, string> = {
  site_name: 'Taekwondo UBG',
  home_title: 'Latih Diri, Raih Prestasi',
  home_accent: 'Jadilah Juara',
  home_tagline: 'Bergabunglah dengan komunitas Taekwondo UBG dan kembangkan potensi diri Anda.',
  footer_description: 'Unit Kegiatan Mahasiswa Taekwondo Universitas Bumigora.',
  about_intro: 'Sejarah, visi misi, dan susunan pengurus UKM.',
  site_history: 'UKM Taekwondo Universitas Bumigora menjadi wadah bagi mahasiswa untuk berlatih, mengembangkan kemampuan, dan membangun sikap disiplin.',
  site_vision: 'Menjadi wadah pembinaan Taekwondo yang berprestasi, disiplin, dan terbuka bagi mahasiswa.',
  site_mission: 'Menyelenggarakan latihan yang teratur dan aman.\nMengembangkan kemampuan Kyorugi dan Poomsae.\nMembentuk sikap disiplin, sportif, dan bertanggung jawab.',
  link_carrd: 'https://taekwondoubg.carrd.co/',
  link_maps: 'https://maps.app.goo.gl/SuPXhjX85kvNPXDD8',
  link_wa_channel: 'https://whatsapp.com/channel/0029VbBOJTx2UPBEo6ZZ5i0K',
  attendance_policy: 'Tetapkan ambang kehadiran bersama pelatih dan Pembina. Contoh bahan rapat: hadir minimal 6 dari 8 latihan terakhir, dengan izin sah dan peninjauan kesiapan. Umumkan sebelum seleksi.',
  rain_plan: 'Ajukan izin ruang latihan secara berkala. Tentukan satu orang untuk mengecek dan mengumumkan tempat cadangan saat hujan.',
  cash_policy: 'Iuran yang berjalan: Rp5.000 per minggu. Catat setiap pembayaran dan pengeluaran, minta bukti, lalu bagikan ringkasan bulanan. Bendahara kedua atau pemeriksa meninjau catatan.',
  weekly_rhythm: 'Awal pekan: umumkan latihan dan tugas setiap pengurus, lengkap dengan penanggung jawab dan tenggat.\nSebelum latihan: konfirmasi lokasi dan rencana hujan.\nAkhir pekan: periksa kehadiran, kas, dan tugas yang belum selesai.',
}

export default async function PengaturanPage() {
  await requireRole('ADMIN')
  const rows = await prisma.siteSetting.findMany()
  const values = Object.fromEntries(rows.map(({ key, value }) => [key, value]))
  const getValue = (key: string) => values[key] ?? defaults[key] ?? ''

  async function saveSettings(formData: FormData) {
    'use server'
    const admin = await requireRole('ADMIN')
    await prisma.$transaction(fields.map(({ key }) => {
      const value = String(formData.get(key) ?? '').trim()
      return prisma.siteSetting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      })
    }))
    await prisma.activityLog.create({ data: { userId: admin.id, aksi: 'UBAH_PENGATURAN_SITUS', detail: 'Memperbarui profil, kontak, atau panduan UKM' } })
    for (const path of ['/', '/tentang', '/kontak', '/jadwal', '/agenda', '/berita', '/prestasi', '/galeri', '/daftar', '/admin/pengaturan', '/admin/panduan']) revalidatePath(path)
  }

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold mb-2">Pengaturan Situs dan Panduan Pengurus</h1>
      <p className="text-sm text-[var(--tkd-muted)] mb-6">Perubahan profil, kontak, beranda, Tentang, dan panduan operasional tersimpan di database lalu tampil di halaman publik. Tinjau informasi ini saat pergantian pengurus.</p>

      <form action={saveSettings} className="space-y-6">
        <section className="card-surface p-6 space-y-5">
          <div><h2 className="font-bold text-lg">Identitas dan halaman publik</h2><p className="text-sm text-[var(--tkd-muted)]">Isi fakta organisasi yang sudah dikonfirmasi.</p></div>
          {fields.slice(0, 17).map(({ key, label, multiline, hint }) => (
            <div key={key}>
              <label htmlFor={key} className="label-tkd">{label}</label>
              {multiline ? (
                <textarea id={key} name={key} rows={key === 'site_history' || key === 'site_mission' ? 5 : 3} defaultValue={getValue(key)} className="input-tkd" />
              ) : (
                <input id={key} type="text" name={key} defaultValue={getValue(key)} className="input-tkd" />
              )}
              {hint && <p className="text-xs text-[var(--tkd-muted)] mt-1">{hint}</p>}
              {key === 'site_logo' && <Image src={getValue(key) || '/logo.jpg'} alt="Pratinjau logo UKM" width={100} height={100} unoptimized className="mt-2 h-20 w-20 rounded-lg border border-[var(--tkd-line)] bg-white object-contain p-1" />}
            </div>
          ))}
        </section>

        <section className="card-surface p-6 space-y-5">
          <div><h2 className="font-bold text-lg">Aturan dan kebiasaan kerja</h2><p className="text-sm text-[var(--tkd-muted)]">Simpan keputusan rapat agar pengurus berikutnya dapat menemukan aturan terbaru. Contoh aturan kehadiran hanyalah bahan pembahasan sampai disepakati resmi.</p></div>
          {fields.slice(17).map(({ key, label, multiline, hint }) => (
            <div key={key}>
              <label htmlFor={key} className="label-tkd">{label}</label>
              {multiline ? <textarea id={key} name={key} rows={5} defaultValue={getValue(key)} className="input-tkd" /> : <input id={key} name={key} defaultValue={getValue(key)} className="input-tkd" />}
              {hint && <p className="text-xs text-[var(--tkd-muted)] mt-1">{hint}</p>}
            </div>
          ))}
        </section>

        <button type="submit" className="btn-primary">Simpan Pengaturan</button>
      </form>
    </div>
  )
}
