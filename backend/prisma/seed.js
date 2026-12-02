import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Memulai proses seeding database Modul Buku Induk...')

  // 1. Bersihkan data lama (opsional saat re-seed)
  await prisma.santriRiwayatStatus.deleteMany()
  await prisma.santriMutasi.deleteMany()
  await prisma.santriPrestasi.deleteMany()
  await prisma.santriOrangTua.deleteMany()
  await prisma.santri.deleteMany()
  await prisma.kamarAsrama.deleteMany()
  await prisma.guru.deleteMany()
  await prisma.tahunAjaran.deleteMany()
  await prisma.user.deleteMany()

  // 2. Seeding Users
  console.log('👤 Seeding Users & Petugas...')
  const passwordHash = await bcrypt.hash('admin123', 10)

  const superAdmin = await prisma.user.create({
    data: {
      username: 'admin',
      password: passwordHash,
      nama: 'Abdullah Syauqillah, S.Kom.',
      email: 'abdullah.syauqillah@qomaruddin.ponpes.id',
      role: 'SUPERADMIN_IT',
      role_label: 'Superadmin IT (Admin Utama)',
      avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Abdullah',
      no_wa: '081234567890',
      status: 'AKTIF',
    },
  })

  const operatorInduk = await prisma.user.create({
    data: {
      username: 'operator_induk',
      password: passwordHash,
      nama: 'Ust. Muhammad Wildan, S.Kom',
      email: 'bukuinduk@qomaruddin.ponpes.id',
      role: 'OPERATOR_BUKU_INDUK',
      role_label: 'Petugas Buku Induk',
      no_wa: '081234567891',
      status: 'AKTIF',
    },
  })

  // 3. Seeding Tahun Ajaran
  console.log('📅 Seeding Tahun Ajaran...')
  const taAktif = await prisma.tahunAjaran.create({
    data: {
      tahun: '2026/2027',
      semester: 'Ganjil',
      status: 'AKTIF',
      is_psb_active: true,
      tanggal_mulai: new Date('2026-07-15'),
      tanggal_selesai: new Date('2026-12-20'),
      catatan: 'Tahun Ajaran Aktif KBM Pondok & Madrasah Diniyah',
    },
  })

  await prisma.tahunAjaran.create({
    data: {
      tahun: '2025/2026',
      semester: 'Genap',
      status: 'NONAKTIF',
      is_psb_active: false,
      tanggal_mulai: new Date('2026-01-05'),
      tanggal_selesai: new Date('2026-06-25'),
      catatan: 'Arsip Semester Genap 2025/2026',
    },
  })

  // 4. Seeding Dewan Guru & Asatidz
  console.log('👳 Seeding Dewan Guru (Asatidz)...')
  const guruList = [
    { nip: 'PPQ-MDN-001', nama: "K.H. Muh. Ala'uddin", jenis_kelamin: 'L', spesialisasi_kitab: 'Tafsir Jalalain', status_kepegawaian: 'TETAP' },
    { nip: 'PPQ-MDN-002', nama: 'K.H. Ali Musthofa', jenis_kelamin: 'L', spesialisasi_kitab: 'Fathul Qorib', status_kepegawaian: 'TETAP' },
    { nip: 'PPQ-MDN-003', nama: 'K.H. Asnafi Arif', jenis_kelamin: 'L', spesialisasi_kitab: 'Ushul Fiqih', status_kepegawaian: 'TETAP' },
    { nip: 'PPQ-MDN-004', nama: 'K.H. Abdul Qodir', jenis_kelamin: 'L', spesialisasi_kitab: 'Aqidatul Awam', status_kepegawaian: 'TETAP' },
    { nip: 'PPQ-MDN-005', nama: 'Ust. Abd. Wajid', jenis_kelamin: 'L', spesialisasi_kitab: 'Jurumiyah & Akhlaq', status_kepegawaian: 'TETAP' },
    { nip: 'PPQ-MDN-009', nama: "Ust. H. Ainun Ni'am", jenis_kelamin: 'L', telepon: '0856-5561-1679', spesialisasi_kitab: 'Imrithi & Alfiyah', status_kepegawaian: 'TETAP' },
    { nip: 'PPQ-MDN-028', nama: "Ust. M. Syaikhu Mu'min", jenis_kelamin: 'L', telepon: '0815-5336-6121', spesialisasi_kitab: 'Tajwid & Nahwu', status_kepegawaian: 'TETAP' },
    { nip: 'PPQ-MDN-030', nama: 'Ust. H. Ahmad Mahdi', jenis_kelamin: 'L', telepon: '0856-0744-5361', spesialisasi_kitab: 'Fiqih & Tarikh', status_kepegawaian: 'TETAP' },
    { nip: 'PPQ-MDN-050', nama: 'Usth. Hj. Siti Fatimah', jenis_kelamin: 'P', telepon: '0812-4980-1122', spesialisasi_kitab: 'Akhlaq Lil Banat', status_kepegawaian: 'TETAP' },
    { nip: 'PPQ-MDN-051', nama: 'Usth. Nur Halimah, S.Pd', jenis_kelamin: 'P', telepon: '0857-3312-9900', spesialisasi_kitab: 'Tafsir Ayat Ahkam', status_kepegawaian: 'TETAP' },
  ]

  const createdGurus = []
  for (const g of guruList) {
    const created = await prisma.guru.create({ data: g })
    createdGurus.push(created)
  }

  // 5. Seeding Kamar Asrama
  console.log('🏢 Seeding Kamar Asrama...')
  const kamarList = [
    { nama_kamar: 'Kamar Abu Bakar 01', komplek_gedung: 'Komplek Al-Fattah', kapasitas: 25, terisi: 12, gender: 'PA', musyrif_id: createdGurus[4]?.id },
    { nama_kamar: 'Kamar Umar 02', komplek_gedung: 'Komplek Al-Fattah', kapasitas: 25, terisi: 15, gender: 'PA', musyrif_id: createdGurus[5]?.id },
    { nama_kamar: 'Kamar Utsman 03', komplek_gedung: 'Komplek Al-Fattah', kapasitas: 20, terisi: 10, gender: 'PA', musyrif_id: createdGurus[6]?.id },
    { nama_kamar: 'Kamar Ali 04', komplek_gedung: 'Komplek Al-Fattah', kapasitas: 20, terisi: 8, gender: 'PA', musyrif_id: createdGurus[7]?.id },
    { nama_kamar: 'Kamar Ibnu Rusyd 01', komplek_gedung: 'Komplek Al-Ghazali', kapasitas: 30, terisi: 20, gender: 'PA', musyrif_id: createdGurus[1]?.id },
    { nama_kamar: 'Kamar Khadijah A.01', komplek_gedung: 'Komplek Khadijah', kapasitas: 25, terisi: 18, gender: 'PI', musyrif_id: createdGurus[8]?.id },
    { nama_kamar: 'Kamar Aisyah B.02', komplek_gedung: 'Komplek Khadijah', kapasitas: 25, terisi: 14, gender: 'PI', musyrif_id: createdGurus[9]?.id },
  ]

  const createdKamars = []
  for (const k of kamarList) {
    const created = await prisma.kamarAsrama.create({ data: k })
    createdKamars.push(created)
  }

  // 6. Seeding Santri Pokok & Orang Tua
  console.log('📖 Seeding Data Pokok Santri & Orang Tua...')
  const santriData = [
    {
      nis: '2026001',
      nik: '3525101506080001',
      nama_lengkap: 'MUHAMMAD RIFQI AL-FATIH',
      nama_panggilan: 'Rifqi',
      jenis_kelamin: 'L',
      tempat_lahir: 'Gresik',
      tanggal_lahir: new Date('2010-06-15'),
      alamat: 'Jl. Raya Sampurnan No. 45 RT 02 RW 01',
      desa: 'Sampurnan',
      kecamatan: 'Bungah',
      kabupaten_kota: 'Gresik',
      provinsi: 'Jawa Timur',
      kode_pos: '61152',
      nomor_telepon: '081234567001',
      status_santri: 'AKTIF',
      status_mondok: 'MUKIM',
      kategori_santri: 'VIP', // VIP
      kts_code: 'KTS-PPQ-2026001',
      tahun_masuk_id: taAktif.id,
      kamar_id: createdKamars[0]?.id,
      kelas_madin_nama: 'Sifir Tsani A PA',
      kelompok_belajar_nama: 'Kelompok Ngaji Subuh Ustadz Wajid',
      sekolah_formal: 'SMA Assa\'adah',
      kelas_formal: 'X IPA 1',
      orang_tua: {
        nama_ayah: 'H. Abdul Rasyid',
        nik_ayah: '3525100101700001',
        pekerjaan_ayah: 'Wiraswasta',
        penghasilan_ayah: 'Rp. 10.000.000+',
        telepon_ayah: '081234567001',
        nama_ibu: 'Hj. Siti Aminah',
        telepon_ibu: '081234567002',
        nama_wali: 'H. Abdul Rasyid',
        telepon_wali: '081234567001',
        hubungan_wali: 'Ayah Kandung',
      },
    },
    {
      nis: '2026002',
      nik: '3525102008090002',
      nama_lengkap: 'AHMAD ZAINUDDIN ZUHRI',
      nama_panggilan: 'Zain',
      jenis_kelamin: 'L',
      tempat_lahir: 'Lamongan',
      tanggal_lahir: new Date('2011-08-20'),
      alamat: 'Desa Karanggeneng RT 03 RW 02',
      desa: 'Karanggeneng',
      kecamatan: 'Karanggeneng',
      kabupaten_kota: 'Lamongan',
      provinsi: 'Jawa Timur',
      kode_pos: '62254',
      nomor_telepon: '081234567003',
      status_santri: 'AKTIF',
      status_mondok: 'MUKIM',
      kategori_santri: 'REGULER', // REGULER
      kts_code: 'KTS-PPQ-2026002',
      tahun_masuk_id: taAktif.id,
      kamar_id: createdKamars[1]?.id,
      kelas_madin_nama: 'Sifir Awal C PA',
      kelompok_belajar_nama: 'Kelompok Ngaji Sore Ustadz Ni\'am',
      sekolah_formal: 'MTs Assa\'adah II',
      kelas_formal: 'VII B',
      orang_tua: {
        nama_ayah: 'Drs. Subhan',
        pekerjaan_ayah: 'PNS / Guru',
        penghasilan_ayah: 'Rp. 4.000.000 - Rp. 6.000.000',
        telepon_ayah: '081234567003',
        nama_ibu: 'Zulaikha',
        nama_wali: 'Drs. Subhan',
        telepon_wali: '081234567003',
        hubungan_wali: 'Ayah Kandung',
      },
    },
    {
      nis: '2026003',
      nik: '3525104404150001',
      nama_lengkap: 'AFANIN HURIYAH HUWAIDA',
      nama_panggilan: 'Huriya',
      jenis_kelamin: 'P',
      tempat_lahir: 'Gresik',
      tanggal_lahir: new Date('2012-04-24'),
      alamat: 'Perum GSR blok D2/16 RT 02 RW 24',
      desa: 'Suci',
      kecamatan: 'Manyar',
      kabupaten_kota: 'Gresik',
      provinsi: 'Jawa Timur',
      kode_pos: '61151',
      nomor_telepon: '081217629545',
      status_santri: 'AKTIF',
      status_mondok: 'MUKIM',
      kategori_santri: 'BIASA', // BIASA
      kts_code: 'KTS-PPQ-2026003',
      tahun_masuk_id: taAktif.id,
      kamar_id: createdKamars[5]?.id,
      kelas_madin_nama: 'Sifir Awal B PI',
      kelompok_belajar_nama: 'Kelompok Tahsin Ustadzah Fatimah',
      sekolah_formal: 'MTs Assa\'adah I',
      kelas_formal: 'VII PI',
      orang_tua: {
        nama_ayah: 'MASHURI',
        pekerjaan_ayah: 'Karyawan Swasta',
        penghasilan_ayah: 'Rp. 2.000.000 - Rp. 3.500.000',
        telepon_ayah: '081217629545',
        nama_ibu: 'NUR QOMARIAH',
        nama_wali: 'MASHURI',
        telepon_wali: '081217629545',
        hubungan_wali: 'Ayah Kandung',
      },
    },
    {
      nis: '2026004',
      nik: '3525101010110004',
      nama_lengkap: 'FATHURRAHMAN AL-BUKHARI',
      nama_panggilan: 'Fathur',
      jenis_kelamin: 'L',
      tempat_lahir: 'Surabaya',
      tanggal_lahir: new Date('2011-10-10'),
      alamat: 'Rungkut Asri Timur No. 12',
      desa: 'Rungkut Kidul',
      kecamatan: 'Rungkut',
      kabupaten_kota: 'Surabaya',
      provinsi: 'Jawa Timur',
      kode_pos: '60293',
      nomor_telepon: '081234567005',
      status_santri: 'AKTIF',
      status_mondok: 'MUKIM',
      kategori_santri: 'REGULER',
      kts_code: 'KTS-PPQ-2026004',
      tahun_masuk_id: taAktif.id,
      kamar_id: createdKamars[2]?.id,
      kelas_madin_nama: 'Sifir Tsalis A PA',
      kelompok_belajar_nama: 'Kelompok Ngaji Subuh Ustadz Mahdi',
      sekolah_formal: 'SMP Assa\'adah',
      kelas_formal: 'VIII A',
      orang_tua: {
        nama_ayah: 'Ir. H. Syamsudin',
        pekerjaan_ayah: 'Konsultan',
        penghasilan_ayah: 'Rp. 8.000.000+',
        telepon_ayah: '081234567005',
        nama_ibu: 'Nurul Hidayati',
        nama_wali: 'Ir. H. Syamsudin',
        telepon_wali: '081234567005',
        hubungan_wali: 'Ayah Kandung',
      },
    },
  ]

  for (const s of santriData) {
    const { orang_tua, ...santriField } = s
    const createdSantri = await prisma.santri.create({
      data: santriField,
    })

    if (orang_tua) {
      await prisma.santriOrangTua.create({
        data: {
          santri_id: createdSantri.id,
          ...orang_tua,
        },
      })
    }

    // Tambah contoh prestasi untuk santri pertama
    if (s.nis === '2026001') {
      await prisma.santriPrestasi.create({
        data: {
          santri_id: createdSantri.id,
          nama_prestasi: 'Juara 1 Musabaqah Qira\'atil Kutub (MQK) Fiqih',
          bidang: 'Kitab Kuning',
          tingkat: 'Kabupaten Gresik',
          peringkat: 'Juara 1',
          tahun: '2025',
          penyelenggara: 'Kemenag Kabupaten Gresik',
        },
      })
    }
  }

  console.log('✅ Seeding database Modul Buku Induk selesai dengan sukses!')
}

main()
  .catch((e) => {
    console.error('❌ Error saat seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
