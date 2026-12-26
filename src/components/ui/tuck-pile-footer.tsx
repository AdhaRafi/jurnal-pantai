import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as RPointerEvent,
} from 'react'

export interface TuckLink {
  label: string
  href: string
  /** Shows the link as the current page (dimmed, underlined). */
  current?: boolean
  /** A small count badge after the label. */
  badge?: string
}

export interface TuckColumn {
  title: string
  links: TuckLink[]
}

export interface TuckPhoto {
  src: string
  alt: string
  /** CSS object-position for the crop inside the print */
  position?: string
}

export interface TuckPileFooterProps {
  /** Two short lines, top left. */
  headline?: [string, string]
  /** The quiet paragraph, top right. */
  intro?: string
  /** Four photos, in pile order. */
  photos?: TuckPhoto[]
  /** The note card's handwritten lines. */
  note?: string[]
  /** Address the sticker under the note mails. */
  email?: string
  columns?: TuckColumn[]
  /** Three tagline lines, bottom left; the last one is muted. */
  tagline?: [string, string, string]
  /** Footer height, a definite length (used as min-height). */
  height?: string
  className?: string
  style?: CSSProperties
}

type CardKind = 'photo' | 'note' | 'sketch'

interface PileCard {
  id: string
  kind: CardKind
  photo?: number
  cx: number
  ncx: number
  rest: number
  nrest: number
  lift: number
  nlift: number
  rr: number
  lr: number
  dx: number
  z: number
}

const DEFAULT_PHOTOS: TuckPhoto[] = [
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
    alt: 'Perahu jukung kayu warna pudar terparkir di atas pasir Tanjung Aan',
  },
]

const DEFAULT_COLUMNS: TuckColumn[] = [
  {
    title: 'Navigasi',
    links: [
      { label: 'Beranda', href: '#beranda' },
      { label: 'Satu rol foto', href: '#galeri', badge: '07' },
      { label: 'Jejak pantai', href: '#perjalanan', badge: '03' },
      { label: 'Tentang', href: '#tentang' },
    ],
  },
  {
    title: 'Pantai',
    links: [
      { label: 'Tanjung Aan', href: '#perjalanan' },
      { label: 'Balangan', href: '#perjalanan' },
      { label: 'Wediombo', href: '#perjalanan' },
    ],
  },
  {
    title: 'Sosial',
    links: [
      { label: 'Instagram', href: 'https://instagram.com/' },
      { label: 'TikTok', href: 'https://tiktok.com/' },
      { label: 'VSCO', href: 'https://vsco.co/' },
      { label: 'Spotify', href: 'https://open.spotify.com/' },
      { label: 'Email', href: 'mailto:rafii.pantai@gmail.com' },
    ],
  },
]

const PILE: PileCard[] = [
  {
    id: 'photo-1',
    kind: 'photo',
    photo: 0,
    cx: 0.137,
    ncx: 0.17,
    rest: 0.75,
    nrest: 0.62,
    lift: 1.56,
    nlift: 1.45,
    rr: 3,
    lr: -3,
    dx: 0,
    z: 1,
  },
  {
    id: 'photo-2',
    kind: 'photo',
    photo: 1,
    cx: 0.268,
    ncx: 0.31,
    rest: 0.42,
    nrest: 0.38,
    lift: 1.5,
    nlift: 1.4,
    rr: -14,
    lr: -5,
    dx: 0,
    z: 2,
  },
  {
    id: 'note',
    kind: 'note',
    cx: 0.44,
    ncx: 0.46,
    rest: 0.82,
    nrest: 0.98,
    lift: 1.52,
    nlift: 1.55,
    rr: 3,
    lr: 4,
    dx: 0,
    z: 3,
  },
  {
    id: 'sketch',
    kind: 'sketch',
    cx: 0.565,
    ncx: 0.6,
    rest: 0.54,
    nrest: 0.46,
    lift: 1.72,
    nlift: 1.5,
    rr: -3,
    lr: 5,
    dx: 0.02,
    z: 5,
  },
  {
    id: 'photo-3',
    kind: 'photo',
    photo: 2,
    cx: 0.703,
    ncx: 0.73,
    rest: 1.02,
    nrest: 0.86,
    lift: 2.0,
    nlift: 1.62,
    rr: -4,
    lr: 5,
    dx: 0.17,
    z: 4,
  },
  {
    id: 'photo-4',
    kind: 'photo',
    photo: 3,
    cx: 0.872,
    ncx: 0.8,
    rest: 0.72,
    nrest: 0.6,
    lift: 1.55,
    nlift: 1.45,
    rr: 9,
    lr: 13,
    dx: -0.05,
    z: 6,
  },
]

