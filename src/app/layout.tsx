import type { Metadata } from "next";
import { Toaster } from 'sonner';
import "./globals.css";

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: "Taekwondo UBG",
  description: "Website resmi Taekwondo Universitas Bumigora",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased min-h-screen flex flex-col bg-gray-50">
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
