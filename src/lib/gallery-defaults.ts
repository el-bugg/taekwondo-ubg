type PhotoSize = readonly [width: number, height: number]

function createAlbum(id: string, caption: string, captionEn: string, tanggal: string, sizes: PhotoSize[]) {
  return {
    id,
    caption,
    captionEn,
    tanggal,
    ratio: 'auto',
    items: sizes.map(([width, height], index) => {
      const name = `${id}-${String(index + 1).padStart(2, '0')}`
      return {
        id: name,
        fotoUrl: `/galeri/${name}.jpeg`,
        videoUrl: null,
        ratio: 'auto',
        width,
        height,
      }
    }),
  }
}

// Album bawaan dari foto makrab yang sudah dikonfirmasi pengurus. Tanggal hanya
// diketahui bulan dan tahunnya, jadi kartu menampilkan bulan + tahun.
export const defaultGalleryAlbums = [
  createAlbum('makrab-2024', 'Makrab 2024', 'Bonding Night 2024', '2024-12-01T00:00:00.000Z', [
    [780, 1040],
    [780, 1040],
    [780, 1040],
    [780, 1040],
    [780, 1040],
    [780, 1040],
    [780, 1040],
    [780, 1040],
    [960, 1280],
  ]),
  createAlbum('makrab-2025', 'Makrab 2025', 'Bonding Night 2025', '2025-10-01T00:00:00.000Z', [
    [1040, 780],
    [1040, 780],
    [1040, 780],
    [1040, 780],
    [1040, 780],
    [1040, 780],
    [960, 1280],
    [960, 1280],
    [960, 1280],
    [960, 1280],
  ]),
  createAlbum('makrab-2026', 'Makrab 2026', 'Bonding Night 2026', '2026-12-01T00:00:00.000Z', [
    [720, 1280],
    [720, 1280],
    [720, 1280],
    [720, 1280],
    [720, 1280],
  ]),
]