function leanFor(offset: number, cw: number) {
  const o = Math.max(-1, Math.min(1, offset))
  return { tilt: o * 2.4, shift: o * cw * 0.035 }
}

function nextPin(pinned: number | null, clicked: number): number | null {
  return pinned === clicked ? null : clicked
}

const CSS =
  ".tpf-root{position:relative;box-sizing:border-box;width:100%;display:flex;flex-direction:column;overflow:hidden;container-type:inline-size;" +
  "font-family:var(--font-sans,'Poppins',system-ui,sans-serif);-webkit-font-smoothing:antialiased;--cw:clamp(118px,17.9cqw,250px)}" +
  ".tpf-root *,.tpf-root *::before,.tpf-root *::after{box-sizing:border-box}" +
  ".tpf-top{position:relative;flex:1 0 auto;display:flex;flex-direction:column;min-height:calc(var(--cw) * 2.13)}" +
  ".tpf-copy{position:relative;z-index:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,38%);gap:32px;padding:44px clamp(24px,4vw,56px) 0}" +
  ".tpf-h{margin:0;font-family:var(--font-sans,'Poppins',sans-serif);font-weight:600;font-size:clamp(26px,3.1cqw,44px);line-height:1.14;letter-spacing:-0.025em;color:#f3efe6}" +
  ".tpf-h span{display:block}" +
  ".tpf-p{margin:0;max-width:460px;font-size:clamp(13.5px,1.25cqw,15.5px);line-height:1.68;color:#999a95;font-weight:400}" +
  ".tpf-stage{position:relative;flex:1 0 auto;min-height:calc(var(--cw) * 1.18);clip-path:inset(-200vh -200vw 0 -200vw);z-index:1}" +
  ".tpf-card{--cx:var(--wcx);--rest:var(--wrest);--lift:var(--wlift);position:absolute;left:calc(var(--cx) * 100% - var(--cw) / 2);" +
  "bottom:calc((var(--rest) - 1.6) * var(--cw));width:var(--cw);height:calc(var(--cw) * 1.6);margin:0;padding:0;border:0;background:none;" +
  "cursor:pointer;z-index:var(--z);transform:translate(0,0) rotate(calc(var(--rr) * 1deg));" +
  "transition:transform .62s cubic-bezier(.22,.8,.24,1),opacity .5s ease;-webkit-tap-highlight-color:transparent;outline:none}" +
  ".tpf-root:not(.is-in) .tpf-card{transform:translate(0,calc((var(--rest) + .12) * var(--cw))) rotate(calc(var(--rr) * 1deg))}" +
  ".tpf-root.is-intro .tpf-card{transition-duration:.78s;transition-delay:calc(var(--i) * 95ms + 120ms)}" +
  ".tpf-card.is-up{z-index:30;transform:translate(calc(var(--dx) * var(--cw) + var(--shift,0px)),calc((var(--rest) - var(--lift)) * var(--cw))) rotate(calc(var(--lr) * 1deg + var(--tilt,0deg)))}" +
  ".tpf-card.is-settling{z-index:20}" +
  ".tpf-face{position:absolute;inset:0;display:block;padding:calc(var(--cw) * .034);background:#f5f2ea;border-radius:2px;" +
  "box-shadow:0 1px 0 rgba(255,255,255,.04),0 10px 26px -8px rgba(0,0,0,.65);transition:box-shadow .6s ease}" +
  ".tpf-card.is-up .tpf-face{box-shadow:0 2px 0 rgba(255,255,255,.04),0 26px 48px -12px rgba(0,0,0,.8)}" +
  ".tpf-card:focus-visible .tpf-face{outline:2px solid #f3efe6;outline-offset:4px}" +
  ".tpf-img{display:block;width:100%;height:100%;max-width:none;object-fit:cover;background:#242928;user-select:none;-webkit-user-drag:none;filter:contrast(.97) saturate(.92) sepia(.07)}" +
  ".tpf-note .tpf-face{background:#1b201f;padding:0;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06),0 10px 26px -8px rgba(0,0,0,.7)}" +
  ".tpf-holes{position:absolute;left:8%;right:8%;top:calc(var(--cw) * .05);display:flex;justify-content:space-between}" +
  ".tpf-holes i{display:block;width:calc(var(--cw) * .032);height:calc(var(--cw) * .032);border-radius:50%;background:#0e1211;box-shadow:inset 0 1px 1px rgba(0,0,0,.8)}" +
  ".tpf-hand{position:absolute;left:9%;right:6%;top:calc(var(--cw) * .2);margin:0;transform:rotate(2.5deg);transform-origin:0 0;" +
  "font-family:var(--font-hand,'Caveat',cursive);font-size:calc(var(--cw) * .092);line-height:1.45;color:#f1ede4;text-align:left}" +
  ".tpf-hand span{display:block;white-space:nowrap}" +
  ".tpf-sketch .tpf-face svg{display:block;width:100%;height:100%;max-width:none;background:#1c2321}" +
  ".tpf-sticker{position:absolute;z-index:31;left:calc(var(--cx) * 100% - var(--cw) * .42);width:calc(var(--cw) * .62);height:calc(var(--cw) * .62);" +
  "bottom:calc(var(--cw) * -.72);display:block;transform:translate(0,0) rotate(-14deg);transition:transform .55s cubic-bezier(.3,1.35,.5,1);" +
  "--cx:var(--wcx);outline:none;-webkit-tap-highlight-color:transparent}" +
  ".tpf-sticker.is-up{transform:translate(0,calc(var(--cw) * -.84)) rotate(-6deg);transition-delay:.12s}" +
  ".tpf-sticker.is-up:hover{transform:translate(0,calc(var(--cw) * -.92)) rotate(4deg);transition-delay:0s}" +
  ".tpf-sticker svg{display:block;width:100%;height:100%;max-width:none;overflow:visible;filter:drop-shadow(0 6px 10px rgba(0,0,0,.55))}" +
  ".tpf-sticker:focus-visible svg{outline:2px solid #f3efe6;outline-offset:4px;border-radius:8px}" +
  ".tpf-bottom{position:relative;z-index:2;display:grid;grid-template-columns:calc(50% - 32px) repeat(3,minmax(0,1fr));column-gap:16px;" +
  "padding:56px clamp(24px,4vw,56px) 124px;background:#141817;border-top:1px solid rgba(255,255,255,.07)}" +
  ".tpf-brand{grid-column:1;grid-row:1;display:flex;flex-direction:column;justify-content:space-between;gap:40px;min-height:100%}" +
  ".tpf-mark{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:10px;background:#f4f1ea;padding:4px;outline:none;transition:transform .3s ease}" +
  ".tpf-mark:hover{transform:translateY(-2px)}" +
  ".tpf-mark:focus-visible{outline:2px solid #f3efe6;outline-offset:4px}" +
  ".tpf-mark img{display:block;width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply}" +
  ".tpf-tag{margin:0;font-family:var(--font-sans,'Poppins',sans-serif);font-weight:600;font-size:clamp(18px,1.85cqw,24px);line-height:1.25;letter-spacing:-0.02em;color:#f3efe6}" +
  ".tpf-tag span{display:block}" +
  ".tpf-tag span:last-child{display:inline-block;background:linear-gradient(105deg,#7e827d 0%,#7e827d 34%,#faf2d5 48%,#e9b25f 53%,#faf2d5 58%,#7e827d 72%,#7e827d 100%);background-size:260% 100%;background-position:120% 0;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;animation:tpf-shine 4.2s cubic-bezier(.4,0,.2,1) infinite}" +
  "@keyframes tpf-shine{0%{background-position:120% 0;filter:drop-shadow(0 0 0 rgba(250,242,213,0))}45%{filter:drop-shadow(0 0 10px rgba(233,178,95,.36))}55%{filter:drop-shadow(0 0 12px rgba(250,242,213,.42))}100%{background-position:-120% 0;filter:drop-shadow(0 0 0 rgba(250,242,213,0))}}" +
  ".tpf-col{min-width:0}" +
  ".tpf-ct{margin:0 0 14px;font-family:var(--font-sans,'Poppins',sans-serif);font-size:10.5px;line-height:14px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#7e827d}" +
  ".tpf-ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px}" +
  ".tpf-a{position:relative;display:inline-flex;align-items:center;gap:7px;padding:2px 0;font-size:14px;line-height:18px;color:#eae6dc;text-decoration:none;" +
  "outline:none;border-radius:2px;transition:color .3s ease}" +
  ".tpf-a>b{font-weight:400;position:relative}" +
  ".tpf-a>b::after{content:'';position:absolute;left:0;right:0;bottom:-2px;height:1px;background:currentColor;transform:scaleX(0);transform-origin:100% 50%;" +
  "transition:transform .45s cubic-bezier(.22,.8,.24,1)}" +
  ".tpf-a:hover,.tpf-a:focus-visible{color:#faf2d5}" +
  ".tpf-a:hover>b::after,.tpf-a:focus-visible>b::after{transform:scaleX(1);transform-origin:0 50%}" +
  ".tpf-a:focus-visible{outline:2px solid #f3efe6;outline-offset:3px}" +
  ".tpf-a[aria-current]{color:#868985}.tpf-a[aria-current]>b::after{transform:scaleX(1);opacity:.6}" +
  ".tpf-badge{display:inline-grid;place-items:center;min-width:18px;height:16px;padding:0 5px;border-radius:8px;background:#262d2b;color:#c7c3b8;font-family:var(--font-mono,monospace);font-size:9.5px;line-height:1;font-weight:500}" +
  ".tpf-copy,.tpf-bottom{transition:opacity .7s ease,transform .7s cubic-bezier(.22,.8,.24,1)}" +
  ".tpf-root:not(.is-in) .tpf-copy,.tpf-root:not(.is-in) .tpf-bottom .tpf-col,.tpf-root:not(.is-in) .tpf-brand{opacity:0;transform:translateY(14px)}" +
  ".tpf-bottom .tpf-col,.tpf-brand{transition:opacity .7s ease,transform .7s cubic-bezier(.22,.8,.24,1);transition-delay:calc(var(--i) * 80ms + 250ms)}" +
  "@container (max-width: 900px){.tpf-copy{grid-template-columns:minmax(0,1fr) minmax(0,46%);padding:36px 24px 0}.tpf-bottom{padding:48px 24px 118px}" +
  ".tpf-ul{gap:4px}.tpf-ct{margin-bottom:10px}}" +
  "@container (max-width: 759px){.tpf-root{--cw:clamp(100px,29cqw,180px)}" +
  ".tpf-card{--cx:var(--ncx);--rest:var(--nrest);--lift:var(--nlift)}.tpf-sticker{--cx:var(--ncx)}" +
  ".tpf-top{min-height:0}.tpf-copy{grid-template-columns:1fr;gap:14px;padding:44px 20px 0}.tpf-note{z-index:7}.tpf-p{max-width:none}" +
  ".tpf-stage{min-height:calc(var(--cw) * 1.5)}.tpf-hand{font-size:max(12px,calc(var(--cw) * .105));line-height:1.38;left:8%;right:4%;top:calc(var(--cw) * .16)}" +
  ".tpf-bottom{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:20px;row-gap:32px;padding:40px 20px 118px}" +
  ".tpf-brand{grid-column:1 / -1;grid-row:auto;min-height:0;gap:22px;order:9}}" +
  "@media (prefers-reduced-motion: reduce){.tpf-card,.tpf-sticker,.tpf-copy,.tpf-bottom .tpf-col,.tpf-brand,.tpf-a>b::after,.tpf-face{transition:none!important}.tpf-tag span:last-child{animation:none!important;background:none;-webkit-text-fill-color:#faf2d5;color:#faf2d5}}"

