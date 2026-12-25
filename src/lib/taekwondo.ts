export const SABUK_LEVELS: string[] = [
  'Putih (10 Geup)',
  'Putih ujung kuning (9 Geup)',
  'Kuning (8 Geup)',
  'Kuning ujung hijau (7 Geup)',
  'Hijau (6 Geup)',
  'Hijau ujung biru (5 Geup)',
  'Biru (4 Geup)',
  'Biru ujung merah (3 Geup)',
  'Merah (2 Geup)',
  'Merah ujung hitam (1 Geup)',
  'Hitam (Dan)',
]

export type UbgFaculty = {
  name: string
  prodi: string[]
}

export const UBG_FACULTIES: UbgFaculty[] = [
  {
    name: 'Fakultas Teknik',
    prodi: [
      'S1 Ilmu Komputer',
      'S1 Teknologi Informasi',
      'S1 Rekayasa Perangkat Lunak',
      'S1 Teknologi Pangan',
      'D3 Rekayasa Perangkat Lunak',
      'D3 Sistem Informasi',
    ],
  },
  {
    name: 'Fakultas Humaniora, Hukum & Pariwisata',
    prodi: ['S1 Sastra Inggris', 'S1 Pariwisata', 'S1 Hukum'],
  },
  {
    name: 'Fakultas Kedokteran',
    prodi: ['S1 Kedokteran', 'Profesi Dokter'],
  },
  {
    name: 'Fakultas Kesehatan',
    prodi: ['S1 Gizi', 'S1 Farmasi'],
  },
  {
    name: 'Fakultas Ekonomi & Bisnis',
    prodi: ['S1 Manajemen', 'S1 Akuntansi', 'S1 Bisnis Digital'],
  },
  {
    name: 'Fakultas Seni & Desain',
    prodi: ['S1 Desain Komunikasi Visual', 'S1 Seni Pertunjukan'],
  },
  {
    name: 'Fakultas Pendidikan',
    prodi: ['S1 Pendidikan Bahasa Inggris', 'S1 Pendidikan Kepelatihan Olahraga', 'S1 Pendidikan Teknologi Informasi'],
  },
]

export const UBG_PRODI = UBG_FACULTIES.flatMap(faculty => faculty.prodi)

export function prodiLabel(value: string | null | undefined) {
  return value ? value.replace(/^(S1|D3|Profesi)\s+/i, '') : ''
}

export const UBG_FACULTY_COUNT = UBG_FACULTIES.length
export const UBG_PRODI_COUNT = UBG_PRODI.length
