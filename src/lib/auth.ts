import NextAuth, { NextAuthConfig } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import prisma from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { checkLoginRateLimit, clearLoginFailures, recordLoginFailure } from '@/lib/rate-limit'
import { getClientIp } from '@/lib/request-ip'
import { consumeBackupCode, verifyTotp } from '@/lib/totp'
import { pruneOldLogsIfDue } from '@/lib/cleanup'

const DUMMY_HASH = '$2b$12$KBZatCb2Cay111ZhEGwC5ewbZIQEZRu/yP48cIlo.saUSpQSCKYtO'

function describeDevice(userAgent: string) {
  if (!userAgent) return 'Perangkat tidak diketahui'
  const browser = /Edg\//.test(userAgent)
    ? 'Edge'
    : /OPR\//.test(userAgent)
      ? 'Opera'
      : /CriOS\//.test(userAgent)
        ? 'Chrome'
        : /Chrome\//.test(userAgent)
          ? 'Chrome'
          : /Firefox\//.test(userAgent)
            ? 'Firefox'
            : /Safari\//.test(userAgent)
              ? 'Safari'
              : 'Browser lain'
  const os = /Android/.test(userAgent)
    ? 'Android'
    : /iPhone|iPad|iPod/.test(userAgent)
      ? 'iOS'
      : /Windows/.test(userAgent)
        ? 'Windows'
        : /Mac OS X|Macintosh/.test(userAgent)
          ? 'macOS'
          : /Linux/.test(userAgent)
            ? 'Linux'
            : 'OS lain'
  const device = /iPad|Tablet/.test(userAgent)
    ? 'Tablet'
    : /Mobile|Android|iPhone|iPod/.test(userAgent)
      ? 'HP'
      : 'Komputer'
  return `${browser} · ${os} · ${device}`
}

export const authConfig = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        totp: { label: 'Kode OTP', type: 'text' },
      },
      async authorize(credentials, request) {
        const email = String(credentials?.email ?? '').trim().toLowerCase()
        const password = String(credentials?.password ?? '')
        if (!email || !password) return null

        const ip = getClientIp(request?.headers)
        const userAgent = request?.headers?.get('user-agent') ?? ''
        const device = describeDevice(userAgent)
        const emailForLog = email.slice(0, 120) || '(kosong)'

        const logLogin = (userId: string | null, aksi: 'LOGIN' | 'LOGIN_GAGAL', detail: string) =>
          prisma.activityLog
            .create({ data: { userId, aksi, detail } })
            .catch(() => null)

        if (!(await checkLoginRateLimit(email, ip)).allowed) {
          return null
        }

        const user = await prisma.user.findUnique({ where: { email } })

        if (!user || !user.isActive) {
          await bcrypt.compare(password, DUMMY_HASH)
          await recordLoginFailure(email, ip)
          await logLogin(
            null,
            'LOGIN_GAGAL',
            `${emailForLog} · ${user ? 'Akun nonaktif' : 'Email tidak terdaftar'} · IP ${ip} · ${device}`,
          )
          return null
        }

        const isValid = await bcrypt.compare(password, user.passwordHash)
        if (!isValid) {
          await recordLoginFailure(email, ip)
          await logLogin(user.id, 'LOGIN_GAGAL', `${emailForLog} · Password salah · IP ${ip} · ${device}`)
          return null
        }

        let usedBackupCode = false
        if (user.totpEnabled) {
          const code = String(credentials?.totp ?? '').trim()
          let ok = false
          if (/^\d{6}$/.test(code) && user.totpSecret) {
            const match = verifyTotp(user.totpSecret, code, {
              minStep: user.totpLastUsedStep ?? undefined,
            })
            if (match) {
              await prisma.user.update({
                where: { id: user.id },
                data: { totpLastUsedStep: match.step },
              })
              ok = true
            }
          } else if (code) {
            const backup = consumeBackupCode(user.totpBackupCodes, code)
            if (backup) {
              await prisma.user.update({
                where: { id: user.id },
                data: { totpBackupCodes: JSON.stringify(backup.remaining) },
              })
              ok = true
              usedBackupCode = true
            }
          }
          if (!ok) {
            await recordLoginFailure(email, ip)
            const reason = !code ? 'Kode OTP kosong' : /^\d{6}$/.test(code) ? 'Kode OTP salah' : 'Kode cadangan salah'
            await logLogin(user.id, 'LOGIN_GAGAL', `${emailForLog} · ${reason} · IP ${ip} · ${device}`)
            return null
          }
        }

        await clearLoginFailures(email)

        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        })

        const method = usedBackupCode ? ' · kode cadangan OTP dipakai' : user.totpEnabled ? ' · OTP' : ''
        await logLogin(user.id, 'LOGIN', `${emailForLog} · IP ${ip} · ${device}${method}`)
        void pruneOldLogsIfDue()

        return {
          id: user.id,
          name: user.nama,
          email: user.email,
          role: user.role,
          mustChangePassword: user.mustChangePassword,
          sessionVersion: user.sessionVersion,
        }
      },
    }),
  ],
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.mustChangePassword = user.mustChangePassword
        token.sessionVersion = user.sessionVersion
        token.invalid = false
        return token
      }

      if (!token.id) return token

      const dbUser = await prisma.user.findUnique({
        where: { id: token.id },
        select: {
          role: true,
          isActive: true,
          mustChangePassword: true,
          sessionVersion: true,
        },
      })

      if (
        !dbUser ||
        !dbUser.isActive ||
        dbUser.sessionVersion !== token.sessionVersion
      ) {
        token.invalid = true
        return token
      }

      token.role = dbUser.role
      token.mustChangePassword = dbUser.mustChangePassword
      token.invalid = false
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id
        session.user.role = token.role
        session.user.mustChangePassword = token.mustChangePassword
        session.user.sessionVersion = token.sessionVersion
        session.user.invalid = token.invalid === true
      }
      return session
    },
  },
  session: {
    strategy: 'jwt',
    maxAge: 8 * 60 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
} satisfies NextAuthConfig

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig)