function Sketch() {
  return (
    <svg viewBox="0 0 200 320" aria-hidden="true">
      {/* Hand-drawn coastal sunset & rolling wave notebook sketch */}
      <g
        fill="none"
        stroke="#efeae0"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity=".88"
      >
        <path d="M22 26 L176 24 L178 134 L24 136 Z" />
        {/* Horizon & rising sun */}
        <path d="M24 94 L177 92" />
        <path d="M74 93 A26 26 0 0 1 126 93" stroke="#e5a952" strokeWidth="2.4" />
        <path d="M100 54 L100 44 M76 62 L69 55 M124 62 L131 55" stroke="#e5a952" strokeWidth="2" />
        {/* Waves */}
        <path d="M36 108 C52 102 64 114 82 108 C98 102 114 114 132 108 C146 104 156 112 166 108" />
        <path d="M44 122 C62 116 76 128 96 122 C114 116 128 126 154 121" opacity=".7" />
        {/* Arrow down to beach list */}
        <path d="M100 144 C98 164 102 178 98 196 M90 186 L98 198 L107 187" />
      </g>
      <ellipse
        cx="68"
        cy="236"
        rx="48"
        ry="23"
        fill="none"
        stroke="#efeae0"
        strokeWidth="2"
        transform="rotate(-5 68 236)"
        opacity=".9"
      />
      <ellipse
        cx="148"
        cy="228"
        rx="34"
        ry="19"
        fill="none"
        stroke="#bc4736"
        strokeWidth="2"
        transform="rotate(4 148 228)"
        opacity=".9"
      />
      <g fontFamily="var(--font-hand,'Caveat',cursive)" fill="#f1ede4">
        <text x="34" y="242" fontSize="22" transform="rotate(-5 68 236)">
          Balangan
        </text>
        <text x="128" y="234" fontSize="18" opacity=".82">
          35mm
        </text>
        <text x="110" y="168" fontSize="16" opacity=".82">
          ombak
        </text>
        <text x="26" y="294" fontSize="22" transform="rotate(-3 26 294)">
          satu rol lagi →
        </text>
      </g>
    </svg>
  )
}

