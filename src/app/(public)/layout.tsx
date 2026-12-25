import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { auth } from "@/lib/auth";
import { getSiteSettings } from "@/lib/site-settings";
import { getLang } from "@/lib/lang-server";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, settings, lang] = await Promise.all([auth(), getSiteSettings(), getLang()]);
  const isAdmin = !!session?.user && !session.user.invalid;

  return (
    <>
      <Navbar settings={settings} isAdmin={isAdmin} lang={lang} />
      <main className="flex-grow">{children}</main>
      <Footer settings={settings} lang={lang} />
    </>
  );
}
