# Website UKM Taekwondo UBG

Website resmi UKM Taekwondo UBG. Dibangun dengan Next.js, Tailwind CSS, dan Prisma.

## Persyaratan
- Node.js >= 18
- npm

## Cara Menjalankan (Development)

1. Clone atau masuk ke direktori proyek:
   ```bash
   cd web-ukm-taekwondo-ubg
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Buat file `.env` di root folder (bisa copy dari `.env.example` jika ada), dan isi DATABASE_URL:
   ```env
   DATABASE_URL="file:./dev.db"
   ```

4. Jalankan migrasi database (SQLite untuk development):
   ```bash
   npx prisma db push
   ```
   *(Atau `npx prisma migrate dev` jika Anda ingin menyimpan history migrasi)*

5. Seed data contoh:
   ```bash
   npx tsx prisma/seed.ts
   ```

6. Jalankan development server:
   ```bash
   npm run dev
   ```

7. Buka browser dan arahkan ke [http://localhost:3000](http://localhost:3000)

## Fitur yang Tersedia (Fase 1)
- Layout utama (Navbar, Footer).
- Halaman publik statis & dinamis (Beranda, Tentang, Jadwal, Agenda, Prestasi, Berita, Galeri, Kontak).
- Formulir pendaftaran anggota dengan simpan data ke database SQLite (via Server Actions).
- Database Schema lengkap dengan Prisma (belum terhubung ke admin).
- Seed data awal (Pengurus, Berita, Prestasi, Agenda, Jadwal, dll).

## Asumsi
- Password pada seed di-hash menggunakan `bcrypt`.
- Autentikasi (Fase 2) belum sepenuhnya dihubungkan, form login masih dummy.
- Untuk kepraktisan saat mendaftar, semua pendaftar masuk dengan status `PENDING`.
