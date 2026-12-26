import prisma from '@/lib/prisma'
import Link from 'next/link'
import { uploadGalleryItems, updateGalleryPost, deleteGalleryPost } from '@/app/actions/konten'
import ConfirmButton from '@/components/ConfirmButton'
import { Images, MonitorPlay } from 'lucide-react'

export const metadata = { title: 'Kelola Galeri' }

const ratioLabels: Record<string, string> = {
  auto: 'Otomatis (sesuai foto)',
  '1:1': 'Persegi 1:1',
  '4:3': 'Lanskap 4:3',
  '3:4': 'Potret 3:4',
  '16:9': 'Lanskap lebar 16:9',
  '9:16': 'Potret tinggi 9:16',
}

function tanggalValue(date: Date) {
  return date.toISOString().slice(0, 10)
}

function formatTanggal(date: Date) {
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}

export default async function KelolaGaleri({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>
}) {
  const params = await searchParams
  const posts = await prisma.galleryPost.findMany({
    include: { items: { orderBy: [{ urutan: 'asc' }, { createdAt: 'asc' }] } },
    orderBy: [{ tanggal: 'desc' }, { createdAt: 'desc' }],
  })

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--tkd-ink)]">Kelola Galeri</h1>
        <p className="mt-1 text-sm text-[var(--tkd-muted)]">
          Satu form unggah menjadi <strong>satu kartu album</strong>. Pilih satu file untuk kartu 1 slide, atau beberapa file sekaligus (maks. 10) untuk kartu dengan slide seperti postingan Instagram. Tanggal bisa diatur sendiri; kalau dikosongkan otomatis memakai tanggal saat diposting.
        </p>
      </div>

      {params.error && (
        <div className="mb-5 rounded-xl border border-[#F0C9C4] bg-[#FBF0EE] p-4 text-sm text-[#8E2F27]">
          {params.error === 'banyak'
            ? 'Maksimal 10 file per kartu album.'
            : params.error === 'data'
              ? 'Album tidak ditemukan.'
              : 'Pilih minimal satu file untuk diunggah.'}
        </div>
      )}
      {params.ok && (
        <div className="mb-5 rounded-xl border border-[#CBE3CF] bg-[#F0F7F1] p-4 text-sm text-[#2F6B3F]">
          {params.ok === 'simpan' ? 'Album galeri diperbarui.' : 'Album galeri berhasil diunggah.'}
        </div>
      )}

      <details className="card-surface mb-8" open={posts.length === 0}>
        <summary className="flex cursor-pointer items-center gap-2 p-5 font-bold text-[var(--tkd-ink)]"><Images className="h-4.5 w-4.5 text-[var(--tkd-primary)]" /> Unggah kartu album</summary>
        <form action={uploadGalleryItems} className="grid gap-4 border-t border-[var(--tkd-line)] p-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label-tkd">File foto/video (satu atau beberapa sekaligus)</label>
            <input
              name="files"
              type="file"
              multiple
              required
              accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/ogg"
              className="block w-full text-sm text-[var(--tkd-muted)] file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--tkd-primary-tint)] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[var(--tkd-primary)]"
            />
            <p className="mt-1 text-xs text-[var(--tkd-muted)]">Maksimal 10 file. Urutan slide mengikuti urutan file yang dipilih. Foto JPG/PNG/WEBP, video MP4/WEBM/OGG.</p>
          </div>
          <div>
            <label className="label-tkd">Rasio bingkai kartu</label>
            <select name="ratio" defaultValue="auto" className="input-tkd">
              {Object.entries(ratioLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-tkd">Tanggal kegiatan (opsional)</label>
            <input name="tanggal" type="date" className="input-tkd" />
            <p className="mt-1 text-xs text-[var(--tkd-muted)]">Kosongkan untuk memakai tanggal hari ini saat diposting. Bisa diubah kapan saja lewat Edit album.</p>
          </div>
          <div className="sm:col-span-2">
            <label className="label-tkd">Keterangan kartu (opsional)</label>
            <input name="caption" maxLength={200} className="input-tkd" placeholder="Contoh: Latihan rutin Rabu" />
          </div>
          <div className="sm:col-span-2">
            <label className="label-tkd">Keterangan tiap foto (opsional)</label>
            <textarea
              name="captions"
              rows={3}
              className="input-tkd"
              placeholder={'Satu baris untuk satu file, urut sesuai file yang dipilih.\nContoh baris 1: Peserta Makrab 2024 berfoto bersama'}
            />
            <p className="mt-1 text-xs text-[var(--tkd-muted)]">Boleh dikosongkan. Bisa juga diisi atau diubah lewat Edit album.</p>
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary btn-sm">Unggah sebagai satu kartu album</button>
          </div>
        </form>
      </details>

      <div className="card-surface p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="font-bold text-[var(--tkd-ink)]">Album galeri ({posts.length})</h2>
          <Link href="/galeri" className="text-sm font-medium text-[var(--tkd-primary)] hover:underline">Lihat halaman publik</Link>
        </div>

        {posts.length === 0 ? (
          <div className="py-16 text-center text-[var(--tkd-muted)]">Belum ada media di galeri.</div>
        ) : (
          posts.map(post => (
            <div key={post.id} className="mb-5 overflow-hidden rounded-xl border border-[var(--tkd-line)] bg-white last:mb-0">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--tkd-line)] px-4 py-3.5 sm:px-5">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[var(--tkd-ink)]">{post.caption || 'Tanpa keterangan'}</p>
                  <p className="mt-0.5 text-xs text-[var(--tkd-muted)]">
                    {formatTanggal(post.tanggal)} · {post.items.length} slide
                  </p>
                </div>
                <span className="chip chip-muted">{ratioLabels[post.ratio] ?? post.ratio}</span>
              </div>

              <div className="border-b border-[var(--tkd-line)] p-4 sm:p-5">
                {post.items.length === 0 ? (
                  <p className="text-sm text-[var(--tkd-muted)]">Belum ada slide di album ini.</p>
                ) : (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {post.items.map((item, index) => (
                      <div key={item.id} className="relative h-24 w-32 shrink-0 overflow-hidden rounded-lg border border-[var(--tkd-line)] bg-[var(--tkd-primary-tint)]">
                        {item.fotoUrl ? (
                          <img src={item.fotoUrl} alt={post.caption ?? ''} className="h-full w-full object-cover" loading="lazy" />
                        ) : item.videoUrl ? (
                          <video src={item.videoUrl} muted playsInline preload="metadata" className="h-full w-full object-cover" />
                        ) : (
                          <span className="grid h-full w-full place-items-center text-[var(--tkd-primary)]"><MonitorPlay className="h-6 w-6" /></span>
                        )}
                        <span className="absolute left-1.5 top-1.5 rounded bg-black/60 px-1.5 py-0.5 text-[0.6rem] font-semibold text-white">{index + 1}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <details className="p-4 sm:p-5">
                <summary className="cursor-pointer text-sm font-semibold text-[var(--tkd-primary)]">Edit album</summary>
                <form action={updateGalleryPost} className="mt-4 grid gap-3 border-t border-[var(--tkd-line)] pt-4 sm:grid-cols-3">
                  <input type="hidden" name="id" value={post.id} />
                  <div>
                    <label className="label-tkd !mb-1 !text-xs">Keterangan</label>
                    <input name="caption" defaultValue={post.caption ?? ''} maxLength={200} className="input-tkd !py-2 text-sm" />
                  </div>
                  <div>
                    <label className="label-tkd !mb-1 !text-xs">Tanggal kegiatan</label>
                    <input name="tanggal" type="date" defaultValue={tanggalValue(post.tanggal)} className="input-tkd !py-2 text-sm" />
                  </div>
                  <div>
                    <label className="label-tkd !mb-1 !text-xs">Rasio bingkai</label>
                    <select name="ratio" defaultValue={post.ratio} className="input-tkd !py-2 text-sm">
                      {Object.entries(ratioLabels).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <label className="label-tkd !mb-1 !text-xs">Deskripsi tiap foto (opsional)</label>
                    {post.items.length === 0 ? (
                      <p className="text-xs text-[var(--tkd-muted)]">Belum ada slide di album ini.</p>
                    ) : (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {post.items.map((item, index) => (
                          <div key={item.id} className="flex items-center gap-2 rounded-lg border border-[var(--tkd-line)] bg-white p-2">
                            <span className="relative grid h-12 w-16 shrink-0 place-items-center overflow-hidden rounded-md bg-[var(--tkd-primary-tint)] text-xs font-bold text-[var(--tkd-primary)]">
                              {item.fotoUrl ? (
                                <img src={item.fotoUrl} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                              ) : item.videoUrl ? (
                                <video src={item.videoUrl} muted playsInline preload="metadata" className="absolute inset-0 h-full w-full object-cover" />
                              ) : null}
                              <span className="relative z-10 rounded bg-black/55 px-1.5 py-0.5 text-[0.6rem] font-semibold text-white">{index + 1}</span>
                            </span>
                            <input
                              name={`itemCaption_${item.id}`}
                              defaultValue={item.caption ?? ''}
                              maxLength={200}
                              className="input-tkd !py-2 text-sm"
                              placeholder={`Deskripsi foto ${index + 1}`}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                    <p className="mt-1 text-xs text-[var(--tkd-muted)]">Tampil di atas foto pada kartu album dan di penampil foto (lightbox).</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
                    <button type="submit" className="btn-primary btn-sm">Simpan perubahan</button>
                    <ConfirmButton
                      action={async () => {
                        'use server'
                        const data = new FormData()
                        data.set('id', post.id)
                        await deleteGalleryPost(data)
                        return { success: true }
                      }}
                      prompt={post.caption ? `Hapus album "${post.caption}"?` : 'Hapus album ini?'}
                      description="Semua slide dan file dalam album ini akan dihapus permanen dari galeri."
                      successMessage="Album galeri dihapus"
                      buttonText="Hapus album"
                      buttonClass="btn-outline btn-sm"
                    />
                  </div>
                </form>
              </details>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
