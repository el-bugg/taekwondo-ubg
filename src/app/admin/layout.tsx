import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import AdminSidebar from "@/components/AdminSidebar"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user || session.user.invalid || session.user.role !== 'ADMIN') {
    redirect('/login')
  }
  if (session.user.mustChangePassword) {
    redirect('/ganti-password')
  }

  return (
    <div className="min-h-screen bg-[var(--tkd-bg)] lg:flex">
      <AdminSidebar userName={session.user.name} />
      <main className="min-w-0 flex-1">
        <div className="p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
