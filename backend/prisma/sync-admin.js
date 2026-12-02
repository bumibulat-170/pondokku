import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const updated = await prisma.user.update({
    where: { username: 'admin' },
    data: {
      nama: 'Abdullah Syauqillah, S.Kom.',
      email: 'abdullah.syauqillah@qomaruddin.ponpes.id',
      role: 'SUPERADMIN_IT',
      role_label: 'Superadmin IT (Admin Utama)',
      avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Abdullah',
      permissions: ['*'],
      status: 'AKTIF',
    },
    select: {
      id: true,
      username: true,
      nama: true,
      email: true,
      role: true,
      role_label: true,
      status: true,
    },
  })

  console.log('✅ Akun Admin Utama di Neon berhasil diperbarui:', updated)
}

main()
  .catch((e) => {
    console.error('❌ Gagal memperbarui akun admin:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
