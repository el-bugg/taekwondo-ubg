import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { createGaleriAlbum, updateGaleriAlbum, deleteGaleriAlbum, uploadGaleriItems, deleteGaleriItem } from '@/app/actions/konten'
import Image from 'next/image'
import ConfirmButton from '@/components/ConfirmButton'

export default async function KelolaGaleri() {
  await requireRole('ADMIN')
  const albums = await prisma.galleryAlbum.findMany({
    include: { items: true },
    orderBy: { nama: 'asc' }
  })

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Kelola Galeri</h1>

      {/* Form Buat Album */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="font-bold text-gray-900 mb-4">Tambah Album Baru</h2>
        <form action={createGaleriAlbum} className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Album</label>
            <input name="nama" required className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
            <input name="deskripsi" className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
          </div>
          <div className="col-span-2">
            <button type="submit" className="bg-[var(--tkd-primary)] text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-[var(--tkd-primary-dark)]">
              Buat Album
            </button>
          </div>
        </form>
      </div>

      {/* Daftar Album */}
      <div className="space-y-4">
        {albums.length === 0 ? (
          <div className="bg-white p-8 text-center text-gray-400 rounded-xl border">Belum ada album galeri.</div>
        ) : albums.map(album => (
          <div key={album.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <details className="group">
              <summary className="p-5 flex items-center justify-between cursor-pointer hover:bg-gray-50">
                <div>
                  <p className="font-bold">{album.nama}</p>
                  <p className="text-sm text-gray-500">{album.items.length} foto • {album.deskripsi || 'Tanpa deskripsi'}</p>
                </div>
                <span className="text-xs text-blue-600">Kelola ▼</span>
              </summary>
              <div className="p-5 border-t space-y-5">
                {/* Edit Album */}
                <form action={updateGaleriAlbum.bind(null, album.id)} className="flex gap-3 items-end">
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Nama Album</label>
                    <input name="nama" defaultValue={album.nama} className="w-full rounded border border-gray-300 p-2 text-sm" />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Deskripsi</label>
                    <input name="deskripsi" defaultValue={album.deskripsi || ''} className="w-full rounded border border-gray-300 p-2 text-sm" />
                  </div>
                  <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 whitespace-nowrap">Simpan</button>
                  <ConfirmButton
                    action={async () => {
                      'use server'
                      await deleteGaleriAlbum(album.id)
                      return { success: true }
                    }}
                    prompt="Hapus album beserta isinya?"
                    buttonClass="text-red-600 text-sm px-3 py-2 rounded hover:bg-red-50 whitespace-nowrap border border-red-200"
                    buttonText="Hapus Album"
                  />
                </form>

                {/* Upload Multi-Foto */}
                <div className="border-t pt-4">
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">Unggah Foto (bisa banyak sekaligus)</h3>
                  <form action={uploadGaleriItems} className="flex flex-wrap gap-3 items-end">
                    <input type="hidden" name="albumId" value={album.id} />
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Pilih Foto (JPG/PNG/WEBP, maks 2MB/file)</label>
                      <input
                        type="file"
                        name="fotos"
                        multiple
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        className="block text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-[var(--tkd-primary)] hover:file:bg-red-100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Keterangan (opsional)</label>
                      <input name="caption" placeholder="Keterangan foto" className="rounded border border-gray-300 p-2 text-sm" />
                    </div>
                    <button type="submit" className="bg-[var(--tkd-primary)] text-white px-4 py-2 rounded text-sm hover:bg-[var(--tkd-primary-dark)] whitespace-nowrap">
                      + Upload Foto
                    </button>
                  </form>
                </div>

                {/* Daftar Foto */}
                {album.items.length > 0 && (
                  <div className="border-t pt-4">
                    <h3 className="text-sm font-semibold text-gray-700 mb-3">Foto dalam album ({album.items.length})</h3>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                      {album.items.map(item => (
                        <div key={item.id} className="relative group/img">
                          {item.fotoUrl && (
                            <div className="relative h-24 w-full rounded overflow-hidden bg-gray-100">
                              <Image
                                src={item.fotoUrl}
                                alt={item.caption || ''}
                                fill
                                className="object-cover"
                                unoptimized
                              />
                            </div>
                          )}
                          <p className="text-xs text-gray-500 mt-1 truncate">{item.caption || '–'}</p>
                          <ConfirmButton
                            action={async () => {
                              'use server'
                              await deleteGaleriItem(item.id)
                              return { success: true }
                            }}
                            prompt="Hapus foto ini?"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </details>
          </div>
        ))}
      </div>
    </div>
  )
}
