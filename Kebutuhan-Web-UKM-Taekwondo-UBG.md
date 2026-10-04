# Dokumen Kebutuhan Website UKM Taekwondo UBG

_Spesifikasi fitur, fungsi, front end, dan back end_

# 1. Prompt Utama (salin ke Antigravity)

```
Kamu adalah senior full-stack developer. Bangun website UKM Taekwondo UBG
dari awal (front end + back end) berdasarkan dokumen kebutuhan ini.

Langkah pertama:
1. Buat folder proyek baru bernama "web-ukm-taekwondo-ubg" di workspace
   saat ini. Jangan menimpa file atau folder yang sudah ada.
2. Inisialisasi proyek di dalam folder tersebut sesuai tech stack Bagian 5.
3. Kerjakan bertahap sesuai Bagian 10 (Tahapan Pengerjaan). Berhenti di
   akhir setiap fase, jelaskan apa yang sudah jadi dan cara menjalankannya,
   lalu tunggu konfirmasi saya sebelum lanjut.

Aturan umum:
- Semua teks antarmuka berbahasa Indonesia.
- Kode rapi, diberi komentar singkat pada bagian penting, dan ada README.
- Sediakan data contoh (seed) agar web langsung terlihat berisi.
- Jangan menyimpan password atau secret di kode; gunakan file .env.
- Jika ada keputusan yang belum jelas, pilih opsi paling sederhana dan
  catat asumsinya di README.
```

Bagian 2 sampai 11 di bawah adalah spesifikasi lengkap yang harus diikuti agent. Salin seluruh isi dokumen ini ke Antigravity bersama prompt utama di atas.

# 2. Gambaran Proyek

- **Nama:** Website UKM Taekwondo UBG.
- **Tujuan:** menjadi wajah resmi UKM bagi publik (informasi dan pendaftaran) sekaligus sistem internal untuk anggota dan pengurus (absensi, iuran, materi, data anggota).
- **Pengguna:** calon anggota dan publik, anggota, pelatih, dan admin/pengurus.
- **Platform:** website responsif, diutamakan nyaman dibuka di HP.
- **Bahasa:** Indonesia.

# 3. Peran Pengguna

| Peran | Deskripsi | Hak akses utama |
|---|---|---|
| Publik (tamu) | Pengunjung tanpa login | Melihat halaman publik, mendaftar jadi anggota, mengirim pesan kontak |
| Anggota | Anggota UKM yang sudah disetujui | Dashboard anggota, profil, absensi, iuran, materi, pengumuman internal |
| Pelatih | Pelatih atau pengurus bidang latihan | Semua hak anggota + kelola sesi latihan, absensi, hasil ujian, materi |
| Admin | Pengurus inti | Akses penuh: konten, anggota, pendaftaran, iuran, pengaturan situs |

# 4. Fitur dan Fungsi

## 4.1 Halaman publik

| Fitur | Fungsi yang harus ada |
|---|---|
| Beranda | Banner utama, sambutan singkat, tombol "Daftar Sekarang", ringkasan jadwal latihan, 3 berita terbaru, highlight prestasi |
| Tentang UKM | Sejarah, visi dan misi, struktur pengurus (foto, nama, jabatan), profil pelatih |
| Jadwal latihan | Tabel hari, jam, lokasi, dan keterangan kelompok latihan |
| Agenda kegiatan | Daftar event mendatang dan yang sudah lewat (kejuaraan, ujian sabuk, pelatihan), dengan detail dan tanggal |
| Prestasi | Daftar prestasi dengan filter tahun dan kategori; tiap item berisi nama kejuaraan, juara, nama atlet, tahun |
| Berita / artikel | Daftar dan halaman detail berita, pencarian, kategori, pagination |
| Galeri | Kumpulan album foto, tampilan grid dengan lightbox, dukungan tautan video YouTube |
| Pendaftaran anggota | Formulir online: nama, NIM, fakultas/prodi, angkatan, nomor WhatsApp, email, tingkat sabuk saat ini, alasan bergabung, foto. Validasi lengkap dan halaman konfirmasi |
| Kontak | Informasi kontak, tautan WhatsApp dan Instagram, peta lokasi, formulir pesan |
| Login | Halaman masuk untuk anggota, pelatih, dan admin |

