import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

let prisma: PrismaClient

if (process.env.NODE_ENV === 'production') {
  const adapter = new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL || 'file:./dev.db'
  })
  prisma = new PrismaClient({ adapter })
} else {
  const globalRegister = globalThis as unknown as { prisma?: PrismaClient }
  if (!globalRegister.prisma) {
    const adapter = new PrismaBetterSqlite3({
      url: process.env.DATABASE_URL || 'file:./dev.db'
    })
    globalRegister.prisma = new PrismaClient({ adapter })
  }
  prisma = globalRegister.prisma
}

export { prisma }
