import { defineStore } from 'pinia'
import { safeGetJSON, safeSetJSON, safeRemoveItem } from '@/utils/storage'

// Key for storage persistence
const CMS_STORAGE_KEY = 'psb_landing_cms_data_v1'

// Default hardcoded initial state - Real Pondok Pesantren Qomaruddin Content
export const defaultLandingContent = {
  // 1. Identitas & Hero
  identitas: {
    nama_lembaga: 'Pondok Pesantren Qomaruddin',
    subtitle: 'Sampurnan, Bungah, Gresik',
    badge_akreditasi: 'Terakreditasi A (Unggul)',
    salam_arab: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ, Assalamu'alaikum Warahmatullahi Wabarakatuh",
    hero_title_prefix: 'Sistem Penerimaan',
    hero_title_highlight: 'Santri Baru (PSB)',
    hero_badge_gelombang: 'TELAH DIBUKA PENDAFTARAN TAHUN AJARAN 2027/2028',
    hero_desc:
      'Lembaga pendidikan Islam salaf-modern terpadu di bawah naungan Yayasan Pondok Pesantren Qomaruddin (YPPQ). Melestarikan tradisi keilmuan turots dan mencetak generasi Ulul Albab berakhlaqul karimah.',
    cta_primary_text: 'Daftar Santri Baru',
    cta_secondary_text: 'Cek Status Pendaftaran',
    logo_url: '/images/Logo_Qomaruddin.png', // Official logo from assets
    logo_icon: 'School', // Fallback icon name if no custom logo image
    logo_color: 'emerald', // emerald, amber, sky, teal, indigo, rose
    hero_image_url: '', // Base64 custom campus / pesantren photo
    marquee_announcement:
      'Pendaftaran Santri Baru Tahun Ajaran 2027/2028 Resmi Dibuka: Kuota Terbatas untuk Asrama Putra & Putri. Pelayanan Kantor PSB Buka Setiap Hari Pukul 07.30 - 15.00 WIB di Kompleks PP. Qomaruddin Sampurnan Bungah Gresik',
  },

  // 2. Bar Pengumuman Top Banner (Modern Sleek Bar)
  pengumuman: {
    aktif: true,
    badge_text: 'INFO RESMI',
    teks:
      'Pendaftaran Santri Baru Tahun Ajaran 2027/2028 Resmi Dibuka: Kuota Terbatas untuk Asrama Putra & Putri. Pelayanan Kantor PSB Buka Setiap Hari Pukul 07.30 - 15.00 WIB',
    style: 'emerald', // 'emerald' | 'amber' | 'sky' | 'dark'
    animasi: 'marquee', // 'marquee' | 'static'
  },

  // 3. Metrik Statistik Hero & Ringkasan PSB
  stats: {
    total_pendaftar: '190',
    kapasitas_kuota: '240',
    sisa_kuota: '50',
    jalur_pendaftaran: '3',
    unit_pendidikan: '8 Lembaga',
    tahun_pengabdian: '270+',
    alumni_tersebar: '15.000+',
    dewan_asatidz: '120+',
    tahun_ajaran: '2027/2028',
    periode_gelombang: 'GELOMBANG INDEN',
    status_periode: 'Sedang Dibuka',
    batas_pendaftaran: '31 Desember 2026',
    layanan_informasi: '085606622660',
  },

  // 4. Visi & Misi
  visi_misi: {
    visi: 'Pusat Pembentukan Generasi Ulul Albab yang Berwawasan Pesantren, Berakhlaqul Karimah dan Peduli Terhadap Pemberdayaan Masyarakat.',
    misi: [
      {
        nomor: '01',
        judul: 'Kemantapan Aqidah & Keluhuran Akhlaq',
        desc: 'Mengantarkan para santri memiliki kemantapan aqidah, kedalaman spiritual, dan keluhuran akhlaq karimah berlandaskan nilai-nilai salafush sholih.',
      },
      {
        nomor: '02',
        judul: 'Adab ad-Diin wa ad-Dunya',
        desc: 'Mendorong para santri agar memiliki keahlian dan kepekaan dalam bidang pemikiran keagamaan serta kemasyarakatan yang membawa maslahat.',
      },
      {
        nomor: '03',
        judul: 'Pengembangan Iptek & Kesenian Islami',
        desc: 'Mengembangkan ilmu pengetahuan, teknologi, keterampilan, dan kesenian yang Islami melalui pengkajian dan penelitian ilmiah terpadu.',
      },
      {
        nomor: '04',
        judul: "Keteladanan Ahlussunnah wal Jama'ah",
        desc: "Memberikan keteladanan dalam kehidupan atas dasar nilai-nilai Islam Ahlussunnah wal Jama'ah an-Nahdliyyah dan budaya luhur bangsa Indonesia.",
      },
      {
        nomor: '05',
        judul: 'Kemandirian & Wawasan Global',
        desc: 'Mendidik santri agar berpikir dan bersikap mandiri, kritis, terampil, peduli terhadap kelestarian lingkungan sosial maupun alam, serta berwawasan global.',
      },
      {
        nomor: '06',
        judul: 'Pelayanan & Bimbingan Umat',
        desc: 'Memberikan pelayanan dakwah dan bimbingan aktif berkelanjutan dalam rangka pemberdayaan masyarakat dan kemaslahatan bangsa.',
      },
    ],
  },

  // 5. Keunggulan Pesantren
  keunggulan: [
    {
      id: 'kg-1',
      judul: 'Sanad Keilmuan Tersambung (Muttashil)',
      desc: "Didirikan oleh Kiai Qomaruddin sejak era 1775 M sebagai penerus estafet dakwah Giri Kedhaton (Sunan Giri), menjaga otentisitas sanad ajaran Islam Ahlussunnah wal Jama'ah.",
      icon: 'Building',
      color: 'emerald',
      points: [
        'Mata rantai sanad keilmuan jelas & muttashil',
        'Tradisi barakah masyayikh Sampurnan Bungah',
        'Pesantren tertua di pesisir utara Jawa Timur',
      ],
    },
    {
      id: 'kg-2',
      judul: 'Integrasi Salaf & Pendidikan Formal (YPPQ)',
      desc: 'Sinergi kurikulum kepesantrenan madrasah diniyah dengan sekolah formal naungan Yayasan Pondok Pesantren Qomaruddin (MI, MTs, SMP, MA, SMA, SMK, hingga Universitas Qomaruddin).',
      icon: 'GraduationCap',
      color: 'amber',
      points: [
        'Ijazah formal negeri & ijazah pesantren salaf',
        'Kurikulum kitab kuning berjenjang & terstruktur',
        'Jalur beasiswa prestasi akademik & tahfidz',
      ],
    },
    {
      id: 'kg-3',
      judul: 'Dewan Asatidz & Masyayikh Bersanad',
      desc: 'Diasuh langsung oleh para dzurriyah pendiri pesantren, alumni universitas terkemuka Timur Tengah, Al-Azhar Mesir, serta sarjana lulusan perguruan tinggi unggulan nasional.',
      icon: 'Users',
      color: 'sky',
      points: [
        'Pengasuh mukim membimbing 24 jam di asrama',
        'Bimbingan personal tahfidz & pengajian sorogan',
        'Keteladanan adab & penanaman akhlaq mulia',
      ],
    },
    {
      id: 'kg-4',
      judul: 'Karakter Ulul Albab & Kemandirian',
      desc: 'Pembiasaan ibadah istiqamah, shalat berjamaah 5 waktu di Masjid Jami\', riyadhoh malam, ziarah maqbarah pendiri, serta pembinaan kepemimpinan dan organisasi santri.',
      icon: 'ShieldCheck',
      color: 'teal',
      points: [
        'Disiplin hidup mandiri dan berjiwa sosial tinggi',
        'Klub bahasa Arab & Inggris aktif percakapan',
        'Pengembangan bakat seni hadrah & kaligrafi',
      ],
    },
  ],

  // 6. Program Pendidikan Unggulan
  program: [
    {
      id: 'prog-1',
      nama: "Madrasah Diniyah (Madin) Wustho & 'Ulya",
      desc: 'Kurikulum salaf berjenjang mempelajari tata bahasa Arab (Nahwu, Sharaf), Fiqih Syafi\'i, Tafsir Jalalain, Hadits Bukhari-Muslim, dan Tasawuf Ihya Ulumuddin.',
      icon: 'BookOpen',
      color: 'emerald',
    },
    {
      id: 'prog-2',
      nama: "Halaqah Tahfidzul Qur'an 30 Juz",
      desc: "Program bimbingan tahsinul qira'ah, fashahah, dan tahfidz Al-Qur'an 30 juz mutqin dengan metode talaqqi bersanad untuk santri putra maupun putri.",
      icon: 'Sparkles',
      color: 'amber',
    },
    {
      id: 'prog-3',
      nama: 'Kajian Kitab Kuning & Bahtsul Masail',
      desc: 'Pengajian wetonan dan sorogan kitab induk bersama dewan kiai, serta wadah forum bahtsul masail untuk membedah hukum fiqih kontekstual.',
      icon: 'MessageCircle',
      color: 'sky',
    },
    {
      id: 'prog-4',
      nama: 'Pendidikan Formal Terpadu (YPPQ)',
      desc: "Fleksibilitas santri mukim untuk menempuh sekolah formal naungan yayasan: MI, MTs I & II, SMP, MA, SMA, SMK Assa'adah hingga Universitas Qomaruddin.",
      icon: 'GraduationCap',
      color: 'indigo',
    },
  ],

  // 7. Fasilitas Pesantren (Dapat diubah teks, icon, warna icon, dan diupload foto dari galeri)
  fasilitas: [
    {
      id: 'fas-1',
      nama: "Masjid Jami' Qomaruddin",
      desc: 'Pusat ibadah shalat berjamaah 5 waktu, pengajian kitab akbar, wirid & manaqib',
      icon: 'Building',
      color: 'emerald',
      image: '',
    },
    {
      id: 'fas-2',
      nama: 'Kompleks Asrama Putra & Putri',
      desc: 'Gedung asrama representatif bertingkat dengan ventilasi sejuk & sanitasi bersih',
      icon: 'School',
      color: 'amber',
      image: '',
    },
    {
      id: 'fas-3',
      nama: 'Perpustakaan Kitab & Digital',
      desc: 'Ribuan naskah kitab kuning klasik, literatur Islam, & referensi sains modern',
      icon: 'BookOpen',
      color: 'sky',
      image: '',
    },
    {
      id: 'fas-4',
      nama: 'Laboratorium Komputer & TI',
      desc: 'Sarana CBT, multimedia interaktif, dan peningkatan literasi teknologi santri',
      icon: 'Laptop',
      color: 'indigo',
      image: '',
    },
    {
      id: 'fas-5',
      nama: 'Poskestren (Kesehatan Santri)',
      desc: 'Pos Kesehatan Pesantren dengan tenaga medis dan obat-obatan standar siap siaga',
      icon: 'Heart',
      color: 'rose',
      image: '',
    },
    {
      id: 'fas-6',
      nama: 'Kopontren & Dapur Higienis',
      desc: 'Koperasi santri YPPQ, kantin halal-sehat, dan penyedia konsumsi bergizi santri',
      icon: 'Trophy',
      color: 'teal',
      image: '',
    },
  ],

  // 8. Aktivitas & Tradisi Keseharian Santri (Dapat diupload foto dari galeri)
  aktivitas: [
    {
      id: 'akt-1',
      nama: 'Kajian Kitab Salaf Rutin',
      desc: "Pengajian bandongan & sorogan bersama para kiai ba'da Shubuh & ba'da Maghrib",
      icon: 'BookOpen',
      color: 'emerald',
      image: '',
    },
    {
      id: 'akt-2',
      nama: 'Ziarah Maqbarah & Shalawat',
      desc: "Tradisi ziarah maqbarah Kiai Qomaruddin, pembacaan Ratib Al-Haddad & Diba'",
      icon: 'Sparkles',
      color: 'amber',
      image: '',
    },
    {
      id: 'akt-3',
      nama: 'Seni Hadrah Al-Banjari & Khat',
      desc: 'Grup rebana banjari santri, qasidah burdah, dan seni kaligrafi mushaf Islam',
      icon: 'Flame',
      color: 'rose',
      image: '',
    },
    {
      id: 'akt-4',
      nama: 'Musyawarah & Bahtsul Masail',
      desc: 'Membiasakan nalar kritis, rujukan ibarat kutubut turots, dan adab ikhtilaf',
      icon: 'MessageCircle',
      color: 'sky',
      image: '',
    },
  ],

  // 9. Prestasi Santri & Lembaga
  prestasi: [
    {
      id: 'pres-1',
      juara: 'Juara 1 MQK Tingkat Nasional',
      kategori: 'Musabaqah Qira\'atil Kutub Bidang Fathul Qorib',
      tahun: '2025',
    },
    {
      id: 'pres-2',
      juara: 'Juara 1 MHQ 30 Juz Tingkat Provinsi',
      kategori: 'Musabaqah Hifdzil Qur\'an Kemenag Jatim',
      tahun: '2025',
    },
    {
      id: 'pres-3',
      juara: 'Medali Emas Olimpiade Sains & Bahasa Arab',
      kategori: 'Kompetisi Bahasa Arab & Sains Pesantren Se-Jawa',
      tahun: '2024',
    },
    {
      id: 'pres-4',
      juara: 'Juara Umum Festival Hadrah Al-Banjari',
      kategori: 'Festival Shalawat Nusantara Pesisir Utara',
      tahun: '2024',
    },
  ],

  // 10. Testimoni Santri & Alumni
  testimoni: [
    {
      id: 'testi-1',
      nama: 'H. Ahmad Muzakki, Lc., M.Hum.',
      angkatan: 'Alumni 2012, Dosen & Peneliti',
      teks: 'Belajar di PP. Qomaruddin membentuk ketajaman memahami teks kitab kuning sekaligus akhlaq tawadhu. Berkah para masyayikh terasa nyata membimbing perjalanan akademik dan hidup saya.',
      rating: 5,
    },
    {
      id: 'testi-2',
      nama: 'Ustadzah Siti Fatimah, S.Ag.',
      angkatan: 'Alumni Tahfidz 2018, Pembina Ma\'had',
      teks: 'Metode hafalan Qur\'an talaqqi di asrama putri sangat terarah dan mutqin. Lingkungan yang asri dan santun membuat kami betah berkhidmah dan mendalami kalamullah.',
      rating: 5,
    },
    {
      id: 'testi-3',
      nama: 'dr. M. Fahmi Reza',
      angkatan: 'Alumni MTs & MA Assa\'adah, Dokter Spesialis',
      teks: 'Integrasi sekolah formal dan madrasah diniyah sangat harmonis. Saya bisa meraih cita-cita profesi medis tanpa kehilangan pondasi agama dan hafalan wirid harian.',
      rating: 5,
    },
  ],

  // 11. Jadwal & Gelombang PSB
  jadwal: [
    {
      id: 'jdw-1',
      kegiatan: 'Gelombang I: Jalur Undangan Prestasi & Tahfidz',
      periode: '01 Januari – 28 Februari 2027',
      status: 'Sedang Dibuka',
      badgeVariant: 'success',
    },
    {
      id: 'jdw-2',
      kegiatan: 'Gelombang II: Jalur Tes Reguler & Wawancara',
      periode: '01 Maret – 30 April 2027',
      status: 'Akan Datang',
      badgeVariant: 'warning',
    },
    {
      id: 'jdw-3',
      kegiatan: 'Pengumuman Resmi Kelulusan & Penempatan Asrama',
      periode: '10 Mei 2027',
      status: 'Tahap 3',
      badgeVariant: 'neutral',
    },
    {
      id: 'jdw-4',
      kegiatan: 'Daftar Ulang, Pengukuran Seragam & Masuk Asrama',
      periode: '05 – 10 Juli 2027',
      status: 'Tahap 4',
      badgeVariant: 'neutral',
    },
  ],

  // 12. Pertanyaan Umum (FAQ)
  faq: [
    {
      id: 'faq-1',
      q: 'Bagaimana cara mendaftar santri baru di Pondok Pesantren Qomaruddin?',
      a: 'Pendaftaran dapat dilakukan secara mandiri melalui website ini dengan menekan tombol "Daftar Santri Baru", atau hadir langsung ke Sekretariat Panitia PSB di Kompleks Pondok Pesantren Qomaruddin (Dusun Sampurnan, Desa Bungah, Gresik) pada jam layanan kantor (07.30 - 15.00 WIB).',
    },
    {
      id: 'faq-2',
      q: 'Apakah seluruh santri wajib tinggal (mukim) di asrama pondok?',
      a: 'Ya, seluruh santri program reguler diwajibkan mukim di asrama (asrama putra atau putri) guna mengikuti kurikulum kepesantrenan terpadu, shalat berjamaah 5 waktu, pengajian kitab kuning di madrasah diniyah, dan pembinaan karakter 24 jam.',
    },
    {
      id: 'faq-3',
      q: 'Bagaimana sinergi pendidikan formal santri di Yayasan Qomaruddin (YPPQ)?',
      a: "Santri mukim dapat memilih unit sekolah formal naungan Yayasan Pondok Pesantren Qomaruddin sesuai jenjang yang dikehendaki: MTs Assa'adah I & II, SMP Assa'adah, MA Assa'adah, SMA Assa'adah, SMK Assa'adah, atau Universitas Qomaruddin (UNQ), serta program Takhasus Kitab/Tahfidz.",
    },
    {
      id: 'faq-4',
      q: "Apa saja materi tes seleksi masuk santri baru PP. Qomaruddin?",
      a: "Materi seleksi meliputi: 1) Tes observasi kemampuan membaca dan kefasihan Al-Qur'an (makharijul huruf & tajwid), 2) Tes praktik shalat fardhu dan doa harian dasar, 3) Bimbingan wawancara komitmen santri dan kesiapan orang tua/wali santri.",
    },
    {
      id: 'faq-5',
      q: 'Bagaimana jika saya memerlukan panduan teknis pendaftaran online?',
      a: 'Panitia PSB menyediakan layanan bantuan dan konsultasi melalui WhatsApp resmi di nomor yang tertera di situs ini, atau silakan berkunjung langsung ke Sekretariat Panitia PSB Pondok Pesantren Qomaruddin.',
    },
  ],

  // 13. Kontak & Footer
  kontak: {
    telepon_whatsapp: '081234567890',
    telepon_kantor: '(031) 3949xxx',
    email: 'psb@qomaruddin.ponpes.id',
    alamat_lengkap: 'Jl. Raya Sampurnan No. 01, Dusun Sampurnan, Desa Bungah, Kecamatan Bungah, Kabupaten Gresik, Jawa Timur 61152',
    link_gmaps: 'https://maps.google.com/?q=Pondok+Pesantren+Qomaruddin+Bungah+Gresik',
    jam_layanan: 'Setiap Hari (07.30 - 15.00 WIB)',
    cta_banner_title: "Siap Menjadi Bagian dari Generasi Ulul Albab Pondok Pesantren Qomaruddin?",
    cta_banner_desc: "Daftarkan putra-putri Anda sekarang. Kuota asrama terbatas untuk menjaga kualitas bimbingan ruhiyah, adab, dan keilmuan santri.",
  },

  // 14. Tampilan, Tema Warna & Tipografi
  tampilan: {
    font_family: 'Plus Jakarta Sans', // 'Plus Jakarta Sans' | 'Inter' | 'Poppins' | 'Outfit' | 'DM Sans' | 'Amiri'
    theme_accent: 'emerald', // 'emerald' | 'amber' | 'sky' | 'teal' | 'indigo' | 'rose'
    show_announcement: true,
    show_hero_stats: true,
    show_stats: true,
    show_visi_misi: true,
    show_keunggulan: true,
    show_program: true,
    show_fasilitas: true,
    show_aktivitas: true,
    show_prestasi: true,
    show_testimoni: true,
    show_alur: true,
    show_cek_status: true,
    show_faq: true,
    show_cta: true,
  },
}