function Sticker() {
  const cup =
    'M40 46 L104 46 L97 118 C96 126 90 130 82 130 L62 130 C54 130 48 126 47 118 Z'
  return (
    <svg viewBox="0 0 150 150" aria-hidden="true">
      <g
        stroke="#fff"
        strokeWidth="14"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="#fff"
      >
        <path d={cup} />
        <path d="M104 62 C122 60 124 92 101 96" fill="none" />
        <path d="M14 84 L64 70 L74 108 L24 122 Z" />
        <path
          d="M64 32 C58 24 68 18 62 8 M84 32 C78 24 88 18 82 8"
          fill="none"
        />
      </g>
      <g
        stroke="#141817"
        strokeWidth="3.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d={cup} fill="#f7f4ee" />
        <path d="M40 46 C56 52 88 52 104 46" fill="none" />
        <path d="M104 62 C122 60 124 92 101 96" fill="none" />
        <circle cx="64" cy="70" r="3.6" fill="#141817" />
        <circle cx="86" cy="70" r="3.6" fill="#141817" />
        <path d="M66 84 C72 92 80 92 86 84" fill="none" />
        <path
          d="M64 32 C58 24 68 18 62 8 M84 32 C78 24 88 18 82 8"
          fill="none"
          strokeWidth="2.6"
        />
        <path d="M14 84 L64 70 L74 108 L24 122 Z" fill="#fff" />
        <path d="M14 84 L46 100 L64 70" fill="none" />
        <path d="M54 80 C60 74 70 76 70 84" fill="none" />
        <path d="M22 96 C28 90 36 92 36 100" fill="none" />
      </g>
      <circle cx="58" cy="90" r="4.6" fill="#bc4736" />
    </svg>
  )
}

