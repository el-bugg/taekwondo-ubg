# Taekwondo UBG — Sistem Informasi Web

Website resmi dan sistem manajemen anggota Unit Kegiatan Mahasiswa Taekwondo Universitas Bumigora.

## Teknologi

- **Next.js 16** (App Router)
- **Prisma ORM** + SQLite (untuk production dapat diganti PostgreSQL)
- **NextAuth v5** (autentikasi sesi berbasis JWT)
- **Tailwind CSS v4**
- **xlsx** (ekspor Excel)

---

## Cara Instalasi & Menjalankan

### 1. Clone repositori

```bash
git clone <url-repo>
cd web-ukm-taekwondo-ubg
```

### 2. Install dependensi

```bash
npm install
```

### 3. Buat file `.env`

Salin dari contoh lalu isi:

```bash
cp .env.example .env
```

Isi `.env`:

```env
# URL database SQLite (relatif terhadap folder prisma/)
DATABASE_URL="file:./dev.db"

# Secret untuk enkripsi token JWT (wajib diisi, minimal 32 karakter)
# Generate: openssl rand -base64 32
AUTH_SECRET="isi-dengan-string-acak-panjang"
NEXTAUTH_SECRET="isi-dengan-string-acak-panjang"
```

### 4. Migrasi database

```bash
npx prisma migrate dev --name init
```

### 5. Seed data contoh

```bash
npx prisma db seed
```

### 6. Jalankan server development

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

---

## Akun lokal (setelah seed)

| Role    | Email / NIM             | Password     |
|---------|-------------------------|--------------|
| Admin contoh lokal | `admin@taekwondo-ubg.com` | `password123` |
| Pelatih | `pelatih@taekwondo-ubg.com` | `password123` |
| Anggota | `andi@mhs.ubg.ac.id` atau NIM `210123` | `password123` |
| Anggota | `budi@mhs.ubg.ac.id` atau NIM `210124` | `password123` |

---

## Struktur Halaman

| Jalur | Akses | Keterangan |
|---|---|---|
| `/` | Publik | Beranda |
| `/tentang` | Publik | Profil UKM & Pengurus |
| `/jadwal` | Publik | Jadwal latihan |
| `/agenda` | Publik | Event & agenda |
| `/berita` | Publik | Berita & artikel |
| `/prestasi` | Publik | Daftar prestasi |
| `/galeri` | Publik | Galeri foto |
| `/kontak` | Publik | Form kontak |
| `/daftar` | Publik | Formulir pendaftaran anggota |
| `/login` | Publik | Login |
| `/admin/*` | Admin saja | Manajemen konten, anggota, iuran, log, dan panduan pengurus |
| `/pelatih/*` | Pelatih | Sesi latihan, ujian sabuk, materi |
| `/anggota/*` | Anggota | Absensi, iuran, materi, profil |

---

Data akun contoh dan kata sandinya hanya untuk database pengembangan lokal. Jangan jalankan seed contoh pada produksi.

## Logo

Letakkan logo di `public/logo.jpeg` (atau ubah URL logo pada Pengaturan Situs). Logo ini akan otomatis muncul di Navbar, Footer, dan halaman Login.

---

## Build Production

```bash
npm run build
npm run start
```

---

## Deploy Render

Blueprint `render.yaml` menyiapkan web service di Singapura dengan SQLite dan file unggahan pada persistent disk. Aplikasi ini tetap satu instance karena SQLite dan persistent disk dipakai bersama; jangan hapus disk atau turunkan kapasitasnya tanpa mengekspor data terlebih dahulu.

1. Push repositori ke GitHub.
2. Buka Blueprint Render dengan repository ini lalu periksa nama layanan, disk 5 GB, region Singapura, dan rencana berbayar.
3. Saat membuat Blueprint, isi `INITIAL_ADMIN_EMAIL` dan `INITIAL_ADMIN_PASSWORD` di dashboard Render (password minimal 12 karakter). Jangan masukkan rahasia ke Git.
4. Setelah deploy selesai, buka `/login`, masuk sebagai admin, lalu segera periksa pengaturan situs, pengurus, jadwal dan dokumen.

Layanan berbayar diperlukan agar disk persisten bisa dipasang. `npm run start:production` menjalankan migrasi, membuat admin pertama satu kali dari environment variable, lalu menjalankan situs.

## Catatan Database

- Untuk produksi di Render, SQLite tetap digunakan pada persistent disk di `/var/data/taekwondo.db`; file unggahan disimpan di `/var/data/private_uploads`.
- File database lokal diabaikan oleh Git. Jalankan `npx prisma migrate dev` untuk pengembangan lokal dan `npx prisma db seed` hanya pada database lokal.

