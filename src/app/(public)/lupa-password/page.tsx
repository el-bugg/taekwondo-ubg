import ForgotPasswordForm from '@/components/ForgotPasswordForm'
import type { Metadata } from 'next'
import { getLang } from '@/lib/lang-server'

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang()
  return {
    title: lang === 'en' ? 'Admin Password Reset' : 'Lupa Password Admin',
    robots: { index: false, follow: false },
  }
}

export default async function LupaPasswordPage() {
  const lang = await getLang()
  return <ForgotPasswordForm lang={lang} />
}
