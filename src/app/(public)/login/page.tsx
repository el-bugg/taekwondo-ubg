import LoginForm from '@/components/LoginForm'
import type { Metadata } from 'next'
import { getLang } from '@/lib/lang-server'

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang()
  return {
    title: lang === 'en' ? 'Admin Login' : 'Masuk Admin',
    robots: { index: false, follow: false },
  }
}

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ changed?: string; expired?: string }>
}) {
  const params = await searchParams
  const lang = await getLang()
  return <LoginForm changed={params.changed === '1'} expired={params.expired === '1'} lang={lang} />
}
