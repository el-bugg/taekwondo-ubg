import prisma from '@/lib/prisma'
import Link from 'next/link'
import { uploadGalleryItems, deleteGalleryItem } from '@/app/actions/konten'
import ConfirmButton from '@/components/ConfirmButton'
import { Download, Images, MonitorPlay } from 'lucide-react'

export const metadata = { title: 'Kelola Galeri' }

const ratioLabels: Record<string, string> = {
  auto: 'Otomatis (sesuai foto)',
  '1:1': 'Persegi 1:1',
  '4:3': 'Lanskap 4:3',
  '3:4': 'Potret 3:4',
  '16:9': 'Lanskap lebar 16:9',
  '9:16': 'Potret tinggi 9:16',
}

function ratioStyle(ratio: string, width?: number | null, height?: number | null) {
  if (ratio !== 'auto') return { aspectRatio: ratio.replace(':', ' / ') }
  if (width && height) return { aspectRatio: `${width} / ${height}` }
  return { aspectRatio: '4 / 3' }
}

export default async function KelolaGaleri({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>
}) {
  const params = await searchParams
  const items = await prisma.galleryItem.findMany({ orderBy: [{ urutan: 'asc' }, { createdAt: 'desc' }] })

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--tkd-ink)]">Kelola Galeri</h1>
        <p className="mt-1 text-[var(--tkd-muted)]">Unggah foto atau video. Bingkai mengikuti rasio yang dipilih, seperti tata letak Pinterest.</p>
      </div>

      {params.error && (
        <div className="mb-5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">
          {params.error === 'banyak' ? 'Maksimal 10 file per unggahan.' : 'Pilih minimal satu file untuk diunggah.'}
        </div>
      )}
      {params.ok && <div className="mb-5 rounded-xl border border-[#CBE3CF] bg-[#F0F7F1] p-4 text-sm text-[#2F6B3F]">Media berhasil diunggah.</div>}

      <section className="card-surface mb-8 p-5 sm:p-6">
        <h2 className="flex items-center gap-2 font-bold text-[var(--tkd-ink)]"><Images className="h-4.5 w-4.5 text-[var(--tkd-primary)]" /> Unggah media</h2>
        <form action={uploadGalleryItems} className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label-tkd">File foto/video</label>
            <input
              name="files"
              type="file"
              multiple
              required
              accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/ogg"
              className="block w-full text-sm text-[var(--tkd-muted)] file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--tkd-primary-tint)] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[var(--tkd-primary)]"
            />
            <p className="mt-1 text-xs text-[var(--tkd-muted)]">Maksimal 10 file. Foto JPG/PNG/WEBP, video MP4/WEBM/OGG.</p>
          </div>
          <div>
            <label className="label-tkd">Rasio bingkai (foto)</label>
            <select name="ratio" defaultValue="auto" className="input-tkd">
              {Object.entries(ratioLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-tkd">Keterangan (opsional)</label>
            <input name="caption" maxLength={200} className="input-tkd" placeholder="Contoh: Latihan rutin Rabu" />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary btn-sm">Unggah ke galeri</button>
          </div>
        </form>
      </section>

      <div className="card-surface p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="font-bold text-[var(--tkd-ink)]">Media galeri ({items.length})</h2>
          <Link href="/galeri" className="text-sm font-medium text-[var(--tkd-primary)] hover:underline">Lihat halaman publik</Link>
        </div>

        {items.length === 0 ? (
          <div className="py-16 text-center text-[var(--tkd-muted)]">Belum ada media di galeri.</div>
        ) : (
          <div className="columns-2 gap-3 sm:columns-3 lg:columns-4">
            {items.map(item => {
              const mediaUrl = item.fotoUrl || item.videoUrl || ''
              return (
                <div key={item.id} className="mb-3 break-inside-avoid overflow-hidden rounded-xl border border-[var(--tkd-line)] bg-white">
                  <div className="relative w-full bg-[var(--tkd-primary-tint)]" style={ratioStyle(item.ratio, item.width, item.height)}>
                    {item.fotoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.fotoUrl} alt={item.caption ?? ''} className="h-full w-full object-cover" loading="lazy" />
                    ) : item.videoUrl ? (
                      <video src={item.videoUrl} muted playsInline preload="metadata" className="h-full w-full object-cover" />
                    ) : (
                      <span className="grid h-full w-full place-items-center text-[var(--tkd-primary)]"><MonitorPlay className="h-6 w-6" /></span>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="truncate text-xs font-medium text-[var(--tkd-ink)]">{item.caption || 'Tanpa keterangan'}</p>
                    <p className="mt-0.5 text-[0.65rem] uppercase tracking-wide text-[var(--tkd-muted)]">
                      {item.fotoUrl ? ratioLabels[item.ratio] ?? item.ratio : 'Video'} · {item.createdAt.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      {mediaUrl && (
                        <a href={`${mediaUrl}?download=1`} className="inline-flex items-center gap-1 text-[0.7rem] font-medium text-[var(--tkd-primary)] hover:underline">
                          <Download className="h-3 w-3" /> Unduh
                        </a>
                      )}
                      <ConfirmButton
                        action={async () => {
                          'use server'
                          const data = new FormData()
                          data.set('id', item.id)
                          await deleteGalleryItem(data)
                          return { success: true }
                        }}
                        prompt="Hapus media ini?"
                        description="Media akan dihapus permanen dari galeri."
                        successMessage="Media dihapus"
                        buttonText="Hapus"
                        buttonClass="text-[0.7rem] font-medium text-[#8E2F27] hover:underline"
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
