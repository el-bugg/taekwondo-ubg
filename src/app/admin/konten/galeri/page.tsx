import prisma from '@/lib/prisma'
import { requireRole } from '@/lib/authz'
import { createGaleriAlbum, updateGaleriAlbum, deleteGaleriAlbum, createGaleriItem, deleteGaleriItem } from '@/app/actions/konten'

export default async function KelolaGaleri() {
    await requireRole('ADMIN')
    const albums = await prisma.galleryAlbum.findMany({
        include: { items: true },
        orderBy: { nama: 'asc' }
    })

    return (
        <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Kelola Galeri</h1>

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
                        <button type="submit" className="bg-[#8B0000] text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-red-900">Buat Album</button>
                    </div>
                </form>
            </div>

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
                                <span className="text-xs text-blue-600">Kelola</span>
                            </summary>
                            <div className="p-5 border-t">
                                {/* Edit Album */}
                                <form action={updateGaleriAlbum.bind(null, album.id)} className="flex gap-3 mb-4">
                                    <input name="nama" defaultValue={album.nama} placeholder="Nama album" className="flex-1 rounded border border-gray-300 p-2 text-sm" />
                                    <input name="deskripsi" defaultValue={album.deskripsi || ''} placeholder="Deskripsi" className="flex-1 rounded border border-gray-300 p-2 text-sm" />
                                    <button type="submit" className="bg-blue-600 text-white px-3 py-1.5 rounded text-sm hover:bg-blue-700 whitespace-nowrap">Simpan</button>
                                    <form action={deleteGaleriAlbum.bind(null, album.id)}>
                                        <button type="submit" className="text-red-600 text-sm px-2 hover:text-red-800">Hapus Album</button>
                                    </form>
                                </form>

                                {/* Tambah Foto */}
                                <form action={createGaleriItem} className="flex gap-3 mb-4 border-t pt-4">
                                    <input type="hidden" name="albumId" value={album.id} />
                                    <input name="fotoUrl" required placeholder="URL foto" className="flex-1 rounded border border-gray-300 p-2 text-sm" />
                                    <input name="caption" placeholder="Keterangan" className="flex-1 rounded border border-gray-300 p-2 text-sm" />
                                    <button type="submit" className="bg-[#8B0000] text-white px-3 py-1.5 rounded text-sm hover:bg-red-900 whitespace-nowrap">+ Foto</button>
                                </form>

                                {/* Daftar Foto */}
                                <div className="grid grid-cols-3 gap-2">
                                    {album.items.map(item => (
                                        <div key={item.id} className="relative group/img">
                                            {item.fotoUrl && (
                                                <img src={item.fotoUrl} alt={item.caption || ''} className="w-full h-24 object-cover rounded" />
                                            )}
                                            <p className="text-xs text-gray-500 mt-1 truncate">{item.caption || 'Tanpa keterangan'}</p>
                                            <form action={deleteGaleriItem.bind(null, item.id)}>
                                                <button type="submit" className="text-xs text-red-600 hover:text-red-800">Hapus</button>
                                            </form>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </details>
                    </div>
                ))}
            </div>
        </div>
    )
}
