import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { FILM_FRAMES, type FilmFrame } from '../data/journal'

interface FilmRollSectionProps {
  onSelectFrame: (frame: FilmFrame) => void
}

type LocationFilter = 'all' | 'balangan' | 'tanjung-aan' | 'wediombo'

const FILTER_OPTIONS: { value: LocationFilter; label: string; count: string }[] = [
  { value: 'all', label: 'Semua rol', count: '07' },
  { value: 'balangan', label: 'Balangan', count: '03' },
  { value: 'tanjung-aan', label: 'Tanjung Aan', count: '03' },
  { value: 'wediombo', label: 'Wediombo', count: '01' },
]

function FilmCard({
  frame,
  onSelect,
}: {
  frame: FilmFrame
  onSelect: (frame: FilmFrame) => void
}) {
  return (
    <article data-film-card className="group">
      <button
        type="button"
        onClick={() => onSelect(frame)}
        className="block w-full text-left focus-visible:outline-terracotta"
        aria-label={`Buka foto ${frame.number} ${frame.location} (${frame.code})`}
      >
        <div
          className={`relative w-full overflow-hidden bg-ink/8 ${frame.aspectClass}`}
        >
          <img
            src={frame.image}
            alt={frame.alt}
            loading="lazy"
            className="film-photo h-full w-full object-cover will-change-transform group-hover:scale-[1.035]"
          />

          {/* Subtle analog lens edge vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 shadow-[inset_0_0_26px_rgba(24,18,12,0.16)]"
          />

          {/* Quartz camera LED date stamp */}
          {!frame.hasBuiltInDateStamp && (
            <span
              aria-hidden="true"
              className="quartz-stamp pointer-events-none absolute bottom-3 right-3.5 select-none text-[0.78rem] sm:text-[0.86rem] transition-opacity duration-300 group-hover:opacity-100 opacity-92"
            >
              {frame.dateStamp}
            </span>
          )}
        </div>

        {/* Film frame metadata strip matching Figma: 01  /  BALANGAN     01A */}
        <div className="mt-2.5 flex items-center justify-between font-mono text-[0.68rem] tracking-[0.14em] text-ink/75 transition-colors duration-200 group-hover:text-terracotta">
          <span className="inline-flex items-center gap-2.5">
            <span>{frame.number}</span>
            <span className="text-ink/35">/</span>
            <span className="uppercase">{frame.location}</span>
          </span>
          <span className="text-ink/60 group-hover:text-terracotta">
            {frame.code}
          </span>
        </div>
      </button>
    </article>
  )
}

export function FilmRollSection({ onSelectFrame }: FilmRollSectionProps) {
  const [showFilters, setShowFilters] = useState(false)
  const [filter, setFilter] = useState<LocationFilter>('all')

  const isFiltered = filter !== 'all'
  const filteredFrames = isFiltered
    ? FILM_FRAMES.filter((f) => f.tripSlug === filter)
    : FILM_FRAMES

  const col1 = FILM_FRAMES.filter((f) => f.column === 1)
  const col2 = FILM_FRAMES.filter((f) => f.column === 2)
  const col3 = FILM_FRAMES.filter((f) => f.column === 3)

  return (
    <section
      id="galeri"
      aria-labelledby="heading-satu-rol"
      className="paper-grain relative bg-paper py-16 sm:py-20 md:py-24"
    >
      <div className="relative z-10 mx-auto max-w-[1360px] px-6 sm:px-10 md:px-14">
        {/* Section Header */}
        <div
          data-section-header
          className="flex flex-wrap items-end justify-between gap-4"
        >
          <div className="flex flex-wrap items-baseline gap-3.5 sm:gap-4">
            <h2
              id="heading-satu-rol"
              className="font-sans font-semibold leading-[1.08] tracking-[-0.03em] text-ink text-[clamp(2.1rem,4vw,3.1rem)]"
            >
              Satu rol foto
            </h2>
            <span className="font-mono text-[0.76rem] tracking-[0.14em] text-terracotta">
              ( 01 – 0{filteredFrames.length} )
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className="group inline-flex items-center gap-1.5 text-[0.9rem] font-normal text-ink/90 transition-colors hover:text-terracotta"
            aria-expanded={showFilters}
          >
            <span>{showFilters ? 'Tutup filter' : 'Buka galeri'}</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.6}
            />
          </button>
        </div>

        {/* Optional unobtrusive film contact-sheet location filter when Buka galeri is clicked */}
        {showFilters && (
          <div
            role="tablist"
            aria-label="Filter lokasi foto"
            className="mt-6 flex flex-wrap items-center gap-2 border-y border-ink/10 py-3.5"
          >
            {FILTER_OPTIONS.map((opt) => {
              const active = filter === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(opt.value)}
                  className={`inline-flex items-center gap-2 rounded-[2px] px-3.5 py-1.5 font-mono text-[0.72rem] tracking-[0.1em] uppercase transition-colors ${
                    active
                      ? 'bg-ink text-paper'
                      : 'bg-transparent text-ink/75 hover:bg-ink/6 hover:text-ink'
                  }`}
                >
                  <span>{opt.label}</span>
                  <span className={active ? 'text-cream/85' : 'text-terracotta'}>
                    {opt.count}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {/* Default view: exact 3-column asymmetric masonry from Figma */}
        {!isFiltered ? (
          <div className="mt-9 grid grid-cols-1 gap-x-6 gap-y-9 md:mt-11 md:grid-cols-3 md:items-start">
            {/* Column 1: 01 Balangan (portrait) + 02 Tanjung Aan (landscape) */}
            <div data-masonry-col="1" className="flex flex-col gap-9">
              {col1.map((frame) => (
                <FilmCard
                  key={frame.id}
                  frame={frame}
                  onSelect={onSelectFrame}
                />
              ))}
            </div>

            {/* Column 2: 03 Tanjung Aan + 04 Balangan + 05 Balangan */}
            <div data-masonry-col="2" className="flex flex-col gap-9">
              {col2.map((frame) => (
                <FilmCard
                  key={frame.id}
                  frame={frame}
                  onSelect={onSelectFrame}
                />
              ))}
            </div>

            {/* Column 3: 06 Tanjung Aan + 07 Wediombo (tall vertical) */}
            <div data-masonry-col="3" className="flex flex-col gap-9">
              {col3.map((frame) => (
                <FilmCard
                  key={frame.id}
                  frame={frame}
                  onSelect={onSelectFrame}
                />
              ))}
            </div>
          </div>
        ) : (
          /* Filtered location grid */
          <div className="mt-9 grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 md:mt-11 md:grid-cols-3">
            {filteredFrames.map((frame) => (
              <FilmCard
                key={frame.id}
                frame={frame}
                onSelect={onSelectFrame}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