export const useLandingPageCmsStore = defineStore('landingPageCms', {
  state: () => {
    // Attempt to load from storage or fallback to deep clone of default
    const stored = safeGetJSON(CMS_STORAGE_KEY, null)
    const content = stored
      ? {
          ...JSON.parse(JSON.stringify(defaultLandingContent)),
          ...stored,
          identitas: { ...defaultLandingContent.identitas, ...(stored.identitas || {}) },
          pengumuman: { ...defaultLandingContent.pengumuman, ...(stored.pengumuman || {}) },
          stats: { ...defaultLandingContent.stats, ...(stored.stats || {}) },
          visi_misi: { ...defaultLandingContent.visi_misi, ...(stored.visi_misi || {}) },
          kontak: { ...defaultLandingContent.kontak, ...(stored.kontak || {}) },
          tampilan: { ...defaultLandingContent.tampilan, ...(stored.tampilan || {}) },
        }
      : JSON.parse(JSON.stringify(defaultLandingContent))

    if (!content.identitas.logo_url) {
      content.identitas.logo_url = '/images/Logo_Qomaruddin.png'
    }

    return {
      content,
      isDirty: false,
      lastSaved: null,
    }
  },

  actions: {
    /**
     * Save all landing page CMS settings to local state and persist to storage
     * @param {Object} updatedContent
     */
    saveSettings(updatedContent) {
      this.content = JSON.parse(JSON.stringify(updatedContent))
      safeSetJSON(CMS_STORAGE_KEY, this.content)
      this.isDirty = false
      this.lastSaved = new Date().toLocaleTimeString('id-ID')
    },

    /**
     * Reset everything back to the official default content of Pondok Pesantren Qomaruddin
     */
    resetToDefault() {
      this.content = JSON.parse(JSON.stringify(defaultLandingContent))
      safeRemoveItem(CMS_STORAGE_KEY)
      this.isDirty = false
      this.lastSaved = new Date().toLocaleTimeString('id-ID')
    },

    /**
     * Mark state as having unsaved changes
     */
    markDirty() {
      this.isDirty = true
    },

    /**
     * Add testimonial submitted by alumni or public visitor
     * @param {Object} testiData
     */
    addPublicTestimoni(testiData) {
      if (!Array.isArray(this.content.testimoni)) {
        this.content.testimoni = []
      }
      const newTesti = {
        id: 'testi-' + Date.now(),
        nama: (testiData.nama || '').trim(),
        angkatan: (testiData.angkatan || 'Alumni / Simpatisan').trim(),
        teks: (testiData.teks || '').trim(),
        rating: Number(testiData.rating) || 5,
        tanggal: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
      }
      this.content.testimoni.unshift(newTesti)
      safeSetJSON(CMS_STORAGE_KEY, this.content)
      return newTesti
    },
  },
})
