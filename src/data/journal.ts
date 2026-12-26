export interface ColorBand {
  id: string
  width: string
  overlayBg: string
  ribbonBg: string
  parallaxShift: number
}

export interface FilmFrame {
  id: string
  number: string
  code: string
  location: string
  tripSlug: 'balangan' | 'tanjung-aan' | 'wediombo'
  dateStamp: string
  hasBuiltInDateStamp?: boolean
  fullDate: string
  column: 1 | 2 | 3
  aspectClass: string
  image: string
  alt: string
  filmStock: string
  caption: string
  note: string
}

export interface BeachTrip {
  slug: 'tanjung-aan' | 'balangan' | 'wediombo'
  name: string
  region: string
  dateLabel: string
  coordinates: string
  image: string
  alt: string
  excerpt: string
  story: string[]
  companion: string
  highlight: string
}

export const HERO_BANDS: ColorBand[] = [
  {
    id: 'amber-left',
    width: '10%',
    overlayBg: 'rgba(202, 138, 44, 0.32)',
    ribbonBg: '#D4953F',
    parallaxShift: -10,
  },
  {
    id: 'slate-narrow',
    width: '3.5%',
    overlayBg: 'rgba(66, 98, 162, 0.48)',
    ribbonBg: '#4A6FA5',
    parallaxShift: 14,
  },
  {
    id: 'sage-green',
    width: '11%',
    overlayBg: 'rgba(72, 122, 88, 0.50)',
    ribbonBg: '#5C8C6B',
    parallaxShift: -12,
  },
  {
    id: 'terracotta-wide',
    width: '29.5%',
    overlayBg: 'rgba(196, 66, 46, 0.54)',
    ribbonBg: '#C44A36',
    parallaxShift: 8,
  },
  {
    id: 'ocean-blue',
    width: '19.5%',
    overlayBg: 'rgba(54, 102, 160, 0.50)',
    ribbonBg: '#3D6E9D',
    parallaxShift: -10,
  },
  {
    id: 'ochre-right',
    width: '26.5%',
    overlayBg: 'rgba(182, 122, 44, 0.24)',
    ribbonBg: '#B8833D',
    parallaxShift: 10,
  },
]

export const FILM_FRAMES: FilmFrame[] = [
  {
    id: '01A',
    number: '01',
    code: '01A',
    location: 'BALANGAN',
    tripSlug: 'balangan',
    dateStamp: '29 10 23',
    fullDate: '29 OKT 2023',
    column: 1,
    aspectClass: 'aspect-[3/3.65]',
    image: '/images/roll-01-balangan.jpg',
    alt: 'Peselancar berkaus merah membawa papan selancar berjalan menuju ombak di Pantai Balangan',
    filmStock: 'Kodak Gold 200 · 35mm',
    caption: 'Sore menjelang surut, sebelum tebing mulai gelap.',
    note: 'Diambil dari tepi pasir basah sambil menunggu set ombak ketiga pecah di ujung karang.',
  },
  {
    id: '02A',
    number: '02',
    code: '02A',
    location: 'TANJUNG AAN',
    tripSlug: 'tanjung-aan',
    dateStamp: '14 08 24',
    fullDate: '14 AGU 2024',
    column: 1,
    aspectClass: 'aspect-[4/3.15]',
    image: '/images/roll-02-tanjung-aan.jpg',
    alt: 'Kaki telanjang bercelana jeans tergulung berdiri di atas pasir basah dengan buih ombak Tanjung Aan',
    filmStock: 'Kodak Gold 200 · 35mm',
    caption: 'Celana jeans digulung tinggi, tetap saja basah sampai betis.',
    note: 'Pasir Tanjung Aan terasa seperti butiran merica halus yang hangat di telapak kaki.',
  },
  {
    id: '03A',
    number: '03',
    code: '03A',
    location: 'TANJUNG AAN',
    tripSlug: 'tanjung-aan',
    dateStamp: '14 08 24',
    fullDate: '14 AGU 2024',
    column: 2,
    aspectClass: 'aspect-[4/2.9]',
    image: '/images/roll-03-tanjung-aan.jpg',
    alt: 'Dua kelapa muda hijau dengan sedotan merah di atas meja kayu merah menghadap teluk Tanjung Aan',
    filmStock: 'Kodak Gold 200 · 35mm',
    caption: 'Dua kelapa muda dingin di warung pinggir teluk.',
    note: 'Meja kayunya sudah memudar kena garam, tapi angin siang itu bikin kami betah duduk dua jam.',
  },
  {
    id: '04A',
    number: '04',
    code: '04A',
    location: 'BALANGAN',
    tripSlug: 'balangan',
    dateStamp: '29 10 23',
    fullDate: '29 OKT 2023',
    column: 2,
    aspectClass: 'aspect-[4/3.05]',
    image: '/images/roll-04-balangan.jpg',
    alt: 'Empat pohon kelapa menjulang ke langit biru cerah dengan kilau matahari di sela daun',
    filmStock: 'Kodak Gold 200 · 35mm',
    caption: 'Rebahan sebentar di bawah empat batang kelapa.',
    note: 'Kamera ditaruh hampir menyentuh pasir untuk menangkap silang pelepah yang bergerak pelan.',
  },
  {
    id: '05A',
    number: '05',
    code: '05A',
    location: 'BALANGAN',
    tripSlug: 'balangan',
    dateStamp: '29 10 23',
    fullDate: '29 OKT 2023',
    column: 2,
    aspectClass: 'aspect-[16/10.5]',
    image: '/images/roll-05-balangan.jpg',
    alt: 'Peselancar meluncur di dalam lengkungan ombak biru kehijauan yang pecah dengan buih putih',
    filmStock: 'Kodak Gold 200 · 35mm',
    caption: 'Satu garis bersih di dinding ombak terakhir hari itu.',
    note: 'Lensa 50mm sedikit kemasukan uap air laut, justru bikin cahaya putihnya terasa lembut.',
  },
  {
    id: '06A',
    number: '06',
    code: '06A',
    location: 'TANJUNG AAN',
    tripSlug: 'tanjung-aan',
    dateStamp: '14 08 24',
    fullDate: '14 AGU 2024',
    column: 3,
    aspectClass: 'aspect-[4/3.1]',
    image: '/images/roll-06-tanjung-aan.jpg',
    alt: 'Perahu jukung kayu warna biru pudar dan merah terparkir di atas pasir pantai Tanjung Aan',
    filmStock: 'Kodak Gold 200 · 35mm',
    caption: 'Jukung kayu menunggu pasang esok pagi.',
    note: 'Cat biru dan merah bata di lambung perahu jadi kontras paling jujur dengan pasir terang.',
  },
  {
    id: '07A',
    number: '07',
    code: '07A',
    location: 'WEDIOMBO',
    tripSlug: 'wediombo',
    dateStamp: '08 06 23',
    hasBuiltInDateStamp: true,
    fullDate: '08 JUN 2023',
    column: 3,
    aspectClass: 'aspect-[3/4.35]',
    image: '/images/roll-07-wediombo.jpg',
    alt: 'Pemandangan jalan pesisir berjejer pohon kelapa dan lautan dilihat dari jendela dan spion mobil',
    filmStock: 'Kodak Gold 200 · 35mm',
    caption: 'Jalan pulang lewat selatan, jendela dibuka penuh.',
    note: 'Frame terakhir di rol sebelum gelap. Bau rumput kering dan angin laut masuk lewat kaca samping.',
  },
]

