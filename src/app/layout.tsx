import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from 'next/font/google';
import { Toaster } from 'sonner';
import "./globals.css";

export const dynamic = 'force-dynamic'

const bodyFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const displayFont = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Taekwondo UBG",
    template: "%s · Taekwondo UBG",
  },
  description: "Website resmi UKM Taekwondo Universitas Bumigora: jadwal latihan, agenda, prestasi, berita, dan pendaftaran anggota.",
  applicationName: "Taekwondo UBG",
  icons: {
    icon: "/logo.jpg",
    apple: "/logo.jpg",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Taekwondo UBG",
    title: "Taekwondo UBG",
    description: "Website resmi UKM Taekwondo Universitas Bumigora: jadwal latihan, agenda, prestasi, berita, dan pendaftaran anggota.",
    images: ["/logo.jpg"],
  },
  twitter: {
    card: "summary",
    title: "Taekwondo UBG",
    description: "Website resmi UKM Taekwondo Universitas Bumigora.",
    images: ["/logo.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${bodyFont.variable} ${displayFont.variable} antialiased min-h-screen flex flex-col bg-[var(--tkd-bg)] text-[var(--tkd-ink)]`}>
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
