# Taekwondo UBG — Sistem Informasi Web

Website resmi dan sistem manajemen anggota Unit Kegiatan Mahasiswa Taekwondo Universitas Buana Graha.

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

## Akun Contoh (setelah seed)

| Role    | Email / NIM             | Password     |
|---------|-------------------------|--------------|
| Admin   | `admin@taekwondo-ubg.com` | `password123` |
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
| `/admin/*` | Admin saja | Manajemen konten, anggota, iuran, log |
| `/pelatih/*` | Pelatih | Sesi latihan, ujian sabuk, materi |
| `/anggota/*` | Anggota | Absensi, iuran, materi, profil |

---

## Logo

Letakkan file logo di `public/logo.png`. Logo ini akan otomatis muncul di Navbar, Footer, dan halaman Login.

---

## Build Production

```bash
npm run build
npm run start
```

---

## Catatan Database

- Untuk production, ganti `provider = "sqlite"` di `prisma/schema.prisma` ke `postgresql` dan perbarui `DATABASE_URL` di `.env`.
- File `prisma/dev.db` diabaikan oleh Git (`.gitignore`). Setiap developer wajib menjalankan `migrate dev` dan `db seed` secara lokal.
