import { ArrowUpRight } from 'lucide-react'
import { BEACH_TRIPS, type BeachTrip } from '../data/journal'
import BookCarousel3D, { type Book } from './ui/3-d-book-carousel-reading-mode'

interface TripsSectionProps {
  onSelectTrip: (trip: BeachTrip) => void
}

const COASTAL_BOOKS: Book[] = [
  {
    id: 'uluwatu',
    title: 'Uluwatu',
    region: 'BADUNG, BALI',
    dateLabel: '12 NOV 2023',
    excerpt:
      'Ombak tinggi memecah di bawah tebing kapur, angin sore bikin kamera tak sempat masuk tas.',
    highlight: 'Ombak biru & tangga tebing karang',
    color: '#2B4E75',
    textColor: '#FAF2D5',
    spineW: 44,
    h: 325,
    img: '/images/roll-05-balangan.jpg',
    insideImg: '/images/roll-04-balangan.jpg',
    tripSlug: 'balangan',
  },
  {
    id: 'parangtritis',
    title: 'Parangtritis',
    region: 'BANTUL, DIY',
    dateLabel: '19 MEI 2023',
    excerpt:
      'Langit jingga panjang di selatan Jogja, pasir gelap memantulkan siluet sampai senja habis.',
    highlight: 'Senja panjang & pasir hitam basah',
    color: '#B8833D',
    textColor: '#1E2826',
    spineW: 34,
    h: 298,
    img: '/images/hero-sunset.jpg',
    insideImg: '/images/about-cliff-photographer.jpg',
    tripSlug: 'wediombo',
  },
  {
    id: 'wediombo',
    title: 'Wediombo',
    region: 'GUNUNGKIDUL, DIY',
    dateLabel: '08 JUN 2023',
    excerpt:
      'Setelah jalan jauh lewat bebatuan, akhirnya ketemu kolam kecil di sela-sela karang.',
    highlight: 'Laguna karang & jalan pulang jendela terbuka',
    color: '#3E6B64',
    textColor: '#FAF2D5',
    spineW: 54,
    h: 356,
    img: '/images/trip-03-wediombo.jpg',
    insideImg: '/images/roll-07-wediombo.jpg',
    tripSlug: 'wediombo',
  },
  {
    id: 'seger',
    title: 'Pantai Seger',
    region: 'LOMBOK, NTB',
    dateLabel: '15 AGU 2024',
    excerpt:
      'Celana jeans digulung tinggi, tetap saja basah kena buih ombak pagi sebelum lanjut ke timur.',
    highlight: 'Pasir merica hangat di telapak kaki',
    color: '#D4953F',
    textColor: '#1E2826',
    spineW: 28,
    h: 314,
    rotZ: -2.2,
    img: '/images/roll-02-tanjung-aan.jpg',
    insideImg: '/images/roll-06-tanjung-aan.jpg',
    tripSlug: 'tanjung-aan',
  },
  {
    id: 'tanjung-aan',
    title: 'Tanjung Aan',
    region: 'LOMBOK, NTB',
    dateLabel: '14 AGU 2024',
    excerpt:
      'Niatnya cuma mampir sebentar. Tahu-tahu air sudah surut dan warung kelapa mulai tutup.',
    highlight: 'Dua kelapa muda dingin di tepi teluk',
    color: '#1F3B5C',
    textColor: '#FAF2D5',
    spineW: 58,
    h: 372,
    isMain: true,
    img: '/images/trip-01-tanjung-aan.jpg',
    insideImg: '/images/roll-03-tanjung-aan.jpg',
    tripSlug: 'tanjung-aan',
  },
  {
    id: 'balangan',
    title: 'Balangan',
    region: 'BADUNG, BALI',
    dateLabel: '29 OKT 2023',
    excerpt:
      'Aku turun dari tebing pas matahari mulai merah. Di bawah, masih ada yang menunggu ombak.',
    highlight: 'Pantulan senja & deretan kelapa tebing',
    color: '#BC4736',
    textColor: '#FAF2D5',
    spineW: 52,
    h: 360,
    img: '/images/trip-02-balangan.jpg',
    insideImg: '/images/roll-01-balangan.jpg',
    tripSlug: 'balangan',
  },
  {
    id: 'merese',
    title: 'Bukit Merese',
    region: 'LOMBOK, NTB',
    dateLabel: '14 AGU 2024',
    excerpt:
      'Perahu jukung menunggu pasang esok pagi sementara angin bukit mulai terasa sejuk.',
    highlight: 'Jukung kayu warna pudar di pasir terang',
    color: '#5C8C6B',
    textColor: '#FAF2D5',
    spineW: 34,
    h: 318,
    rotZ: 2.4,
    img: '/images/roll-06-tanjung-aan.jpg',
    insideImg: '/images/trip-01-tanjung-aan.jpg',
    tripSlug: 'tanjung-aan',
  },
  {
    id: 'padang-padang',
    title: 'Padang Padang',
    region: 'BADUNG, BALI',
    dateLabel: '30 OKT 2023',
    excerpt:
      'Rebahan sebentar di bawah empat batang kelapa sambil melihat cahaya pecah di sela daun.',
    highlight: 'Langit biru cerah & empat pohon kelapa',
    color: '#3B566E',
    textColor: '#FAF2D5',
    spineW: 46,
    h: 344,
    img: '/images/roll-04-balangan.jpg',
    insideImg: '/images/roll-05-balangan.jpg',
    tripSlug: 'balangan',
  },
  {
    id: 'kuta-lombok',
    title: 'Kuta Lombok',
    region: 'LOMBOK, NTB',
    dateLabel: '13 AGU 2024',
    excerpt:
      'Meja kayu warung sudah memudar kena garam, tapi es kelapa siang itu bikin betah dua jam.',
    highlight: 'Warung merah & angin siang yang pelan',
    color: '#465352',
    textColor: '#FAF2D5',
    spineW: 38,
    h: 326,
    rotZ: -3.2,
    img: '/images/roll-03-tanjung-aan.jpg',
    insideImg: '/images/roll-02-tanjung-aan.jpg',
    tripSlug: 'tanjung-aan',
  },
]