## 4.2 Area anggota (wajib login)

| Fitur | Fungsi yang harus ada |
|---|---|
| Dashboard | Ringkasan: sabuk saat ini, persentase kehadiran, status iuran bulan ini, pengumuman terbaru, jadwal latihan terdekat |
| Profil | Lihat dan ubah data diri, foto, nomor WhatsApp, dan password |
| Absensi | Absen dengan scan QR sesi latihan atau kode sesi; riwayat kehadiran dengan filter bulan |
| Riwayat sabuk dan ujian | Daftar ujian kenaikan sabuk beserta tanggal, hasil, dan sertifikat |
| Riwayat kejuaraan | Kejuaraan yang pernah diikuti beserta hasilnya |
| Iuran kas | Lihat tagihan per periode, status lunas atau belum, unggah bukti pembayaran |
| Pengumuman internal | Daftar pengumuman khusus anggota, dengan penanda sudah dibaca |
| Materi latihan | Panduan poomsae, aturan pertandingan, dan video teknik, dikelompokkan per kategori dan tingkat sabuk |
| Unduhan dokumen | Formulir, proposal, dan dokumen UKM yang bisa diunduh |

## 4.3 Fitur pelatih

- Membuat sesi latihan (tanggal, jam, lokasi) dan menghasilkan QR code absensi yang berlaku selama sesi.
- Input atau koreksi absensi manual untuk anggota yang lupa absen.
- Input hasil ujian kenaikan sabuk dan memperbarui tingkat sabuk anggota.
- Unggah dan kelola materi latihan.

## 4.4 Panel admin

| Fitur | Fungsi yang harus ada |
|---|---|
| Dashboard admin | Statistik: jumlah anggota aktif, pendaftar baru, rata-rata kehadiran, total iuran terkumpul |
| Kelola konten | CRUD berita, galeri, prestasi, agenda, jadwal latihan, struktur pengurus, pengumuman, dokumen. Editor teks kaya dan unggah gambar |
| Pendaftaran masuk | Daftar pendaftar, detail, setujui atau tolak. Saat disetujui, akun anggota dibuat otomatis dengan password sementara |
| Kelola anggota | Lihat, cari, filter, ubah data, ubah peran, aktifkan atau nonaktifkan akun, reset password |
| Kelola iuran | Buat periode iuran, tetapkan nominal, verifikasi bukti bayar, lihat tunggakan |
| Rekap dan ekspor | Rekap absensi dan iuran per bulan, ekspor ke Excel/CSV |
| Pesan masuk | Daftar pesan dari formulir kontak, tandai sudah dibaca atau dibalas |
| Pengaturan situs | Ubah logo, nama, kontak, tautan media sosial, dan teks beranda |

# 5. Tech Stack (Front End dan Back End)

Gunakan satu codebase full-stack agar mudah dijalankan dan dirawat oleh pengurus berikutnya.

| Lapisan | Teknologi |
|---|---|
| Framework | Next.js (App Router) dengan TypeScript |
| Front end / UI | React, Tailwind CSS, komponen UI bergaya shadcn/ui, ikon lucide-react |
| Form dan validasi | React Hook Form + Zod (validasi dipakai di client dan server) |
| Back end | Next.js Route Handlers dan Server Actions (REST API internal) |
| Autentikasi | Auth.js (NextAuth) dengan login email/NIM + password, password di-hash bcrypt, sesi berbasis cookie |
| Otorisasi | Middleware dan pengecekan peran (RBAC) di sisi server untuk setiap route dan aksi |
| Database | Prisma ORM; SQLite untuk pengembangan lokal, bisa dipindah ke PostgreSQL untuk produksi |
| Penyimpanan file | Folder lokal /public/uploads saat pengembangan, dibuat lewat satu modul abstraksi agar mudah diganti ke cloud storage |
| QR code | Library qrcode (generate) dan html5-qrcode (scan lewat kamera HP) |
| Ekspor data | Library xlsx atau exceljs |
| Lain-lain | ESLint, Prettier, file .env.example, dan README berisi cara menjalankan |

## Front end

