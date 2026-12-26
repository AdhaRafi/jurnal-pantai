import { ArrowUpRight } from 'lucide-react'
import { BEACH_TRIPS, type BeachTrip } from '../data/journal'

interface TripsSectionProps {
  onSelectTrip: (trip: BeachTrip) => void
}

export function TripsSection({ onSelectTrip }: TripsSectionProps) {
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
          <h2
            id="heading-jejak-pantai"
            className="font-sans font-semibold leading-[1.08] tracking-[-0.03em] text-ink text-[clamp(2.1rem,4vw,3.1rem)]"
          >
            Jejak pantai
          </h2>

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

        {/* 3-Column Destination Card Grid matching Figma */}
        <div className="mt-9 grid grid-cols-1 gap-x-7 gap-y-11 md:mt-11 md:grid-cols-3">
          {BEACH_TRIPS.map((trip) => (
            <article key={trip.slug} data-trip-card className="group">
              <button
                type="button"
                onClick={() => onSelectTrip(trip)}
                className="block w-full text-left focus-visible:outline-terracotta"
              >
                {/* Landscape photograph */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink/8">
                  <img
                    src={trip.image}
                    alt={trip.alt}
                    loading="lazy"
                    data-trip-img
                    className="film-photo h-full w-full object-cover will-change-transform group-hover:scale-[1.04]"
                  />
                </div>

                {/* Metadata row: REGION left (terracotta), DATE right (mono) */}
                <div className="mt-4 flex items-center justify-between gap-3 font-mono text-[0.7rem] tracking-[0.14em] uppercase">
                  <span className="text-terracotta">{trip.region}</span>
                  <span className="text-ink/70">{trip.dateLabel}</span>
                </div>

                {/* Serif Title + Diagonal Arrow */}
                <div className="mt-2 flex items-center justify-between gap-3">
                  <h3 className="font-sans font-semibold leading-tight tracking-[-0.02em] text-ink text-[1.45rem] transition-colors duration-200 group-hover:text-terracotta sm:text-[1.6rem]">
                    {trip.name}
                  </h3>
                  <ArrowUpRight
                    className="h-5 w-5 shrink-0 text-ink/75 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-terracotta"
                    strokeWidth={1.5}
                  />
                </div>

                {/* 2-line Indonesian diary excerpt */}
                <p className="mt-2.5 text-[0.9rem] leading-[1.6] text-ink-soft">
                  {trip.excerpt}
                </p>
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
