import TuckPileFooter, { type TuckPhoto } from './ui/tuck-pile-footer'

/**
 * 4 foto pantai yang terselip di kantong footer — tinggal ganti `src` di sini
 * kapan saja kalau mau diganti dengan foto pantai pribadimu.
 */
const FOOTER_BEACH_PHOTOS: TuckPhoto[] = [
  {
    src: '/images/roll-01-balangan.jpg',
    alt: 'Peselancar berkaus merah membawa papan menuju ombak di Pantai Balangan',
  },
  {
    src: '/images/roll-03-tanjung-aan.jpg',
    alt: 'Dua kelapa muda segar di atas meja merah warung pinggir teluk Tanjung Aan',
    position: '50% 60%',
  },
  {
    src: '/images/roll-04-balangan.jpg',
    alt: 'Empat pohon kelapa menjulang ke langit biru Balangan',
  },
  {
    src: '/images/roll-06-tanjung-aan.jpg',
    alt: 'Perahu jukung kayu di atas pasir Pantai Tanjung Aan',
  },
]

export function FooterSection() {
  return (
    <TuckPileFooter
      headline={['Duduk dulu sebentar.', 'Ombak belum surut.']}
      intro="Sebagian besar cerita di sini dimulai dari satu rol film 35mm, pasir yang ikut pulang di tas, dan rencana mampir sebentar yang selalu berakhir sampai matahari turun. Arahkan kursor atau klik foto di bawah untuk mengangkatnya."
      photos={FOOTER_BEACH_PHOTOS}
      note={['Rafii', 'Jurnal pantai · WIB', 'Angkat kartu ini,', 'ada pesan kecil']}
      email="rafii.pantai@gmail.com"
      tagline={['Pasir di tas.', 'Satu rol foto.', 'Sampai pantai berikutnya.']}
      height="86svh"
    />
  )
}
