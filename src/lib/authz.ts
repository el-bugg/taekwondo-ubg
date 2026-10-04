import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export async function requireRole(...roles: string[]) {
  const session = await auth();
  
  if (!session || !session.user) {
    redirect("/login");
  }

  const userRole = session.user.role;
  
  if (roles.length > 0 && !roles.includes(userRole as string)) {
    throw new Error("Unauthorized: Anda tidak memiliki akses ke halaman atau aksi ini.");
  }

  return session.user;
}
