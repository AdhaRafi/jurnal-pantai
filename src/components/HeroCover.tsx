import { ArrowDown } from 'lucide-react'
import { HERO_BANDS } from '../data/journal'

interface HeroCoverProps {
  onOpenAlbum: () => void
}

export function HeroCover({ onOpenAlbum }: HeroCoverProps) {
  return (
    <header
      id="beranda"
      className="relative flex h-svh min-h-[600px] w-full flex-col overflow-hidden bg-[#1a1816]"
    >
      {/* Main full-bleed album cover canvas filling 100% of the initial viewport */}
      <div className="relative flex-1 w-full overflow-hidden">
        {/* Background sunset beach silhouette photograph anchored cleanly at bottom so silhouette is never cropped */}
        <div
          data-hero-bg
          className="absolute inset-x-0 -top-[8%] bottom-0 will-change-transform"
        >
          <img
            src="/images/hero-sunset.jpg?v=3"
            alt="Siluet menghadap laut senja dengan tebing pantai di sisi kanan"
            className="h-full w-full object-cover object-bottom brightness-[0.92] contrast-[1.03]"
            fetchPriority="high"
          />
        </div>

        {/* Six translucent vertical color bands matching the Figma cover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex overflow-hidden"
        >
          {HERO_BANDS.map((band) => (
            <div
              key={band.id}
              data-hero-band
              data-shift={band.parallaxShift}
              style={{ width: band.width }}
              className="h-[116%] -mt-[6%] will-change-transform"
            >
              <div
                data-hero-band-inner
                style={{ backgroundColor: band.overlayBg }}
                className="h-full w-full origin-top will-change-transform"
              />
            </div>
          ))}
        </div>

        {/* Soft bottom vignette so bottom typography stays crisp on all viewports */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-black/15"
        />

        {/* Subtle analog film grain over hero */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,248,230,0.22) 0.6px, transparent 0.6px)',
            backgroundSize: '3px 3px',
          }}
        />

        {/* Foreground content layer */}
        <div className="relative z-10 mx-auto flex h-full max-w-[1360px] flex-col justify-between px-6 pb-9 pt-14 sm:px-10 md:px-14 md:pb-12">
          {/* Top spacer for balanced vertical optical center */}
          <div className="h-4" aria-hidden="true" />

          {/* Center layered editorial display typography — positioned in the sunset sky along the person's gaze */}
          <div
            data-hero-title
            className="relative mx-auto flex w-full max-w-[1160px] -translate-y-5 items-center justify-center py-6 text-center select-none will-change-transform sm:-translate-y-9 md:-translate-y-11"
          >
            <h1 className="relative inline-grid place-items-center">
              {/* Condensed bold cream backdrop letters */}
              <span
                data-hero-display
                className="relative z-10 col-start-1 row-start-1 font-display font-black italic uppercase leading-[0.88] tracking-[-0.02em] text-[#FAF3DC] drop-shadow-[0_6px_26px_rgba(18,12,8,0.34)] text-[clamp(3.3rem,10.8vw,9.4rem)] whitespace-nowrap"
              >
                MAIN KE PANTAI!
              </span>

              {/* Calligraphic terracotta script overlay with crisp cream stroke */}
              <span
                data-hero-script
                className="hero-script relative z-20 col-start-1 row-start-1 -rotate-[2.5deg] translate-y-[4%] px-3 py-4 font-script font-normal leading-none text-[clamp(3.4rem,10.5vw,9.1rem)] whitespace-nowrap"
              >
                Nge Pantai Yuk!
              </span>
            </h1>
          </div>

          {/* Bottom row: Author credit left, year + Buka album CTA right */}
          <div className="flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
            <div data-hero-meta className="max-w-[360px] text-[#FAF4E6]">
              <p className="text-[1.45rem] leading-tight tracking-[-0.015em] sm:text-[1.7rem]">
                <span className="font-normal text-[#FAF4E6]/95">Made By </span>
                <span className="font-bold italic text-[#FFF9E8]">Rafi</span>
              </p>
              <p className="mt-2.5 text-[0.9rem] leading-[1.55] text-[#FAF4E6]/88 sm:text-[0.95rem]">
                Aku suka pulang dari pantai dengan dua hal:
                <br />
                pasir di tas dan satu rol foto. Ini ceritanya.
              </p>
            </div>

            <div
              data-hero-meta
              className="flex flex-col items-start gap-3 sm:items-end"
            >
              <span className="font-mono text-[0.78rem] tracking-[0.18em] text-[#FAF4E6]/90">
                2026 / 2027
              </span>
              <button
                type="button"
                onClick={onOpenAlbum}
                className="group inline-flex items-center gap-3 rounded-[2px] bg-cream px-6 py-3.5 text-[0.9rem] font-medium tracking-[0.01em] text-ink shadow-[0_8px_24px_rgba(0,0,0,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#FFF8DF] active:translate-y-0"
              >
                <span>Buka album</span>
                <ArrowDown
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-1"
                  strokeWidth={1.8}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pita warna: thin 6-color solid divider stripe mirroring the hero bands */}
      <div
        data-pita-warna
        aria-hidden="true"
        className="flex h-[5px] w-full shrink-0 origin-left overflow-hidden"
      >
        {HERO_BANDS.map((band) => (
          <div
            key={band.id}
            style={{ width: band.width, backgroundColor: band.ribbonBg }}
            className="h-full"
          />
        ))}
      </div>
    </header>
  )
}
