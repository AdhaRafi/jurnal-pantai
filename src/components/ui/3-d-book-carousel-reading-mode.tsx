import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react'

export interface Book {
  id: string
  title: string
  region: string
  dateLabel: string
  excerpt: string
  highlight: string
  color: string
  textColor: string
  spineW: number
  h: number
  rotZ?: number
  img?: string
  insideImg?: string
  isMain?: boolean
  tripSlug?: 'tanjung-aan' | 'balangan' | 'wediombo'
}

export interface BookCarousel3DProps {
  books: Book[]
  initialIndex?: number
  onOpenBook?: (index: number, book: Book) => void
  onReadFullTrip?: (book: Book) => void
}

const OPEN_W = 248
const GAP = 14
const smoothstep = (t: number) =>
  t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2

export default function BookCarousel3D({
  books,
  initialIndex = 4,
  onOpenBook,
  onReadFullTrip,
}: BookCarousel3DProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const wrapperRefs = useRef<Array<HTMLDivElement | null>>([])
  const rafRef = useRef<number | null>(null)

  const clampedInitial = Math.max(0, Math.min(books.length - 1, initialIndex))
  const [activeIndex, setActiveIndex] = useState(clampedInitial)
  const [readingIndex, setReadingIndex] = useState<number>(-1)

  const state = useRef({
    target: clampedInitial,
    current: clampedInitial,
    dragging: false,
    moved: false,
    startX: 0,
    scrollStart: 0,
    opened: -1,
    openness: books.map(() => 0),
    lastReportedIndex: clampedInitial,
  })

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const spineWidths = books.map((b) => b.spineW || 42)
    const rotZs = books.map((b) => b.rotZ || 0)

    if (state.current.openness.length !== books.length) {
      state.current.openness = books.map(() => 0)
    }

    function step() {
      const s = state.current
      s.current += (s.target - s.current) * 0.09

      // Tightly packed ("dempet-dempet") cumulative layout expanding smoothly for active book
      const positions: number[] = []
      let left = 0
      for (let i = 0; i < books.length; i++) {
        positions[i] = left
        const diff = i - s.current
        const openness = Math.max(0, 1 - Math.abs(diff))
        const eo = smoothstep(openness)
        const w = spineWidths[i] + eo * (OPEN_W - spineWidths[i])
        const dynamicGap = GAP + eo * 18
        left += w + dynamicGap
      }

      const getCenter = (i: number, prog: number) => {
        const d = i - prog
        const openness = Math.max(0, 1 - Math.abs(d))
        const eo = smoothstep(openness)
        const w = spineWidths[i] + eo * (OPEN_W - spineWidths[i])
        return positions[i] + w / 2
      }

      const prev = Math.max(0, Math.min(books.length - 1, Math.floor(s.current)))
      const next = Math.min(books.length - 1, prev + 1)
      const frac = s.current - prev
      const c1 = getCenter(prev, s.current)
      const c2 = getCenter(next, s.current)
      const cameraX = c1 * (1 - frac) + c2 * frac

      const nearest = Math.max(
        0,
        Math.min(books.length - 1, Math.round(s.current)),
      )
      if (nearest !== s.lastReportedIndex) {
        s.lastReportedIndex = nearest
        setActiveIndex(nearest)
      }

      const maxOpenness = Math.max(...s.openness)

      wrapperRefs.current.forEach((el, i) => {
        if (!el) return
        const diff = i - s.current
        const openness = Math.max(0, 1 - Math.abs(diff))
        const eo = smoothstep(openness)

        let x = positions[i] - cameraX + (1 - eo) * (spineWidths[i] / 2)
        let z = eo * 65
        let y = 0
        const rotateY = (1 - eo) * 90
        const zIndex = Math.round(100 - Math.abs(diff) * 10)
        const scale = 1 + eo * 0.05
        const rotZ = rotZs[i] * (1 - eo)

        // Reading mode lift + cover swing open (snappy ~0.75s settle)
        const targetOpen = s.opened === i ? 1 : 0
        s.openness[i] += (targetOpen - s.openness[i]) * 0.13
        const cOpen = s.openness[i]

        const riseP = Math.min(1, cOpen * 2.2)
        const swingP = Math.max(0, (cOpen - 0.22) / 0.78)
        const easeRise = smoothstep(riseP)
        const easeSwing = smoothstep(swingP)

        if (s.opened === i || cOpen > 0.01) {
          // Bring the opened book cleanly forward above the shelf so neither page ever intersects neighbors
          x += easeSwing * (OPEN_W * 0.48)
          z += easeRise * 240
          y += easeRise * -32
          el.style.opacity = '1'
        } else if (maxOpenness > 0.005) {
          // Gently push non-opened neighboring spines back & dim them in 3D space during Reading Mode
          const recede = smoothstep(Math.min(1, maxOpenness * 1.4))
          z -= recede * 220
          el.style.opacity = String((1 - recede * 0.72).toFixed(3))
        } else {
          el.style.opacity = '1'
        }

        el.style.zIndex = String(s.opened === i ? 220 : zIndex)
        el.style.transform = `translateX(${x.toFixed(2)}px) translateY(${y.toFixed(2)}px) translateZ(${z.toFixed(2)}px) scale(${scale.toFixed(4)}) rotateZ(${rotZ.toFixed(2)}deg)`

        const inner = el.querySelector<HTMLElement>('.bc-book')
        if (inner) inner.style.transform = `rotateY(${rotateY.toFixed(2)}deg)`

        const hinge = el.querySelector<HTMLElement>('.bc-hinge')
        if (hinge) {
          hinge.style.transform = `translateZ(${spineWidths[i] / 2}px) rotateY(${(easeSwing * -166).toFixed(2)}deg)`
        }

        const spine = el.querySelector<HTMLElement>('.bc-spine')
        if (spine) {
          spine.style.filter = `brightness(${(0.72 + eo * 0.28).toFixed(3)})`
        }
      })

      if (progressRef.current) {
        const denom = Math.max(1, books.length - 1)
        progressRef.current.style.width = `${(s.current / denom) * 100}%`
      }

      rafRef.current = requestAnimationFrame(step)
    }

    rafRef.current = requestAnimationFrame(step)

    const clamp = (v: number) => Math.max(0, Math.min(v, books.length - 1))

    // Scoped horizontal trackpad scroll only (never hijacks vertical page scroll!)
    const onWheel = (e: WheelEvent) => {
      if (state.current.opened !== -1) return
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 4) {
        e.preventDefault()
        state.current.target = clamp(
          state.current.target + Math.sign(e.deltaX) * 0.35,
        )
      }
    }

    const onPointerDown = (e: PointerEvent) => {
      if (state.current.opened !== -1) return
      state.current.dragging = true
      state.current.moved = false
      state.current.startX = e.clientX
      state.current.scrollStart = state.current.target
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!state.current.dragging || state.current.opened !== -1) return
      const delta = e.clientX - state.current.startX
      if (Math.abs(delta) > 6) state.current.moved = true
      state.current.target = clamp(state.current.scrollStart + delta * -0.012)
    }

    const onPointerUp = () => {
      state.current.dragging = false
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && state.current.opened !== -1) {
        state.current.opened = -1
        setReadingIndex(-1)
      }
    }

    stage.addEventListener('wheel', onWheel, { passive: false })
    stage.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    window.addEventListener('keydown', onKeyDown)

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      stage.removeEventListener('wheel', onWheel)
      stage.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [books])

  const reading = readingIndex !== -1
  const activeBook = books[activeIndex] ?? books[0]

  function focusBook(i: number, openIfAlreadyCentered = false) {
    const s = state.current
    if (s.moved) {
      s.moved = false
      return
    }
    if (Math.round(s.current) === i && openIfAlreadyCentered) {
      const nextOpen = s.opened === i ? -1 : i
      s.opened = nextOpen
      setReadingIndex(nextOpen)
      if (nextOpen !== -1) onOpenBook?.(i, books[i])
    } else {
      s.opened = -1
      setReadingIndex(-1)
      s.target = i
    }
  }

  function toggleCurrentReading() {
    const s = state.current
    const idx = Math.round(s.current)
    const nextOpen = s.opened === idx ? -1 : idx
    s.opened = nextOpen
    setReadingIndex(nextOpen)
    if (nextOpen !== -1) onOpenBook?.(idx, books[idx])
  }

  function closeReading() {
    state.current.opened = -1
    setReadingIndex(-1)
  }

  function stepBook(delta: number) {
    const s = state.current
    const next = Math.max(0, Math.min(books.length - 1, Math.round(s.target) + delta))
    s.opened = -1
    setReadingIndex(-1)
    s.target = next
  }

  return (
    <div className="bc-shell">
      <style>{CSS}</style>

      {/* Top shelf title & active beach subtitle */}
      <div className="bc-top-bar">
        <div className={`bc-header-copy ${reading ? 'is-reading' : ''}`}>
          <p className="bc-eyebrow">
            {activeBook.region} · {activeBook.dateLabel}
          </p>
          <h3 className="bc-title">{activeBook.title}</h3>
        </div>

        <div className="bc-controls">
          {reading ? (
            <button
              type="button"
              onClick={closeReading}
              className="bc-pill-btn is-dark"
              aria-label="Tutup buku"
            >
              <X className="h-3.5 w-3.5" />
              <span>Tutup buku</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => stepBook(-1)}
                disabled={activeIndex === 0}
                aria-label="Buku pantai sebelumnya"
                className="bc-icon-btn"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => stepBook(1)}
                disabled={activeIndex === books.length - 1}
                aria-label="Buku pantai berikutnya"
                className="bc-icon-btn"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={toggleCurrentReading}
                className="bc-pill-btn is-accent"
              >
                <span>Buka buku</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Interactive 3D Bookshelf Stage */}
      <div ref={stageRef} className="bc-scene">
        <div className="bc-track">
          {books.map((b, i) => {
            const sW = b.spineW || 42
            const isOpened = readingIndex === i
            return (
              <div
                key={b.id}
                ref={(el) => {
                  wrapperRefs.current[i] = el
                }}
                className="bc-wrapper"
                onClick={() => focusBook(i, true)}
                role="button"
                tabIndex={0}
                aria-label={`Buku pantai ${b.title}${isOpened ? ' (terbuka)' : ''}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    focusBook(i, true)
                  }
                }}
              >
                <div className="bc-book" style={{ height: `${b.h}px` }}>
                  {/* Front hinge (cover + inside scrapbook left page) */}
                  <div
                    className="bc-hinge"
                    style={{ transform: `translateZ(${sW / 2}px)` }}
                  >
                    <div
                      className="bc-face bc-front"
                      style={{ width: OPEN_W, background: b.color }}
                    >
                      <div className="bc-overlay" />
                      {b.img ? (
                        <div className="bc-cover-wrap">
                          <img
                            src={b.img}
                            alt={b.title}
                            draggable={false}
                            className="bc-cover-img"
                          />
                          <div className="bc-cover-gradient" />
                          <div className="bc-cover-badge">
                            <span>{b.region}</span>
                            <strong>{b.title}</strong>
                          </div>
                        </div>
                      ) : (
                        <div
                          className="bc-cover-text"
                          style={{ color: b.textColor }}
                        >
                          {b.title}
                        </div>
                      )}
                    </div>

                    {/* Inside left cover: taped analog Polaroid scrapbook page */}
                    <div className="bc-face bc-inside" style={{ width: OPEN_W }}>
                      <div className="bc-scrap-left">
                        <span className="bc-tape bc-tape-tl" aria-hidden="true" />
                        <span className="bc-tape bc-tape-br" aria-hidden="true" />
                        <div className="bc-polaroid">
                          <img
                            src={b.insideImg ?? b.img}
                            alt={b.title}
                            draggable={false}
                            className="bc-polaroid-img"
                          />
                          <span className="bc-polaroid-cap">
                            {b.title} · {b.dateLabel}
                          </span>
                        </div>
                        <span className="bc-scrap-note">{b.highlight}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right reading page */}
                  <div
                    className="bc-face bc-page"
                    style={{ transform: `translateZ(${sW / 2 - 1}px)` }}
                  >
                    <div className="bc-page-inner">
                      <div className="bc-page-eyebrow">{b.region}</div>
                      <h4 className="bc-page-title">{b.title}</h4>
                      <div className="bc-page-rule" />
                      <p className="bc-page-excerpt">{b.excerpt}</p>
                      <span className="bc-page-date">{b.dateLabel}</span>
                      {onReadFullTrip && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            onReadFullTrip(b)
                          }}
                          className="bc-page-cta"
                        >
                          <span>Detail perjalanan</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div
                    className="bc-face bc-back"
                    style={{
                      width: OPEN_W,
                      background: b.color,
                      transform: `rotateY(180deg) translateZ(${sW / 2}px)`,
                    }}
                  />

                  {/* Spine with vertical beach name */}
                  <div
                    className="bc-face bc-spine"
                    style={{
                      width: sW,
                      left: -sW / 2,
                      background: b.color,
                    }}
                  >
                    <div
                      className="bc-spine-text"
                      style={{ color: b.textColor }}
                    >
                      <span>{b.title}</span>
                    </div>
                  </div>

                  <div
                    className="bc-face bc-pages bc-pages-right"
                    style={{ width: sW, left: OPEN_W - sW / 2 }}
                  />
                  <div
                    className="bc-face bc-pages bc-pages-top"
                    style={{ height: sW, top: -sW / 2 }}
                  />
                  <div
                    className="bc-face bc-pages bc-pages-bottom"
                    style={{ height: sW, bottom: -sW / 2 }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Bottom progress bar & hint */}
      <div className="bc-footer-meta">
        <div className="bc-progress">
          <div ref={progressRef} className="bc-progress-bar" />
        </div>
        <p className="bc-hint">
          {reading
            ? 'Klik buku lagi atau tombol Tutup buku untuk kembali ke rak'
            : 'Geser rak atau klik punggung buku pantai · klik buku di tengah untuk membuka isi'}
        </p>
      </div>
    </div>
  )
}

const CSS = `
.bc-shell {
  position: relative;
  width: 100%;
  user-select: none;
  font-family: var(--font-sans, 'Poppins', sans-serif);
}

.bc-top-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 8px;
}

.bc-header-copy {
  transition: opacity 0.35s ease, transform 0.35s ease;
}

.bc-eyebrow {
  font-family: var(--font-mono, monospace);
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #BC4736;
  margin: 0;
}

.bc-title {
  font-family: var(--font-sans, 'Poppins', sans-serif);
  font-size: clamp(1.35rem, 2.2vw, 1.85rem);
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #22302E;
  margin: 2px 0 0;
}

.bc-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.bc-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 9999px;
  border: 1px solid rgba(34, 48, 46, 0.18);
  background: rgba(244, 241, 234, 0.8);
  color: #22302E;
  transition: border-color 0.2s ease, color 0.2s ease, opacity 0.2s ease;
}
.bc-icon-btn:hover:not(:disabled) {
  border-color: #BC4736;
  color: #BC4736;
}
.bc-icon-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.bc-pill-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 16px;
  border-radius: 9999px;
  font-size: 13px;
  font-weight: 500;
  transition: background-color 0.25s ease, transform 0.2s ease;
}
.bc-pill-btn.is-accent {
  background: #BC4736;
  color: #F4F1EA;
}
.bc-pill-btn.is-accent:hover {
  background: #A53425;
}
.bc-pill-btn.is-dark {
  background: #22302E;
  color: #F4F1EA;
}
.bc-pill-btn.is-dark:hover {
  background: #BC4736;
}

.bc-scene {
  position: relative;
  width: 100%;
  height: 470px;
  perspective: 2600px;
  overflow: hidden;
  cursor: grab;
  touch-action: pan-y;
}
.bc-scene:active {
  cursor: grabbing;
}

.bc-track {
  position: absolute;
  bottom: 42px;
  left: 50%;
  transform-style: preserve-3d;
  will-change: transform;
}

.bc-wrapper {
  position: absolute;
  bottom: 0;
  transform-style: preserve-3d;
  will-change: transform, opacity;
  pointer-events: none;
  outline: none;
}

.bc-book {
  position: relative;
  width: ${OPEN_W}px;
  transform-style: preserve-3d;
  transform-origin: left center;
  pointer-events: none;
}

.bc-face {
  position: absolute;
  backface-visibility: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  pointer-events: none;
}

.bc-front, .bc-spine, .bc-inside, .bc-page {
  pointer-events: auto;
  cursor: pointer;
}

.bc-hinge {
  position: absolute;
  width: ${OPEN_W}px;
  height: 100%;
  top: 0;
  left: 0;
  transform-origin: left center;
  transform-style: preserve-3d;
  will-change: transform;
}

.bc-front {
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  border-radius: 0 3px 3px 0;
}

.bc-cover-wrap {
  position: relative;
  width: 100%;
  height: 100%;
}

.bc-cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: contrast(0.97) saturate(0.93) sepia(0.08);
}

.bc-cover-gradient {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(16, 22, 21, 0.82) 0%, rgba(16, 22, 21, 0.14) 48%, rgba(16, 22, 21, 0.08) 100%);
}