export function TripsSection({ onSelectTrip }: TripsSectionProps) {
  const handleReadFullTrip = (book: Book) => {
    const matched =
      BEACH_TRIPS.find((t) => t.slug === book.tripSlug) ?? BEACH_TRIPS[0]
    onSelectTrip(matched)
  }

  return (
    <section
      id="perjalanan"
      aria-labelledby="heading-jejak-pantai"
      className="paper-grain relative bg-sand py-16 sm:py-20 md:py-24"
    >
      <div className="relative z-10 mx-auto max-w-[1360px] px-6 sm:px-10 md:px-14">
        {/* Section Header */}
        <div
          data-section-header
          className="flex flex-wrap items-end justify-between gap-4"
        >
          <div>
            <p className="font-mono text-[0.72rem] tracking-[0.18em] text-terracotta uppercase">
              RAK JURNAL PANTAI · PILIH &amp; BUKA BUKU
            </p>
            <h2
              id="heading-jejak-pantai"
              className="mt-2 font-sans font-semibold leading-[1.08] tracking-[-0.03em] text-ink text-[clamp(2.1rem,4vw,3.1rem)]"
            >
              Jejak pantai
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onSelectTrip(BEACH_TRIPS[0])}
            className="group inline-flex items-center gap-1.5 text-[0.9rem] font-normal text-ink/90 transition-colors hover:text-terracotta"
          >
            <span>Semua perjalanan</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.6}
            />
          </button>
        </div>

        {/* 3D Bookshelf Carousel with Reading Mode (tightly packed spines with beach names) */}
        <div className="mt-8 md:mt-10">
          <BookCarousel3D
            books={COASTAL_BOOKS}
            initialIndex={4}
            onReadFullTrip={handleReadFullTrip}
          />
        </div>
      </div>
    </section>
  )
}
