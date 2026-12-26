import { useEffect } from 'react'
import { MapPin, X } from 'lucide-react'
import {
  BEACH_TRIPS,
  FILM_FRAMES,
  type BeachTrip,
  type FilmFrame,
} from '../data/journal'

interface TripModalProps {
  trip: BeachTrip | null
  onClose: () => void
  onSelectTrip: (trip: BeachTrip) => void
  onSelectFrame: (frame: FilmFrame) => void
}

export function TripModal({
  trip,
  onClose,
  onSelectTrip,
  onSelectFrame,
}: TripModalProps) {
  useEffect(() => {
    if (!trip) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [trip, onClose])

  if (!trip) return null

  const relatedFrames = FILM_FRAMES.filter((f) => f.tripSlug === trip.slug)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Catatan perjalanan ${trip.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18201F]/80 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="paper-grain relative flex max-h-[90svh] w-full max-w-[760px] flex-col overflow-hidden rounded-[2px] bg-paper shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar with quick switcher between the 3 beaches */}
        <div className="relative z-10 flex items-center justify-between border-b border-ink/10 px-5 py-3.5 sm:px-7">
          <div className="flex flex-wrap items-center gap-4">
            {BEACH_TRIPS.map((item) => {
              const active = item.slug === trip.slug
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => onSelectTrip(item)}
                  className={`font-mono text-[0.72rem] tracking-[0.12em] uppercase transition-colors ${
                    active
                      ? 'text-terracotta underline underline-offset-4'
                      : 'text-ink/55 hover:text-ink'
                  }`}
                >
                  {item.name}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup catatan perjalanan"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink/75 transition-colors hover:bg-ink/8 hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable editorial content */}
        <div className="relative z-10 overflow-y-auto p-5 sm:p-7">
          <div className="aspect-[16/9] w-full overflow-hidden bg-ink/8">
            <img
              src={trip.image}
              alt={trip.alt}
              className="film-photo h-full w-full object-cover"
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 font-mono text-[0.72rem] tracking-[0.14em] uppercase">
            <span className="text-terracotta">{trip.region}</span>
            <span className="text-ink/70">{trip.dateLabel}</span>
          </div>

          <h3 className="mt-2 font-sans font-semibold text-[1.95rem] leading-tight tracking-[-0.025em] text-ink">
            {trip.name}
          </h3>

          <p className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-[0.72rem] text-ink-muted">
            <MapPin className="h-3.5 w-3.5 text-terracotta" />
            <span>{trip.coordinates}</span>
          </p>

          <div className="mt-5 space-y-3.5 text-[0.95rem] leading-[1.75] text-ink-soft">
            {trip.story.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-ink/10 py-4 sm:grid-cols-2">
            <div>
              <dt className="font-mono text-[0.68rem] tracking-[0.14em] text-ink-muted uppercase">
                Perjalanan
              </dt>
              <dd className="mt-1 text-[0.88rem] text-ink">{trip.companion}</dd>
            </div>
            <div>
              <dt className="font-mono text-[0.68rem] tracking-[0.14em] text-ink-muted uppercase">
                Yang paling diingat
              </dt>
              <dd className="mt-1 text-[0.88rem] text-ink">{trip.highlight}</dd>
            </div>
          </dl>

          {/* Linked analog film frames from this beach */}
          <div className="mt-6">
            <p className="font-mono text-[0.7rem] tracking-[0.14em] text-ink-muted uppercase">
              Frame dari {trip.name} ({relatedFrames.length})
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {relatedFrames.map((frame) => (
                <button
                  key={frame.id}
                  type="button"
                  onClick={() => {
                    onClose()
                    onSelectFrame(frame)
                  }}
                  className="group text-left"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-ink/10">
                    <img
                      src={frame.image}
                      alt={frame.alt}
                      className="film-photo h-full w-full object-cover group-hover:scale-105"
                    />
                  </div>
                  <span className="mt-1.5 block font-mono text-[0.68rem] tracking-[0.12em] text-ink/75 group-hover:text-terracotta">
                    {frame.code} · {frame.dateStamp}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