.bc-cover-badge {
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: 18px;
  display: flex;
  flex-direction: column;
  gap: 3px;
  color: #FAF2D5;
  text-align: left;
}
.bc-cover-badge span {
  font-family: var(--font-mono, monospace);
  font-size: 9px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  opacity: 0.85;
}
.bc-cover-badge strong {
  font-size: 19px;
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.02em;
}

.bc-inside {
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  background: #EFE9DA;
  transform: rotateY(180deg) translateZ(1px);
  background-image: linear-gradient(to left, rgba(24, 20, 14, 0.18) 0%, rgba(24, 20, 14, 0) 14%);
  border-radius: 3px 0 0 3px;
}

.bc-scrap-left {
  position: relative;
  width: 100%;
  height: 100%;
  padding: 20px 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.bc-polaroid {
  position: relative;
  width: 186px;
  background: #FCFBF7;
  padding: 9px 9px 22px;
  box-shadow: 0 8px 20px rgba(24, 20, 14, 0.22);
  transform: rotate(-2.5deg);
}

.bc-polaroid-img {
  width: 100%;
  height: 148px;
  object-fit: cover;
  display: block;
}

.bc-polaroid-cap {
  display: block;
  margin-top: 8px;
  font-family: var(--font-hand, 'Caveat', cursive);
  font-size: 15px;
  color: #22302E;
  text-align: center;
}

.bc-tape {
  position: absolute;
  width: 44px;
  height: 12px;
  background: rgba(226, 74, 48, 0.88);
  z-index: 3;
}
.bc-tape-tl {
  top: 44px;
  left: 20px;
  transform: rotate(-32deg);
}
.bc-tape-br {
  bottom: 98px;
  right: 20px;
  transform: rotate(-30deg);
}

.bc-scrap-note {
  font-family: var(--font-hand, 'Caveat', cursive);
  font-size: 16px;
  line-height: 1.25;
  color: #4E5B58;
  text-align: center;
  max-width: 190px;
}

.bc-page {
  width: ${OPEN_W - 4}px;
  height: calc(100% - 4px);
  top: 2px;
  left: 2px;
  background: #F6F2E7;
  box-sizing: border-box;
  box-shadow: inset 12px 0 18px rgba(28, 22, 16, 0.12);
  border-radius: 1px 3px 3px 1px;
}

.bc-page-inner {
  width: 100%;
  height: 100%;
  padding: 24px 20px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  text-align: left;
}

.bc-page-eyebrow {
  font-family: var(--font-mono, monospace);
  font-size: 9.5px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #BC4736;
  margin-bottom: 6px;
}

.bc-page-title {
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #22302E;
  margin: 0;
  line-height: 1.2;
}

.bc-page-rule {
  width: 28px;
  height: 2px;
  background: #BC4736;
  margin: 12px 0;
}

.bc-page-excerpt {
  font-size: 12px;
  line-height: 1.62;
  color: #4E5B58;
  margin: 0;
}

.bc-page-date {
  margin-top: 14px;
  font-family: var(--font-mono, monospace);
  font-size: 9.5px;
  letter-spacing: 0.12em;
  color: #7C847F;
}

.bc-page-cta {
  margin-top: 14px;
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  border-radius: 9999px;
  background: #22302E;
  color: #FAF2D5;
  font-size: 11px;
  font-weight: 500;
  transition: background-color 0.2s ease;
}
.bc-page-cta:hover {
  background: #BC4736;
}

.bc-overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2;
  background: linear-gradient(to right, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 10%, rgba(0,0,0,0.08) 92%, rgba(0,0,0,0.22) 100%);
}

