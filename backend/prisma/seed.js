import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Menyiapkan akun Admin IT Utama di database Neon...')

  const passwordHash = await bcrypt.hash('admin123', 10)

  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {
      nama: 'Abdullah Syauqillah, S.Kom.',
      email: 'abdullah.syauqillah@qomaruddin.ponpes.id',
      role: 'SUPERADMIN_IT',
      role_label: 'Superadmin IT (Admin Utama)',
      avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Abdullah',
      permissions: ['*'],
      status: 'AKTIF',
    },
    create: {
      username: 'admin',
      password: passwordHash,
      nama: 'Abdullah Syauqillah, S.Kom.',
      email: 'abdullah.syauqillah@qomaruddin.ponpes.id',
      role: 'SUPERADMIN_IT',
      role_label: 'Superadmin IT (Admin Utama)',
      avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Abdullah',
      permissions: ['*'],
      no_wa: '081234567890',
      status: 'AKTIF',
    },
  })

  console.log('✅ Akun Admin IT Utama siap tanpa data dummy!')
}

main()
  .catch((e) => {
    console.error('❌ Error saat seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
