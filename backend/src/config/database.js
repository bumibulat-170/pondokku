import { PrismaClient } from '@prisma/client'

// PrismaClient Singleton Pattern
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
})

export default prisma
