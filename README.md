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
| `/galeri` | Publik | Galeri album foto & video, unduhan untuk umum |
| `/galeri/[id]` | Publik | Detail album: putar/unduh foto & video |
| `/kontak` | Publik | Form kontak |
| `/daftar` | Publik | Formulir pendaftaran anggota |
| `/login` | Publik | Login |
| `/templates/*` | Login (anggota/pengurus) | Template surat & berita acara untuk dicetak/diunduh (tidak untuk umum) |
| `/admin/*` | Admin saja | Manajemen konten, anggota, iuran, log, dan panduan pengurus |
| `/admin/konten/surat` | Admin | Akses template surat & berita acara |
| `/pelatih/*` | Pelatih | Sesi latihan, ujian sabuk, materi |
| `/anggota/*` | Anggota | Absensi, iuran, materi, profil |
| `/anggota/surat` | Anggota | Template surat & berita acara |

---

Data akun contoh dan kata sandinya hanya untuk database pengembangan lokal. Jangan jalankan seed contoh pada produksi.

## Logo

Logo resmi tersedia di `public/logo.jpg` (atau ubah URL logo pada Pengaturan Situs). Logo ini otomatis muncul di Navbar, Footer, halaman Login, dan panel anggota/admin.

---

## Build Production

```bash
npm run build
npm run start
```

---

## Deploy gratis permanen: Turso + Render

Arsitektur produksi memakai dua layanan gratis permanen:

- **Turso** (libSQL, gratis) sebagai database. File unggahan disimpan sebagai BLOB di database, jadi tidak butuh disk persisten.
- **Render Web Service** plan Free (region Singapura) sebagai server Next.js. Instance gratis tidur setelah idle ±15 menit dan bangun otomatis saat diakses (cold start beberapa detik). Data tidak hilang karena tersimpan di Turso, bukan di filesystem Render.

### 1. Siapkan database Turso

```bash
# sekali saja
turso auth login
turso db create taekwondo-ubg
turso db show taekwondo-ubg --url        # -> libsql://...
turso db tokens create taekwondo-ubg     # -> token
```

Struktur tabel dibuat otomatis saat server pertama kali start (`npm run start:production` menjalankan `scripts/db-init.mjs` yang idempoten dari `prisma/schema.sql`).

### 2. Deploy ke Render

1. Push repositori ke GitHub (`el-bugg/taekwondo-ubg`).
2. Buka **Render Dashboard → New → Blueprint**, pilih repo ini. Blueprint `render.yaml` sudah menyiapkan web service Free di region Singapura.
3. Isi environment variable saat wizard deploy:
   - `DATABASE_URL` = URL `libsql://...` dari Turso
   - `DATABASE_AUTH_TOKEN` = token Turso
   - `INITIAL_ADMIN_EMAIL` = email admin (akun ini dibuat sekali saat deploy pertama)
   - `INITIAL_ADMIN_PASSWORD` = password awal (minimal 12 karakter). Admin wajib mengganti password saat login pertama.
4. `NEXTAUTH_SECRET` dibuat otomatis oleh Render. Jangan pernah menaruh rahasia di Git.
5. Setelah status **Live**, buka `/login`, masuk dengan akun admin, ganti password, lalu periksa Pengaturan Situs, pengurus, jadwal, dan dokumen.

`npm run start:production` = inisialisasi tabel → buat admin pertama (sekali) → `next start`.

## Catatan Database

- Lokal: SQLite `prisma/dev.db` (`DATABASE_URL="file:./dev.db"`). Jalankan `npx prisma migrate dev` dan `npx prisma db seed` hanya untuk data contoh lokal.
- Produksi: `DATABASE_URL` + `DATABASE_AUTH_TOKEN` mengarah ke Turso; file database lokal diabaikan Git.
- Backup: `turso db shell taekwondo-ubg ".dump" > backup.sql` atau gunakan fitur backup dashboard Turso.
