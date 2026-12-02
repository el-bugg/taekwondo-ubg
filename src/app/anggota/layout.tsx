import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import MemberSidebar from "@/components/MemberSidebar"

export default async function AnggotaLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ANGGOTA') {
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-[var(--tkd-bg)] md:flex">
      <MemberSidebar userName={session.user.name} />
      <main className="min-w-0 flex-1">
        <div className="p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
