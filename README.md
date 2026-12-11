# Taekwondo UBG — Sistem Informasi Web

Website resmi UKM Taekwondo Universitas Bumigora. Situs ini bersifat **information-first**: pengunjung dapat membaca profil, jadwal, agenda, prestasi, berita, galeri, surat publik, dan mengirim pendaftaran tanpa membuat akun. Hanya pengurus (maksimal 3 admin) yang dapat masuk untuk mengelola konten dan data pendaftar.

---

## Fitur Utama

**Publik**
- Beranda, profil/sejarah/visi-misi, jadwal latihan, agenda, prestasi.
- Berita kurasi: judul, deskripsi, foto, kategori, dan tautan sumber eksternal.
- Pencarian berita dan galeri tata letak masonry; bingkai foto mengikuti rasio gambar yang diunggah admin.
- Peta lokasi tertanam (embed) dan formulir kontak terpisah dari pendaftaran.
- Pendaftaran anggota tanpa akun: data masuk ke daftar admin, lalu pemohon diarahkan ke WhatsApp bendahara untuk konfirmasi.
- Surat publik (mis. surat izin orang tua, surat keterangan aktif organisasi) dapat dibuka/diunduh.
- Struktur pengurus ditampilkan sebagai bagan organisasi hierarkis.

**Admin (maksimal 3 akun)**
- Dashboard ringkasan pendaftar baru, pesan belum dibaca, dan aktivitas terbaru.
- Pendaftaran: cari, filter status, urutkan, ubah status/catatan, ekspor ke **Excel (.xlsx), Word (.docx), dan PDF**, salin ringkasan, unduh per pendaftar.
- Pesan kontak: tandai dibaca, tandai semua, hapus.
- Konten: berita, galeri (unggah hingga 10 file sekaligus, atur rasio), pengurus, agenda, prestasi, jadwal, surat.
- Surat publik/privat: surat privat hanya dapat dibuka admin; unggahan disimpan di penyimpanan terlindungi.
- Pengaturan situs, tautan resmi, teks beranda/tentang, kontak, WhatsApp bendahara (hanya ditampilkan setelah pendaftaran), dan akun admin.
- Keamanan: login email + password, rate limit, password wajib diganti saat login pertama, sesi dapat dicabut, audit log, dan header keamanan.

---

## Teknologi

- **Next.js 16** (App Router) + React 19 + TypeScript
- **Prisma 6** + **libSQL** (`@libsql/client`) — SQLite lokal, Turso untuk produksi
- **NextAuth v5** (JWT), **bcrypt**
- **Tailwind CSS v4**
- **sharp** (kompresi/konversi gambar ke WEBP)
- **xlsx**, **docx**, **pdfkit** (ekspor data pendaftar)

---

## Menjalankan Secara Lokal

### 1. Install dependensi

```bash
npm install
```

### 2. Siapkan `.env`

```bash
cp .env.example .env
```

Isi minimal:

```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="string-acak-panjang"
NEXTAUTH_SECRET="string-acak-panjang"
```

### 3. Siapkan skema dan konten awal

```bash
npm run db:init
npx prisma db seed
```

`db:init` menerapkan `prisma/schema.sql` secara idempoten. Seed hanya mengisi **pengaturan resmi** dan **2 template surat publik** — tidak ada data dummy (berita, prestasi, anggota, atau pengurus contoh).

### 4. Buat admin lokal (opsional)

Akun admin dibuat dari environment variable, bukan dari seed:

```bash
INITIAL_ADMIN_EMAIL="admin@contoh.test" \
INITIAL_ADMIN_PASSWORD="password-lokal-yang-kuat" \
INITIAL_ADMIN_NAME="Admin Lokal" \
node scripts/bootstrap-admin.mjs
```

Saat login pertama, admin wajib mengganti password. Jangan gunakan kredensial contoh ini di produksi.

### 5. Jalankan

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

---

## Halaman

