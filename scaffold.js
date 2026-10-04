const fs = require('fs');
const path = require('path');

function createPage(routePath, title, role) {
  const fullPath = path.join('src/app', routePath);
  fs.mkdirSync(fullPath, { recursive: true });
  const content = `import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default async function Page() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">${title}</h1>
        <p className="text-gray-500 mt-1">Halaman ${title.toLowerCase()} untuk ${role}.</p>
      </div>
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <p className="text-gray-500">Fitur ini sedang dalam pengembangan.</p>
      </div>
    </div>
  )
}
`;
  fs.writeFileSync(path.join(fullPath, 'page.tsx'), content);
}

// Pelatih
createPage('pelatih', 'Dashboard Pelatih', 'pelatih');
createPage('pelatih/sesi', 'Sesi Latihan & Absensi QR', 'pelatih');
createPage('pelatih/ujian', 'Ujian Sabuk', 'pelatih');
createPage('pelatih/materi', 'Kelola Materi', 'pelatih');

// Layout Pelatih
const pelatihLayout = `import Link from 'next/link'

export default function PelatihLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-white shadow-md">
        <div className="p-4 bg-red-700 text-white">
          <h2 className="text-xl font-bold">Taekwondo UBG</h2>
          <p className="text-sm opacity-80">Area Pelatih</p>
        </div>
        <nav className="p-4 space-y-2">
          <Link href="/pelatih" className="block px-4 py-2 text-gray-700 hover:bg-red-50 hover:text-red-700 rounded-md">Dashboard</Link>
          <Link href="/pelatih/sesi" className="block px-4 py-2 text-gray-700 hover:bg-red-50 hover:text-red-700 rounded-md">Sesi & Absensi</Link>
          <Link href="/pelatih/ujian" className="block px-4 py-2 text-gray-700 hover:bg-red-50 hover:text-red-700 rounded-md">Ujian Sabuk</Link>
          <Link href="/pelatih/materi" className="block px-4 py-2 text-gray-700 hover:bg-red-50 hover:text-red-700 rounded-md">Materi Latihan</Link>
        </nav>
      </aside>
      <main className="flex-1 p-4 md:p-8">
        {children}
      </main>
    </div>
  )
}
`;
fs.writeFileSync('src/app/pelatih/layout.tsx', pelatihLayout);

// Anggota
createPage('anggota/absensi', 'Riwayat Absensi', 'anggota');
createPage('anggota/sabuk', 'Riwayat Sabuk & Kejuaraan', 'anggota');
createPage('anggota/iuran', 'Iuran Kas', 'anggota');
createPage('anggota/pengumuman', 'Pengumuman Internal', 'anggota');
createPage('anggota/materi', 'Materi Latihan', 'anggota');
createPage('anggota/dokumen', 'Unduhan Dokumen', 'anggota');

// Admin
createPage('admin/pengaturan', 'Pengaturan Situs', 'admin');
createPage('admin/log', 'Log Aktivitas', 'admin');

console.log('Pages created successfully.');
