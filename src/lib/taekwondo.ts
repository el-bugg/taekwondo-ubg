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

type Lang = 'id' | 'en'

const SABUK_EN: Record<string, string> = {
  'Putih (10 Geup)': 'White (10th Geup)',
  'Putih ujung kuning (9 Geup)': 'White with yellow tip (9th Geup)',
  'Kuning (8 Geup)': 'Yellow (8th Geup)',
  'Kuning ujung hijau (7 Geup)': 'Yellow with green tip (7th Geup)',
  'Hijau (6 Geup)': 'Green (6th Geup)',
  'Hijau ujung biru (5 Geup)': 'Green with blue tip (5th Geup)',
  'Biru (4 Geup)': 'Blue (4th Geup)',
  'Biru ujung merah (3 Geup)': 'Blue with red tip (3rd Geup)',
  'Merah (2 Geup)': 'Red (2nd Geup)',
  'Merah ujung hitam (1 Geup)': 'Red with black tip (1st Geup)',
  'Hitam (Dan)': 'Black (Dan)',
}

const FACULTY_EN: Record<string, string> = {
  'Fakultas Teknik': 'Faculty of Engineering',
  'Fakultas Humaniora, Hukum & Pariwisata': 'Faculty of Humanities, Law & Tourism',
  'Fakultas Kedokteran': 'Faculty of Medicine',
  'Fakultas Kesehatan': 'Faculty of Health Sciences',
  'Fakultas Ekonomi & Bisnis': 'Faculty of Economics & Business',
  'Fakultas Seni & Desain': 'Faculty of Arts & Design',
  'Fakultas Pendidikan': 'Faculty of Education',
}

const PRODI_EN: Record<string, string> = {
  'S1 Ilmu Komputer': 'Computer Science',
  'S1 Teknologi Informasi': 'Information Technology',
  'S1 Rekayasa Perangkat Lunak': 'Software Engineering',
  'S1 Teknologi Pangan': 'Food Technology',
  'D3 Rekayasa Perangkat Lunak': 'Software Engineering (Vocational)',
  'D3 Sistem Informasi': 'Information Systems (Vocational)',
  'S1 Sastra Inggris': 'English Literature',
  'S1 Pariwisata': 'Tourism',
  'S1 Hukum': 'Law',
  'S1 Kedokteran': 'Medicine',
  'Profesi Dokter': 'Medical Doctor Program',
  'S1 Gizi': 'Nutrition',
  'S1 Farmasi': 'Pharmacy',
  'S1 Manajemen': 'Management',
  'S1 Akuntansi': 'Accounting',
  'S1 Bisnis Digital': 'Digital Business',
  'S1 Desain Komunikasi Visual': 'Visual Communication Design',
  'S1 Seni Pertunjukan': 'Performing Arts',
  'S1 Pendidikan Bahasa Inggris': 'English Education',
  'S1 Pendidikan Kepelatihan Olahraga': 'Sports Coaching Education',
  'S1 Pendidikan Teknologi Informasi': 'Information Technology Education',
}

export function sabukLabel(value: string, lang: Lang = 'id') {
  return lang === 'en' ? SABUK_EN[value] ?? value : value
}

export function facultyLabel(value: string, lang: Lang = 'id') {
  return lang === 'en' ? FACULTY_EN[value] ?? value : value
}

export function prodiLabel(value: string | null | undefined, lang: Lang = 'id') {
  if (!value) return ''
  if (lang === 'en') return PRODI_EN[value] ?? value.replace(/^(S1|D3|Profesi)\s+/i, '')
  return value.replace(/^(S1|D3|Profesi)\s+/i, '')
}

export const UBG_FACULTY_COUNT = UBG_FACULTIES.length
export const UBG_PRODI_COUNT = UBG_PRODI.length
