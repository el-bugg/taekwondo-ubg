import LoginForm from '@/components/LoginForm'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Masuk Admin',
  robots: { index: false, follow: false },
}

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ changed?: string; expired?: string }>
}) {
  const params = await searchParams
  return <LoginForm changed={params.changed === '1'} expired={params.expired === '1'} />
}