export default function TuckPileFooter({
  headline = ['Duduk dulu sebentar.', 'Ombak belum surut.'],
  intro = 'Sebagian besar cerita di sini dimulai dari satu rol film 35mm, pasir yang ikut pulang di tas, dan rencana mampir sebentar yang selalu berakhir sampai matahari turun. Arahkan kursor atau klik foto di bawah untuk mengangkatnya.',
  photos = DEFAULT_PHOTOS,
  note = ['Rafii', 'Jurnal pantai · WIB', 'Angkat kartu ini,', 'ada pesan kecil'],
  email = 'rafii.pantai@gmail.com',
  columns = DEFAULT_COLUMNS,
  tagline = ['Pasir di tas.', 'Satu rol foto.', 'Sampai pantai berikutnya.'],
  height = '86svh',
  className,
  style,
}: TuckPileFooterProps) {
  const root = useRef<HTMLElement | null>(null)
  const stage = useRef<HTMLDivElement | null>(null)
  const cards = useRef<(HTMLElement | null)[]>([])
  const [inView, setInView] = useState(false)
  const [arriving, setArriving] = useState(true)
  const [hover, setHover] = useState<number | null>(null)
  const [focus, setFocus] = useState<number | null>(null)
  const [pinned, setPinned] = useState<number | null>(null)
  const [settling, setSettling] = useState<number[]>([])
  const timers = useRef<Map<number, number>>(new Map())

  useEffect(() => {
    const el = root.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || typeof IntersectionObserver === 'undefined') {
      const id = window.requestAnimationFrame(() => {
        setInView(true)
        setArriving(false)
      })
      return () => window.cancelAnimationFrame(id)
    }

    let t = 0
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setInView(true)
          io.disconnect()
          t = window.setTimeout(() => setArriving(false), 1500)
        }
      },
      { threshold: 0.18 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      window.clearTimeout(t)
    }
  }, [])

  useEffect(() => {
    const map = timers.current
    return () => map.forEach((t) => window.clearTimeout(t))
  }, [])

  const isUp = (i: number) =>
    inView && (hover === i || focus === i || pinned === i)

  const markSettlingIfDropping = (
    i: number,
    nextHover: number | null,
    nextFocus: number | null,
    nextPinned: number | null,
  ) => {
    const stillUp =
      inView && (nextHover === i || nextFocus === i || nextPinned === i)
    if (stillUp) {
      const old = timers.current.get(i)
      if (old) window.clearTimeout(old)
      timers.current.delete(i)
      setSettling((s) => (s.includes(i) ? s.filter((x) => x !== i) : s))
      return
    }
    setSettling((s) => (s.includes(i) ? s : [...s, i]))
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const old = timers.current.get(i)
      if (old) window.clearTimeout(old)
      timers.current.set(
        i,
        window.setTimeout(() => {
          setSettling((s) => s.filter((x) => x !== i))
          timers.current.delete(i)
        }, 60),
      )
    }
  }

  const resetLean = (i: number) => {
    const el = cards.current[i]
    if (el) {
      el.style.setProperty('--tilt', '0deg')
      el.style.setProperty('--shift', '0px')
    }
  }

  const onMove = (e: RPointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const i = hover ?? pinned
    if (i == null) return
    const el = cards.current[i]
    if (!el) return
    const r = el.getBoundingClientRect()
    const cw = el.offsetWidth
    const { tilt, shift } = leanFor(
      (e.clientX - (r.left + r.width / 2)) / cw,
      cw,
    )
    el.style.setProperty('--tilt', tilt.toFixed(2) + 'deg')
    el.style.setProperty('--shift', shift.toFixed(1) + 'px')
  }

  const enter = (i: number) => (e: RPointerEvent) => {
    if (e.pointerType !== 'mouse') return
    resetLean(i)
    setHover(i)
    markSettlingIfDropping(i, i, focus, pinned)
  }

  const leave = (i: number) => (e: RPointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const nextH = hover === i ? null : hover
    setHover(nextH)
    markSettlingIfDropping(i, nextH, focus, pinned)
  }

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (!href.startsWith('#')) return
    e.preventDefault()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (href === '#' || href === '#beranda') {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
      return
    }
    const target = document.getElementById(href.slice(1))
    if (!target) return
    const top = target.getBoundingClientRect().top + window.scrollY
    window.scrollTo({
      top: Math.max(0, top),
      behavior: reduce ? 'auto' : 'smooth',
    })
  }

  const noteIndex = PILE.findIndex((c) => c.kind === 'note')
  const noteUp = isUp(noteIndex)
  const rootCls = [
    'tpf-root',
    inView ? 'is-in' : '',
    inView && arriving ? 'is-intro' : '',
    className || '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <footer
      ref={root}
      className={rootCls}
      style={{
        minHeight: height,
        background: '#141817',
        color: '#f3efe6',
        ...style,
      }}
      aria-label="Penutup situs"
    >
      <style>{CSS}</style>

      <div className="tpf-top">
        <div className="tpf-copy">
          <h2 className="tpf-h">
            <span>{headline[0]}</span>
            <span>{headline[1]}</span>
          </h2>
          <p className="tpf-p">{intro}</p>
        </div>

        <div className="tpf-stage" ref={stage} onPointerMove={onMove}>
          {PILE.map((c, i) => {
            const vars = {
              '--wcx': c.cx,
              '--ncx': c.ncx,
              '--wrest': c.rest,
              '--nrest': c.nrest,
              '--wlift': c.lift,
              '--nlift': c.nlift,
              '--rr': c.rr,
              '--lr': c.lr,
              '--dx': c.dx,
              '--z': c.z,
              '--i': i,
            } as CSSProperties
            const up = isUp(i)
            const cls = [
              'tpf-card',
              'tpf-' + c.kind,
              up ? 'is-up' : '',
              !up && settling.includes(i) ? 'is-settling' : '',
            ]
              .filter(Boolean)
              .join(' ')
            const ph = c.kind === 'photo' ? photos[c.photo ?? 0] : null
            const label =
              c.kind === 'note'
                ? 'Catatan: ' + note.join(', ')
                : c.kind === 'sketch'
                  ? 'Sketsa kapur matahari terbenam dan ombak pantai'
                  : ph
                    ? ph.alt
                    : 'Foto pantai'

            return (
              <button
                key={c.id}
                type="button"
                ref={(el) => {
                  cards.current[i] = el
                }}
                className={cls}
                style={vars}
                aria-pressed={pinned === i}
                aria-label={label}
                onPointerEnter={enter(i)}
                onPointerLeave={leave(i)}
                onFocus={() => {
                  resetLean(i)
                  setFocus(i)
                  markSettlingIfDropping(i, hover, i, pinned)
                }}
                onBlur={() => {
                  const nextF = focus === i ? null : focus
                  setFocus(nextF)
                  markSettlingIfDropping(i, hover, nextF, pinned)
                }}
                onClick={() => {
                  const nextP = nextPin(pinned, i)
                  resetLean(i)
                  setPinned(nextP)
                  markSettlingIfDropping(i, hover, focus, nextP)
                }}
                onTransitionEnd={(e) => {
                  if (
                    e.target === e.currentTarget &&
                    e.propertyName === 'transform' &&
                    !e.currentTarget.classList.contains('is-up')
                  ) {
                    setSettling((s) =>
                      s.includes(i) ? s.filter((x) => x !== i) : s,
                    )
                  }
                }}
              >
                <span className="tpf-face">
                  {c.kind === 'photo' && ph ? (
                    <img
                      className="tpf-img"
                      src={ph.src}
                      alt=""
                      width={420}
                      height={672}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      style={{
                        maxWidth: 'none',
                        objectPosition: ph.position || '50% 50%',
                      }}
                    />
                  ) : null}
                  {c.kind === 'note' ? (
                    <>
                      <span className="tpf-holes" aria-hidden="true">
                        {Array.from({ length: 9 }, (_, k) => (
                          <i key={k} />
                        ))}
                      </span>
                      <span className="tpf-hand" aria-hidden="true">
                        {note.map((l, k) => (
                          <span key={k}>{l}</span>
                        ))}
                      </span>
                    </>
                  ) : null}
                  {c.kind === 'sketch' ? <Sketch /> : null}
                </span>
              </button>
            )
          })}

          <a
            className={'tpf-sticker' + (noteUp ? ' is-up' : '')}
            style={
              {
                '--wcx': PILE[noteIndex].cx,
                '--ncx': PILE[noteIndex].ncx,
              } as CSSProperties
            }
            href={'mailto:' + email}
            aria-label={'Kirim email ke ' + email}
            tabIndex={noteUp ? 0 : -1}
            onPointerEnter={enter(noteIndex)}
            onPointerLeave={leave(noteIndex)}
            onFocus={() => setFocus(noteIndex)}
            onBlur={() => setFocus((f) => (f === noteIndex ? null : f))}
          >
            <Sticker />
          </a>
        </div>
      </div>

      <div className="tpf-bottom">
        <div className="tpf-brand" style={{ '--i': 0 } as CSSProperties}>
          <a
            className="tpf-mark"
            href="#beranda"
            onClick={(e) => handleLinkClick(e, '#beranda')}
            aria-label="Kembali ke atas"
          >
            <img src="/images/logo.png" alt="Logo" />
          </a>
          <p className="tpf-tag">
            <span>{tagline[0]}</span>
            <span>{tagline[1]}</span>
            <span>{tagline[2]}</span>
          </p>
        </div>

        {columns.map((col, ci) => (
          <nav
            className="tpf-col"
            key={col.title}
            aria-label={col.title}
            style={{ '--i': ci + 1 } as CSSProperties}
          >
            <p className="tpf-ct">{col.title}</p>
            <ul className="tpf-ul">
              {col.links.map((l) => (
                <li key={l.label}>
                  <a
                    className="tpf-a"
                    href={l.href}
                    onClick={(e) => handleLinkClick(e, l.href)}
                    aria-current={l.current ? 'page' : undefined}
                    {...(l.href.startsWith('http')
                      ? { target: '_blank', rel: 'noreferrer noopener' }
                      : {})}
                  >
                    <b>{l.label}</b>
                    {l.badge ? <span className="tpf-badge">{l.badge}</span> : null}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  )
}