| Jalur | Akses | Keterangan |
|---|---|---|
| `/` | Publik | Beranda |
| `/tentang` | Publik | Profil, sejarah, visi-misi, pengurus |
| `/jadwal` | Publik | Jadwal latihan, peta, rencana hujan |
| `/agenda` | Publik | Agenda/kegiatan mendatang |
| `/prestasi` | Publik | Daftar prestasi |
| `/berita` | Publik | Berita + pencarian |
| `/berita/[slug]` | Publik | Detail berita + tautan sumber |
| `/galeri` | Publik | Galeri masonry foto/video |
| `/surat` | Publik | Surat publik saja |
| `/kontak` | Publik | Peta + formulir kontak |
| `/daftar` | Publik | Formulir pendaftaran (tanpa akun) |
| `/login` | Publik | Login admin |
| `/ganti-password` | Admin | Ganti password wajib |
| `/admin` | Admin | Dashboard |
| `/admin/pendaftaran` | Admin | Data pendaftar + ekspor |
| `/admin/pesan` | Admin | Pesan kontak |
| `/admin/konten/*` | Admin | Berita, galeri, pengurus, agenda, prestasi, jadwal, surat |
| `/admin/pengaturan` | Admin | Pengaturan situs + akun admin |
| `/api/admin/pendaftaran/export` | Admin | Ekspor `xlsx` / `docx` / `pdf` |
| `/api/uploads/[filename]` | Publik/privat | File publik bebas; file privat wajib login |

---

## Catatan Keamanan

- Nomor WhatsApp pengurus tidak ditampilkan publik. Nomor bendahara hanya muncul setelah pendaftaran berhasil.
- File privat (surat internal) harus diunggah lewat form admin agar tersimpan di database dan hanya bisa diakses admin. File di folder `public/` dapat diakses langsung lewat URL.
- Maksimal 3 akun admin. Admin pertama dibuat dari `INITIAL_ADMIN_*`, admin berikutnya dari menu Pengaturan.
- Jangan pernah menyimpan token, password, atau secret di Git.
- Endpoint ekspor memeriksa sesi admin; unggahan memvalidasi tipe file dan magic bytes.

---

## Build Production

```bash
npm run build
npm run start
```

Untuk produksi dengan Turso + bootstrap admin:

```bash
npm run start:production
```

Perintah tersebut menjalankan migrasi v2 → inisialisasi skema → pembuatan admin awal → `next start`.

---

## Deploy Gratis Permanen: Turso + Render

- **Turso** (libSQL) sebagai database permanen. Unggahan disimpan sebagai BLOB di database, jadi tidak membutuhkan disk persisten.
- **Render Web Service** plan Free (region Singapura). Instance tidur setelah idle ±15 menit dan bangun otomatis saat diakses.

### 1. Siapkan Turso

```bash
turso auth login
turso db create taekwondo-ubg
turso db show taekwondo-ubg --url        # -> libsql://...
turso db tokens create taekwondo-ubg     # -> token
```

### 2. Deploy ke Render

1. Push repositori ke GitHub (`el-bugg/taekwondo-ubg`).
2. Buka **Render Dashboard → New → Blueprint**, pilih repo ini (`render.yaml` sudah tersedia).
3. Isi environment variable:
   - `DATABASE_URL` = URL `libsql://...`
   - `DATABASE_AUTH_TOKEN` = token Turso
   - `INITIAL_ADMIN_EMAIL` = email admin pertama
   - `INITIAL_ADMIN_PASSWORD` = password awal (minimal 12 karakter, huruf + angka)
   - `INITIAL_ADMIN_NAME` = nama admin (opsional)
4. `NEXTAUTH_SECRET` dibuat otomatis oleh Render. Jangan menaruh rahasia di Git.
5. Setelah **Live**, buka `/login`, ganti password, lalu lengkapi Pengaturan Situs, pengurus, jadwal, dan konten.

> **Penting:** buat backup Turso sebelum deploy pertama v2 karena migrasi menghapus tabel area anggota/akun lama. Konten resmi (pengurus, pengaturan) dipertahankan.

### 3. Backup

```bash
turso db shell taekwondo-ubg ".dump" > backup.sql
```

atau gunakan fitur backup di dashboard Turso.

---

## Struktur Database (ringkas)

- `User` — admin (maks. 3), password hash, status aktif, versi sesi.
- `Registration` — pendaftar baru beserta status dan catatan admin.
- `News`, `GalleryItem`, `Event`, `Achievement`, `TrainingSchedule`, `Officer`, `LetterTemplate`.
- `ContactMessage`, `SiteSetting`, `UploadFile` (BLOB), `ActivityLog`.

Model lama (anggota, absensi, iuran, ujian, sesi latihan, album galeri, dokumen) sudah dihapus pada migrasi v2.