- Mobile-first dan responsif untuk layar HP, tablet, dan desktop.
- Navbar publik dengan menu: Beranda, Tentang, Jadwal, Agenda, Prestasi, Berita, Galeri, Kontak, tombol Daftar dan Login.
- Layout terpisah untuk area anggota dan panel admin (sidebar navigasi, di HP berubah jadi menu geser).
- Tema visual: sporty, bersih, dan berwibawa. Warna dasar putih, hitam, dan merah dengan aksen biru; sediakan variabel warna agar mudah diganti. Logo UKM berupa placeholder yang bisa diganti.
- Tampilkan state loading, state kosong, dan pesan error yang jelas pada setiap halaman data.
- Metadata SEO (title, description, Open Graph) pada halaman publik.
- Aksesibilitas dasar: kontras warna memadai, teks alternatif pada gambar, navigasi keyboard.

## Back end

- API terstruktur per modul (auth, members, registrations, sessions, attendance, dues, news, gallery, achievements, events, materials, messages, settings).
- Validasi semua input dengan Zod di server; jangan percaya validasi dari client.
- Pengecekan peran pada setiap endpoint; anggota hanya boleh mengakses datanya sendiri.
- Pagination, pencarian, dan filter di endpoint daftar.
- Unggah file dibatasi tipe dan ukuran (gambar maks 2 MB, dokumen/PDF maks 5 MB), dengan nama file diacak.
- Rate limiting sederhana pada login dan formulir publik untuk mencegah spam.
- Absensi QR memakai token sesi yang kedaluwarsa dan hanya bisa dipakai sekali per anggota per sesi.
- Catat log aktivitas penting admin (setujui anggota, ubah peran, verifikasi iuran).

# 6. Rancangan Database

Gunakan Prisma schema dengan relasi yang sesuai. Tabel minimal:

| Tabel | Isi utama |
|---|---|
| User | id, nama, email, NIM, passwordHash, role (ADMIN, PELATIH, ANGGOTA), isActive, createdAt |
| MemberProfile | userId, fakultas, prodi, angkatan, noWa, fotoUrl, sabukSaatIni, tanggalBergabung |
| Registration | data formulir pendaftaran, status (PENDING, APPROVED, REJECTED), catatan admin |
| TrainingSchedule | hari, jamMulai, jamSelesai, lokasi, keterangan |
| TrainingSession | tanggal, lokasi, qrToken, expiresAt, createdBy |
| Attendance | sessionId, userId, waktuAbsen, metode (QR, MANUAL) |
| BeltExam | userId, tanggal, dariSabuk, keSabuk, hasil, sertifikatUrl |
| Achievement | judul, kejuaraan, kategori, namaAtlet, tahun, fotoUrl |
| Event | judul, deskripsi, tanggal, lokasi, kategori, posterUrl |
| News | judul, slug, isi, kategori, gambarUrl, status (DRAFT, PUBLISHED), tanggalTerbit |
| GalleryAlbum / GalleryItem | album, foto, caption, atau tautan video |
| Announcement | judul, isi, targetPeran, tanggal, penandaBaca per user |
| DuesPeriod / DuesPayment | periode, nominal, userId, status (BELUM, MENUNGGU, LUNAS), buktiUrl, diverifikasiOleh |
| Material | judul, kategori, tingkatSabuk, tipe (PDF, VIDEO, LINK), url |
| Document | judul, fileUrl, kategori |
| Officer | nama, jabatan, periode, fotoUrl, urutan |
| ContactMessage | nama, email, pesan, sudahDibaca |
| SiteSetting | key, value (logo, kontak, sosial media, teks beranda) |
| ActivityLog | userId, aksi, detail, waktu |

# 7. Struktur Halaman (Routes)