.bc-cover-text {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  font-size: 18px;
  font-weight: 600;
  text-transform: uppercase;
  text-align: center;
}

.bc-back {
  width: ${OPEN_W}px;
  height: 100%;
  top: 0;
  left: 0;
}

.bc-spine {
  height: 100%;
  top: 0;
  transform: rotateY(-90deg);
  box-shadow: inset 5px 0 10px rgba(255,255,255,0.18), inset -5px 0 10px rgba(0,0,0,0.32);
  border-right: 1px solid rgba(0,0,0,0.12);
}

.bc-spine-text {
  writing-mode: vertical-rl;
  text-orientation: mixed;
  transform: rotate(180deg);
  font-family: var(--font-sans, 'Poppins', sans-serif);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  white-space: nowrap;
  padding: 18px 0;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bc-pages {
  background: #F4EFE3;
  background-image: repeating-linear-gradient(to right, transparent, transparent 2px, rgba(34,48,46,0.06) 2px, rgba(34,48,46,0.06) 3px);
}
.bc-pages-right {
  height: 100%;
  top: 0;
  transform: rotateY(90deg);
}
.bc-pages-top {
  width: ${OPEN_W}px;
  left: 0;
  transform: rotateX(90deg);
  background-image: repeating-linear-gradient(to bottom, transparent, transparent 2px, rgba(34,48,46,0.06) 2px, rgba(34,48,46,0.06) 3px);
}
.bc-pages-bottom {
  width: ${OPEN_W}px;
  left: 0;
  transform: rotateX(-90deg);
  background-image: repeating-linear-gradient(to bottom, transparent, transparent 2px, rgba(34,48,46,0.06) 2px, rgba(34,48,46,0.06) 3px);
  box-shadow: 0 10px 26px 4px rgba(34, 48, 46, 0.22);
}

.bc-footer-meta {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin-top: 4px;
}

.bc-progress {
  width: 180px;
  height: 2px;
  background: rgba(34, 48, 46, 0.14);
  border-radius: 9999px;
  overflow: hidden;
}

.bc-progress-bar {
  height: 100%;
  width: 0%;
  background: #BC4736;
  will-change: width;
}

.bc-hint {
  margin: 0;
  font-family: var(--font-mono, monospace);
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #7C847F;
  text-align: center;
}

@media (max-width: 640px) {
  .bc-scene {
    height: 430px;
    perspective: 1800px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bc-book, .bc-hinge, .bc-header-copy {
    transition: none !important;
  }
}
`
