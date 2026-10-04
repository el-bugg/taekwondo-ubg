'use server'

import { signIn, signOut } from "@/lib/auth"
import { AuthError } from "next-auth"

export async function loginAction(formData: FormData) {
  const identifier = formData.get("identifier") as string
  const password = formData.get("password") as string

  try {
    await signIn("credentials", {
      identifier,
      password,
      redirect: false,
    })
    return { success: true }
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Email/NIM atau password salah." }
        default:
          return { error: "Terjadi kesalahan saat login." }
      }
    }
    throw error
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: '/login' })
}
