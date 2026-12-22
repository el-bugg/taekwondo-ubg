import ForgotPasswordForm from '@/components/ForgotPasswordForm'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Lupa Password Admin',
  robots: { index: false, follow: false },
}

export default function LupaPasswordPage() {
  return <ForgotPasswordForm />
}
