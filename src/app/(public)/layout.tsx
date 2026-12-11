import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { auth } from "@/lib/auth";
import { getSiteSettings } from "@/lib/site-settings";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, settings] = await Promise.all([auth(), getSiteSettings()]);
  const isAdmin = !!session?.user && !session.user.invalid;

  return (
    <>
      <Navbar settings={settings} isAdmin={isAdmin} />
      <main className="flex-grow">{children}</main>
      <Footer settings={settings} />
    </>
  );
}