```
PUBLIK
/                     Beranda
/tentang              Tentang UKM, pengurus, pelatih
/jadwal               Jadwal latihan
/agenda               Daftar agenda, /agenda/[id] detail
/prestasi             Daftar prestasi
/berita               Daftar berita, /berita/[slug] detail
/galeri               Galeri album dan foto
/daftar               Formulir pendaftaran anggota
/kontak               Kontak dan formulir pesan
/login                Halaman login

ANGGOTA (login)
/anggota              Dashboard
/anggota/profil       Profil dan ubah password
/anggota/absensi      Scan QR dan riwayat absensi
/anggota/sabuk        Riwayat ujian dan kejuaraan
/anggota/iuran        Tagihan dan unggah bukti bayar
/anggota/pengumuman   Pengumuman internal
/anggota/materi       Materi latihan
/anggota/dokumen      Unduhan dokumen

PELATIH
/pelatih/sesi         Buat sesi, QR code, absensi manual
/pelatih/ujian        Input hasil ujian sabuk
/pelatih/materi       Kelola materi

ADMIN
/admin                Dashboard statistik
/admin/pendaftaran    Persetujuan pendaftar
/admin/anggota        Kelola anggota
/admin/iuran          Kelola iuran
/admin/konten/...     Berita, galeri, prestasi, agenda, jadwal, pengurus
/admin/pesan          Pesan masuk
/admin/rekap          Rekap dan ekspor
/admin/pengaturan     Pengaturan situs
```

# 8. Struktur Folder yang Diharapkan

```
web-ukm-taekwondo-ubg/
  prisma/            schema.prisma, seed.ts
  public/            logo, gambar statis, uploads/
  src/
    app/             halaman dan route handlers (publik, anggota, pelatih, admin, api)
    components/      komponen UI dan layout yang dipakai ulang
    lib/             prisma client, auth, validasi (zod), util, storage
    middleware.ts    proteksi route berdasarkan peran
  .env.example
  README.md          cara install, migrasi database, seed, dan menjalankan
```

# 9. Kebutuhan Non-Fungsional

- **Keamanan:** password di-hash, proteksi CSRF dan XSS bawaan framework, sanitasi input rich text, tidak ada secret di repository.
- **Privasi:** data pribadi anggota (WA, NIM, foto) hanya terlihat oleh pemilik data, pelatih, dan admin.
- **Performa:** gambar dioptimasi (next/image), halaman publik memakai caching bila memungkinkan.
- **Pemeliharaan:** kode modular dan terdokumentasi supaya mudah diserahkan ke kepengurusan berikutnya.
- **Backup:** sediakan skrip atau petunjuk backup database di README.
- **Kompatibilitas:** berjalan baik di Chrome dan Safari pada HP serta desktop.

# 10. Tahapan Pengerjaan

Agent wajib berhenti di akhir tiap fase, menjelaskan hasilnya dan cara menjalankan, lalu menunggu konfirmasi.

## Fase 1 - Fondasi dan halaman publik

- Buat folder proyek, inisialisasi Next.js, Tailwind, Prisma, dan struktur folder.
- Buat schema database dan seed data contoh.
- Bangun layout, navbar, footer, dan semua halaman publik.
- Bangun formulir pendaftaran anggota dan penyimpanannya.
- Hasil akhir: web publik berjalan di localhost dengan data contoh.

## Fase 2 - Autentikasi, panel admin dasar, area anggota

- Login, logout, middleware peran, dan ubah password.
- Admin: CRUD berita, galeri, prestasi, agenda, jadwal, pengurus; persetujuan pendaftaran dan pembuatan akun.
- Anggota: dashboard dan profil.

## Fase 3 - Absensi, iuran, materi

- Pelatih: sesi latihan, QR code, absensi manual, input ujian sabuk.
- Anggota: absen via QR dan riwayat.
- Iuran: periode, unggah bukti bayar, verifikasi admin.
- Materi latihan, dokumen unduhan, pengumuman internal.

## Fase 4 - Rekap, pengaturan, penyempurnaan

- Rekap dan ekspor Excel, pesan masuk, pengaturan situs, log aktivitas.
- Perapihan tampilan, pengujian alur utama, perbaikan bug.
- Panduan deploy (Vercel atau VPS) dan README final.

# 11. Kriteria Selesai

- Proyek bisa dijalankan dengan perintah yang tertulis jelas di README (install, migrate, seed, dev).
- Semua fitur pada Bagian 4 berfungsi sesuai peran masing-masing.
- Anggota tidak bisa mengakses halaman admin atau data anggota lain.
- Tampilan nyaman di HP dan desktop.
- Tidak ada error pada build produksi.