export const BEACH_TRIPS: BeachTrip[] = [
  {
    slug: 'tanjung-aan',
    name: 'Tanjung Aan',
    region: 'LOMBOK, NTB',
    dateLabel: '14 AGU 2024',
    coordinates: '8°54\'36"S 116°19\'13"E',
    image: '/images/trip-01-tanjung-aan.jpg',
    alt: 'Panorama teluk Tanjung Aan di Lombok dari bukit rumput kering menghadap air toska',
    excerpt:
      'Niatnya cuma mampir sebentar. Tahu-tahu air sudah surut dan warung kelapa mulai tutup.',
    story: [
      'Kami tiba lewat bukit Merese waktu matahari masih tinggi. Dari atas, lengkung pantai Tanjung Aan terlihat tenang seperti dua mangkuk air toska yang dipisahkan karang kecil.',
      'Di bawah, kami memesan dua kelapa muda di warung kayu bercat merah. Rencananya cuma setengah jam sebelum lanjut ke barat, tapi obrolan dan angin teluk membuat kami lupa waktu sampai perahu-perahu jukung mulai ditarik ke pasir kering.',
    ],
    companion: 'Berdua naik motor sewaan dari Kuta Lombok',
    highlight: 'Kelapa muda dingin, pasir merica, dan sore yang melambat.',
  },
  {
    slug: 'balangan',
    name: 'Balangan',
    region: 'BADUNG, BALI',
    dateLabel: '29 OKT 2023',
    coordinates: '8°47\'31"S 115°07\'24"E',
    image: '/images/trip-02-balangan.jpg',
    alt: 'Siluet dua peselancar berjalan di tepi Pantai Balangan saat matahari terbenam di balik tebing',
    excerpt:
      'Aku turun dari tebing pas matahari mulai merah. Di bawah, masih ada yang menunggu ombak.',
    story: [
      'Tangga batu menuju Balangan selalu terasa lebih curam saat membawa kamera dan tas kain. Tapi begitu sampai di hamparan karang yang memantulkan langit jingga, semua rasa capek langsung hilang.',
      'Dua peselancar melintas pelan di garis air sementara ombak panjang terus menggulung dari barat. Aku habiskan tiga frame terakhir di sini sebelum langit berubah jadi biru tua.',
    ],
    companion: 'Jalan sore sendiri mengejar cahaya terakhir',
    highlight: 'Pantulan senja di pasir surut dan deretan pohon kelapa di tepi tebing.',
  },
  {
    slug: 'wediombo',
    name: 'Wediombo',
    region: 'GUNUNGKIDUL, DIY',
    dateLabel: '08 JUN 2023',
    coordinates: '8°11\'09"S 110°42\'47"E',
    image: '/images/trip-03-wediombo.jpg',
    alt: 'Bebatuan karang hitam dan kolam alami dengan deburan ombak putih di Pantai Wediombo',
    excerpt:
      'Setelah jalan jauh lewat bebatuan, akhirnya ketemu kolam kecil di sela-sela karang.',
    story: [
      'Perjalanan dari Yogyakarta memakan waktu hampir dua jam melewati bukit kapur yang berliku. Di ujung timur teluk, kami menyusuri jalur karang vulkanik yang licin terkena cipratan samudra Hindia.',
      'Di balik dinding batu hitam, tersembunyi laguna kecil yang airnya sebening kaca setiap kali ombak besar pecah di luar karang. Kami duduk lama di tepi batu sampai sore turun.',
    ],
    companion: 'Berempat naik mobil tua lewat jalur selatan',
    highlight: 'Laguna batu karang alami dan perjalanan pulang dengan jendela terbuka.',
  },
]
