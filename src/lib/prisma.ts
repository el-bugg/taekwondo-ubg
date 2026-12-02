import path from 'node:path'
import { PrismaClient } from '@prisma/client'
import { PrismaLibSQL } from '@prisma/adapter-libsql'

// Prisma CLI membaca path "file:./dev.db" relatif terhadap folder prisma/.
// Adapter libSQL membaca path relatif terhadap cwd, jadi disamakan di sini.
function resolveDatabaseUrl(): string {
  const raw = process.env.DATABASE_URL || 'file:./dev.db'
  if (!raw.startsWith('file:')) return raw
  if (raw === 'file:./dev.db') {
    return 'file:' + path.join(process.cwd(), 'prisma', 'dev.db').split(path.sep).join('/')
  }
  return raw
}

const prismaClientSingleton = () => {
  const adapter = new PrismaLibSQL({
    url: resolveDatabaseUrl(),
    authToken: process.env.DATABASE_AUTH_TOKEN,
  })
  return new PrismaClient({ adapter })
}

declare global {
  var prismaGlobal: undefined | ReturnType<typeof prismaClientSingleton>
}

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton()

export default prisma

if (process.env.NODE_ENV !== 'production') globalThis.prismaGlobal = prisma
