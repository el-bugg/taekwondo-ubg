import prisma from '@/lib/prisma'
import LoginForm from '@/components/LoginForm'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Login - Taekwondo UBG',
}

export default async function Login() {
  const adminContact = await prisma.siteSetting.findUnique({
    where: { key: 'contact_wa' }
  })

  let adminWa = adminContact?.value || '6280000000000'
  if (adminWa.startsWith('0')) {
    adminWa = '62' + adminWa.slice(1)
  }

  return <LoginForm adminWa={adminWa} />
}
