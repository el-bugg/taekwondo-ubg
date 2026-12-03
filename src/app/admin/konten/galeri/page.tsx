import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { createGaleriAlbum, updateGaleriAlbum, deleteGaleriAlbum, uploadGaleriItems, uploadGaleriVideos, deleteGaleriItem } from '@/app/actions/konten'
import Image from 'next/image'
import Link from 'next/link'
import { Download, Video } from 'lucide-react'
import ConfirmButton from '@/components/ConfirmButton'

export default async function KelolaGaleri() {
  await requireRole('ADMIN')
  const albums = await prisma.galleryAlbum.findMany({
    include: { items: true },
    orderBy: { nama: 'asc' }
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-[var(--tkd-ink)] mb-6">Kelola Galeri</h1>

      {/* Form Buat Album */}
      <div className="card-surface p-5 sm:p-6 mb-6">
        <h2 className="font-bold text-[var(--tkd-ink)] mb-4">Tambah Album Baru</h2>
        <form action={createGaleriAlbum} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label-tkd">Nama Album</label>
            <input name="nama" required className="input-tkd" />
          </div>
          <div>
            <label className="label-tkd">Deskripsi</label>
            <input name="deskripsi" className="input-tkd" />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary btn-sm">Buat Album</button>
          </div>
        </form>
      </div>

      {/* Daftar Album */}
      <div className="space-y-4">
        {albums.length === 0 ? (
          <div className="card-surface p-8 text-center text-[var(--tkd-muted)]">Belum ada album galeri.</div>
        ) : albums.map(album => {
          const fotoCount = album.items.filter(item => item.fotoUrl).length
          const videoCount = album.items.filter(item => item.videoUrl).length
          return (
            <div key={album.id} className="card-surface">
              <details className="group">
                <summary className="p-5 flex flex-wrap items-center justify-between gap-3 cursor-pointer">
                  <div>
                    <p className="font-bold">{album.nama}</p>
                    <p className="text-sm text-[var(--tkd-muted)]">{fotoCount} foto • {videoCount} video • {album.deskripsi || 'Tanpa deskripsi'}</p>
                  </div>
                  <span className="text-xs text-[var(--tkd-primary)]">Kelola ▼</span>
                </summary>
                <div className="p-5 border-t space-y-5">
                  {/* Edit Album */}
                  <form action={updateGaleriAlbum.bind(null, album.id)} className="flex flex-col gap-3 lg:flex-row lg:items-end">
                    <div className="flex-1">
                      <label className="label-tkd !text-xs">Nama Album</label>
                      <input name="nama" defaultValue={album.nama} className="input-tkd" />
                    </div>
                    <div className="flex-1">
                      <label className="label-tkd !text-xs">Deskripsi</label>
                      <input name="deskripsi" defaultValue={album.deskripsi || ''} className="input-tkd" />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="submit" className="btn-primary btn-sm whitespace-nowrap">Simpan</button>
                      <ConfirmButton
                        action={async () => {
                          'use server'
                          await deleteGaleriAlbum(album.id)
                          return { success: true }
                        }}
                        prompt="Hapus album beserta isinya?"
                        buttonClass="text-[var(--tkd-primary)] text-sm px-3 py-2 rounded-lg hover:bg-[var(--tkd-primary-tint)] whitespace-nowrap border border-[var(--tkd-line)]"
                        buttonText="Hapus Album"
                      />
                    </div>
                  </form>

                  {/* Upload Foto */}
                  <div className="border-t pt-4">
                    <h3 className="text-sm font-semibold text-[var(--tkd-ink)] mb-2">Unggah Foto (bisa banyak sekaligus)</h3>
                    <form action={uploadGaleriItems} className="flex flex-wrap gap-3 items-end">
                      <input type="hidden" name="albumId" value={album.id} />
                      <div className="min-w-0 flex-1 basis-60">
                        <label className="label-tkd !text-xs">Pilih Foto (JPG/PNG/WEBP, maks 2MB/file)</label>
                        <input
                          type="file"
                          name="fotos"
                          multiple
                          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                          className="block w-full text-sm text-[var(--tkd-muted)] file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[var(--tkd-primary-tint)] file:text-[var(--tkd-primary)] hover:file:bg-[var(--tkd-primary-tint)]/70"
                        />
                      </div>
                      <div className="min-w-0 flex-1 basis-48">
                        <label className="label-tkd !text-xs">Keterangan (opsional)</label>
                        <input name="caption" placeholder="Keterangan foto" className="input-tkd" />
                      </div>
                      <button type="submit" className="btn-primary btn-sm whitespace-nowrap">+ Upload Foto</button>
                    </form>
                  </div>

                  {/* Upload Video */}
                  <div className="border-t pt-4">
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--tkd-ink)] mb-2"><Video className="h-4 w-4 text-[var(--tkd-primary)]" /> Unggah Video</h3>
                    <form action={uploadGaleriVideos} className="flex flex-wrap gap-3 items-end">
                      <input type="hidden" name="albumId" value={album.id} />
                      <div className="min-w-0 flex-1 basis-60">
                        <label className="label-tkd !text-xs">Pilih Video (MP4/WEBM/OGG, maks 25MB/file)</label>
                        <input
                          type="file"
                          name="videos"
                          multiple
                          accept=".mp4,.webm,.ogg,video/mp4,video/webm,video/ogg"
                          className="block w-full text-sm text-[var(--tkd-muted)] file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[var(--tkd-primary-tint)] file:text-[var(--tkd-primary)] hover:file:bg-[var(--tkd-primary-tint)]/70"
                        />
                      </div>
                      <div className="min-w-0 flex-1 basis-48">
                        <label className="label-tkd !text-xs">Keterangan (opsional)</label>
                        <input name="caption" placeholder="Keterangan video" className="input-tkd" />
                      </div>
                      <button type="submit" className="btn-primary btn-sm whitespace-nowrap">+ Upload Video</button>
                    </form>
                  </div>

                  {/* Daftar Media */}
                  {album.items.length > 0 && (
                    <div className="border-t pt-4">
                      <h3 className="text-sm font-semibold text-[var(--tkd-ink)] mb-3">Media dalam album ({album.items.length})</h3>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
                        {album.items.map(item => {
                          const mediaUrl = item.fotoUrl || item.videoUrl || ''
                          return (
                            <div key={item.id} className="relative group/img">
                              <div className="relative h-24 w-full overflow-hidden rounded-lg bg-[var(--tkd-primary-tint)]">
                                {item.fotoUrl ? (
                                  <Image src={item.fotoUrl} alt={item.caption || ''} fill className="object-cover" unoptimized />
                                ) : item.videoUrl ? (
                                  <video src={item.videoUrl} muted playsInline preload="metadata" className="h-full w-full object-cover" />
                                ) : null}
                                <span className="absolute left-1.5 top-1.5 rounded-full bg-black/55 px-2 py-0.5 text-[0.6rem] font-semibold text-white">
                                  {item.fotoUrl ? 'Foto' : 'Video'}
                                </span>
                              </div>
                              <p className="text-xs text-[var(--tkd-muted)] mt-1 truncate">{item.caption || '–'}</p>
                              <div className="mt-1 flex items-center justify-between gap-1">
                                {mediaUrl && (
                                  <Link href={`${mediaUrl}?download=1`} className="inline-flex items-center gap-1 text-[0.68rem] font-medium text-[var(--tkd-primary)]">
                                    <Download className="h-3 w-3" /> Unduh
                                  </Link>
                                )}
                                <ConfirmButton
                                  action={async () => {
                                    'use server'
                                    await deleteGaleriItem(item.id)
                                    return { success: true }
                                  }}
                                  prompt="Hapus media ini?"
                                  buttonClass="text-[0.68rem] text-[var(--tkd-primary)]"
                                  buttonText="Hapus"
                                />
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </details>
            </div>
          )
        })}
      </div>
    </div>
  )
}
