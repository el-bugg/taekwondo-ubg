type PhotoSize = readonly [width: number, height: number]
type Photo = readonly [width: number, height: number, caption: string, captionEn: string]

function createAlbum(
  id: string,
  caption: string,
  captionEn: string,
  tanggal: string,
  photos: Photo[],
) {
  return {
    id,
    caption,
    captionEn,
    tanggal,
    ratio: 'auto',
    items: photos.map(([width, height, itemCaption, itemCaptionEn], index) => {
      const name = `${id}-${String(index + 1).padStart(2, '0')}`
      return {
        id: name,
        fotoUrl: `/galeri/${name}.jpeg`,
        videoUrl: null,
        caption: itemCaption,
        captionEn: itemCaptionEn,
        ratio: 'auto',
        width,
        height,
      }
    }),
  }
}

// Album bawaan dari foto makrab yang sudah dikonfirmasi pengurus. Tanggal hanya
// diketahui bulan dan tahunnya, jadi kartu menampilkan bulan + tahun.
const portrait: PhotoSize = [780, 1040]
const landscape: PhotoSize = [1040, 780]
const tall: PhotoSize = [960, 1280]
const phone: PhotoSize = [720, 1280]

export const defaultGalleryAlbums = [
  createAlbum('makrab-2024', 'Makrab 2024', 'Bonding Night 2024', '2024-12-01T00:00:00.000Z', [
    [...portrait, 'Anggota berkumpul dan mengobrol di pasir dekat tenda dan pohon kelapa.', 'Members gather and chat on the sand near the tents and coconut trees.'],
    [...portrait, 'Foto bersama seluruh peserta di area tenda, sebagian memberi tanda damai.', 'Group photo of all participants at the tent area, some flashing peace signs.'],
    [...portrait, 'Lima atlet berbaris di pasir dengan latar tebing hijau dan pohon kelapa.', 'Five athletes line up on the sand with a green cliff and coconut trees behind.'],
    [...portrait, 'Barisan peserta berpose di antara tenda dan pepohonan kelapa.', 'Participants pose in a row between the tents and the coconut trees.'],
    [...portrait, 'Suasana santai peserta di tepi tenda saat siang menuju sore.', 'A relaxed moment among participants by the tents from midday into the afternoon.'],
    [...portrait, 'Peserta berpose bersama, sebagian melipat tangan dan tersenyum ke kamera.', 'Members pose together, some with folded arms and smiles for the camera.'],
    [...portrait, 'Foto kelompok dengan satu anggota memberi isyarat tangan ke kamera.', 'Group photo with one member giving a hand sign to the camera.'],
    [...portrait, 'Satu atlet mengambil sikap kuda-kuda di garis pantai sementara teman-temannya menonton.', 'One athlete holds a horse stance at the shoreline while friends look on.'],
    [...tall, 'Malam hari: peserta duduk di kursi kamp di dekat lampu dan tenda.', 'Night time: members sit on camping chairs around the lamp and the tents.'],
  ]),
  createAlbum('makrab-2025', 'Makrab 2025', 'Bonding Night 2025', '2025-10-01T00:00:00.000Z', [
    [...landscape, 'Foto bersama seluruh anggota dengan banner UKM Taekwondo UBG di pantai.', 'Full membership photo with the UKM Taekwondo UBG banner on the beach.'],
    [...landscape, 'Barisan berdiri dan duduk berpose santai, banner dipegang di tengah.', 'Standing and sitting rows pose casually, the banner held in the middle.'],
    [...landscape, 'Anggota berpose dengan tangan terlipat di depan tebing hijau.', 'Members pose with folded arms in front of the green cliff.'],
    [...landscape, 'Foto kelompok; banner UKM dipegang pada baris tengah.', 'Group photo; the UKM banner is held in the middle row.'],
    [...landscape, 'Baris depan duduk di pasir, baris belakang berdiri memegang banner.', 'The front row sits on the sand while the back row stands holding the banner.'],
    [...landscape, 'Sebagian anggota menunjuk banner UKM saat foto bersama.', 'Several members point at the UKM banner during the group photo.'],
    [...tall, 'Ambil gambar lebar: kelompok berdiri di belakang lingkaran api unggun.', 'A wide shot: the group stands behind the campfire ring.'],
    [...tall, 'Kelompok berpose di sekitar tempat api unggun di pasir.', 'The group poses around the fire pit on the sand.'],
    [...tall, 'Peserta duduk dan berdiri mengelilingi lingkaran api unggun.', 'Members sit and stand around the campfire circle.'],
    [...tall, 'Peserta melambaikan tangan ke kamera dari sekitar api unggun.', 'Members wave at the camera from around the campfire.'],
  ]),
  createAlbum('makrab-2026', 'Makrab 2026', 'Bonding Night 2026', '2026-12-01T00:00:00.000Z', [
    [...phone, 'Kelompok kecil peserta berpose di pantai dengan tebing hijau di belakang.', 'A small group poses on the beach with the green cliff behind them.'],
    [...phone, 'Barisan yang sama memberi jempol ke kamera, tenda biru terlihat di samping.', 'The same line gives thumbs-up to the camera, a blue tent visible alongside.'],
    [...phone, 'Foto kelompok dengan latar tenda biru dan pohon kelapa.', 'Group photo framed by the blue tent and the coconut trees.'],
    [...phone, 'Empat anggota jongkok di baris depan, sisanya berdiri di pasir.', 'Four members crouch in the front row while the rest stand on the sand.'],
    [...phone, 'Peserta berkumpul di tepi pasir dengan tebing dan tenda di belakang.', 'Members gather on the sand with the cliff and the tent behind them.'],
  ]),
]
