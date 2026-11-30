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
  return (
    <>
      <Navbar session={session} settings={settings} />
      <main className="flex-grow">{children}</main>
      <Footer settings={settings} />
    </>
  );
}
