import { useEffect } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { FILM_FRAMES, type FilmFrame } from '../data/journal'

interface LightboxModalProps {
  frame: FilmFrame | null
  onClose: () => void
  onSelectFrame: (frame: FilmFrame) => void
}

export function LightboxModal({
  frame,
  onClose,
  onSelectFrame,
}: LightboxModalProps) {
  useEffect(() => {
    if (!frame) return
    const currentIndex = FILM_FRAMES.findIndex((f) => f.id === frame.id)

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowRight') {
        const next = FILM_FRAMES[(currentIndex + 1) % FILM_FRAMES.length]
        onSelectFrame(next)
      } else if (e.key === 'ArrowLeft') {
        const prev =
          FILM_FRAMES[
            (currentIndex - 1 + FILM_FRAMES.length) % FILM_FRAMES.length
          ]
        onSelectFrame(prev)
      }
    }

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [frame, onClose, onSelectFrame])

  if (!frame) return null

  const currentIndex = FILM_FRAMES.findIndex((f) => f.id === frame.id)
  const prevFrame =
    FILM_FRAMES[(currentIndex - 1 + FILM_FRAMES.length) % FILM_FRAMES.length]
  const nextFrame = FILM_FRAMES[(currentIndex + 1) % FILM_FRAMES.length]

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Foto ${frame.number} ${frame.location}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18201F]/88 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92svh] w-full max-w-[980px] flex-col overflow-hidden rounded-[2px] bg-paper shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top darkroom bar */}
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-3 font-mono text-[0.72rem] tracking-[0.14em] text-ink/80">
            <span className="text-terracotta">{frame.code}</span>
            <span className="text-ink/30">/</span>
            <span>{frame.location}</span>
            <span className="hidden text-ink/30 sm:inline">·</span>
            <span className="hidden text-ink-muted sm:inline">
              {frame.filmStock}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup penampil foto"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink/75 transition-colors hover:bg-ink/8 hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Main frame view */}
        <div className="grid grid-cols-1 overflow-y-auto md:grid-cols-12">
          <div className="relative flex items-center justify-center bg-[#1F2423] p-4 sm:p-6 md:col-span-8">
            <div className="relative max-h-[60svh] overflow-hidden">
              <img
                src={frame.image}
                alt={frame.alt}
                className="film-photo max-h-[60svh] w-auto object-contain"
              />
              {!frame.hasBuiltInDateStamp && (
                <span
                  aria-hidden="true"
                  className="quartz-stamp pointer-events-none absolute bottom-3 right-3.5 text-[0.85rem]"
                >
                  {frame.dateStamp}
                </span>
              )}
            </div>

            {/* Prev / Next arrows */}
            <button
              type="button"
              onClick={() => onSelectFrame(prevFrame)}
              aria-label="Foto sebelumnya"
              className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-paper/90 text-ink shadow-md transition-colors hover:bg-cream"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => onSelectFrame(nextFrame)}
              aria-label="Foto berikutnya"
              className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-paper/90 text-ink shadow-md transition-colors hover:bg-cream"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Right editorial metadata & caption */}
          <div className="flex flex-col justify-between gap-6 p-5 sm:p-6 md:col-span-4">
            <div>
              <p className="font-mono text-[0.7rem] tracking-[0.16em] text-terracotta uppercase">
                FRAME {frame.code} · {frame.fullDate}
              </p>
              <h3 className="mt-2 font-sans font-semibold text-[1.6rem] leading-tight tracking-[-0.02em] text-ink">
                {frame.location.charAt(0) +
                  frame.location.slice(1).toLowerCase()}
              </h3>
              <p className="mt-4 text-[0.95rem] font-medium leading-relaxed text-ink">
                {frame.caption}
              </p>
              <p className="mt-2.5 text-[0.88rem] leading-[1.68] text-ink-soft">
                {frame.note}
              </p>
            </div>

            <div className="border-t border-ink/10 pt-4">
              <p className="font-mono text-[0.68rem] tracking-[0.14em] text-ink-muted uppercase">
                Kontak rol (01A – 07A)
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {FILM_FRAMES.map((item) => {
                  const active = item.id === frame.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectFrame(item)}
                      className={`rounded-[2px] px-2.5 py-1 font-mono text-[0.7rem] tracking-[0.08em] transition-colors ${
                        active
                          ? 'bg-terracotta text-paper'
                          : 'bg-sand text-ink/75 hover:bg-ink/10 hover:text-ink'
                      }`}
                    >
                      {item.code}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
