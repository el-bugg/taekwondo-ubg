import type { Metadata } from "next";
import { Barlow_Condensed, IBM_Plex_Sans } from 'next/font/google';
import { Toaster } from 'sonner';
import { getLang } from '@/lib/lang-server';
import "./globals.css";

export const dynamic = 'force-dynamic'

const bodyFont = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

const displayFont = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  "http://localhost:3000";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const en = lang === 'en';
  const description = en
    ? "Official website of UKM Taekwondo Universitas Bumigora: training schedules, achievements, news, and member registration."
    : "Website resmi UKM Taekwondo Universitas Bumigora: jadwal latihan, prestasi, berita, dan pendaftaran anggota.";
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: "Taekwondo UBG",
      template: "%s · Taekwondo UBG",
    },
    description,
    applicationName: "Taekwondo UBG",
    icons: {
      icon: "/logo.jpg",
      apple: "/logo.jpg",
    },
    openGraph: {
      type: "website",
      locale: en ? "en_US" : "id_ID",
      siteName: "Taekwondo UBG",
      title: "Taekwondo UBG",
      description,
      images: [
        {
          url: "/og-image.jpg",
          type: "image/jpeg",
          width: 1200,
          height: 630,
          alt: "Taekwondo UBG — UKM Taekwondo Universitas Bumigora",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Taekwondo UBG",
      description: en
        ? "Official website of UKM Taekwondo Universitas Bumigora."
        : "Website resmi UKM Taekwondo Universitas Bumigora.",
      images: ["/og-image.jpg"],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = await getLang();
  return (
    <html lang={lang}>
      <body className={`${bodyFont.variable} ${displayFont.variable} antialiased min-h-screen flex flex-col bg-[var(--tkd-bg)] text-[var(--tkd-ink)]`}>
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
