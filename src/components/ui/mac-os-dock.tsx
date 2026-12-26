import React, { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

export interface DockApp {
  id: string
  name: string
  icon?: string
  renderIcon?: (size: number) => React.ReactNode
  isPhotoTile?: boolean
  dividerBefore?: boolean
}

export interface MacOSDockProps {
  apps: DockApp[]
  onAppClick: (appId: string) => void
  openApps?: string[]
  className?: string
  tone?: 'dark' | 'paper'
}

export const MacOSDock: React.FC<MacOSDockProps> = ({
  apps,
  onAppClick,
  openApps = [],
  className = '',
  tone = 'paper',
}) => {
  const [mouseX, setMouseX] = useState<number | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [currentScales, setCurrentScales] = useState<number[]>(() =>
    apps.map(() => 1),
  )

  const dockRef = useRef<HTMLDivElement>(null)
  const iconRefs = useRef<(HTMLButtonElement | null)[]>([])
  const scalesRef = useRef<number[]>(apps.map(() => 1))
  const animationFrameRef = useRef<number | undefined>(undefined)
  const lastMouseMoveTime = useRef<number>(0)

  // Responsive size calculations based on viewport
  const getResponsiveConfig = useCallback(() => {
    if (typeof window === 'undefined') {
      return { baseIconSize: 52, maxScale: 1.55, effectWidth: 220 }
    }

    const width = window.innerWidth
    if (width < 480) {
      return {
        baseIconSize: 44,
        maxScale: 1.32,
        effectWidth: 160,
      }
    } else if (width < 768) {
      return {
        baseIconSize: 48,
        maxScale: 1.45,
        effectWidth: 190,
      }
    } else {
      return {
        baseIconSize: 54,
        maxScale: 1.62,
        effectWidth: 240,
      }
    }
  }, [])

  const [config, setConfig] = useState(getResponsiveConfig)
  const { baseIconSize, maxScale, effectWidth } = config
  const minScale = 1.0
  const baseSpacing = Math.max(8, Math.round(baseIconSize * 0.16))
  const dividerGap = 14

  useEffect(() => {
    const handleResize = () => {
      setConfig(getResponsiveConfig())
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [getResponsiveConfig])

  // Calculate centers for a given set of scales (accounting for optional divider gap)
  const calculatePositions = useCallback(
    (scales: number[]) => {
      let currentX = 0
      return scales.map((scale, index) => {
        if (apps[index]?.dividerBefore) {
          currentX += dividerGap
        }
        const scaledWidth = baseIconSize * scale
        const centerX = currentX + scaledWidth / 2
        currentX += scaledWidth + baseSpacing
        return centerX
      })
    },
    [apps, baseIconSize, baseSpacing],
  )

  // Authentic macOS cosine-based magnification algorithm
  const calculateTargetMagnification = useCallback(
    (mousePosition: number | null) => {
      if (mousePosition === null) {
        return apps.map(() => minScale)
      }

      const normalCenters = calculatePositions(apps.map(() => minScale))
      const minX = mousePosition - effectWidth / 2
      const maxX = mousePosition + effectWidth / 2

      return normalCenters.map((normalIconCenter) => {
        if (normalIconCenter < minX || normalIconCenter > maxX) {
          return minScale
        }
        const theta = ((normalIconCenter - minX) / effectWidth) * 2 * Math.PI
        const cappedTheta = Math.min(Math.max(theta, 0), 2 * Math.PI)
        const scaleFactor = (1 - Math.cos(cappedTheta)) / 2
        return minScale + scaleFactor * (maxScale - minScale)
      })
    },
    [apps, calculatePositions, effectWidth, maxScale, minScale],
  )

  // Derive positions directly from currentScales (no redundant effect or state)
  const currentPositions = calculatePositions(currentScales)

  // Smooth 60fps lerp animation loop without re-subscribing every frame
  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (scalesRef.current.length !== apps.length) {
      scalesRef.current = apps.map((_, i) => scalesRef.current[i] ?? minScale)
    }

    const step = () => {
      const targetScales = reduced
        ? apps.map(() => minScale)
        : calculateTargetMagnification(mouseX)
      const lerpFactor = mouseX !== null ? 0.22 : 0.14

      const nextScales = targetScales.map((target, i) => {
        const current = scalesRef.current[i] ?? minScale
        return current + (target - current) * lerpFactor
      })

      scalesRef.current = nextScales
      setCurrentScales(nextScales)

      const scalesNeedUpdate = nextScales.some(
        (scale, index) => Math.abs(scale - (targetScales[index] ?? 1)) > 0.002,
      )

      if (scalesNeedUpdate) {
        animationFrameRef.current = requestAnimationFrame(step)
      }
    }

    animationFrameRef.current = requestAnimationFrame(step)
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [apps, mouseX, calculateTargetMagnification, minScale])

  const paddingX = Math.max(10, Math.round(baseIconSize * 0.22))
  const paddingY = Math.max(8, Math.round(baseIconSize * 0.16))

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const now = performance.now()
      if (now - lastMouseMoveTime.current < 16) return
      lastMouseMoveTime.current = now

      if (dockRef.current) {
        const rect = dockRef.current.getBoundingClientRect()
        setMouseX(e.clientX - rect.left - paddingX)
      }
    },
    [paddingX],
  )

  const handleMouseLeave = useCallback(() => {
    setMouseX(null)
    setHoveredId(null)
  }, [])

  const handleAppClick = (appId: string, index: number) => {
    const el = iconRefs.current[index]
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (el && !reduced) {
      const currentScale = scalesRef.current[index] ?? 1
      const bounceHeight =
        currentScale > 1.25 ? -baseIconSize * 0.2 : -baseIconSize * 0.15
      gsap.fromTo(
        el,
        { y: 0 },
        {
          y: bounceHeight,
          duration: 0.18,
          ease: 'power2.out',
          yoyo: true,
          repeat: 1,
          transformOrigin: 'bottom center',
        },
      )
    }

    onAppClick(appId)
  }

  const contentWidth =
    currentPositions.length > 0
      ? Math.max(
          ...currentPositions.map(
            (pos, index) => pos + (baseIconSize * (currentScales[index] ?? 1)) / 2,
          ),
        )
      : apps.length * (baseIconSize + baseSpacing) - baseSpacing

  const isPaper = tone === 'paper'

  return (
    <div
      ref={dockRef}
      className={`backdrop-blur-xl transition-shadow ${className}`}
      style={{
        width: `${contentWidth + paddingX * 2}px`,
        background: isPaper
          ? 'rgba(244, 241, 234, 0.84)'
          : 'rgba(34, 42, 41, 0.78)',
        borderRadius: `${Math.max(18, Math.round(baseIconSize * 0.42))}px`,
        border: isPaper
          ? '1px solid rgba(34, 48, 46, 0.14)'
          : '1px solid rgba(255, 255, 255, 0.15)',
        boxShadow: isPaper
          ? '0 14px 36px rgba(34, 48, 46, 0.16), 0 3px 10px rgba(34, 48, 46, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.75)'
          : '0 12px 32px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
        padding: `${paddingY}px ${paddingX}px ${paddingY + 2}px`,
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className="relative"
        style={{
          height: `${baseIconSize}px`,
          width: '100%',
        }}
      >
        {apps.map((app, index) => {
          const scale = currentScales[index] ?? 1
          const position = currentPositions[index] ?? 0
          const scaledSize = baseIconSize * scale
          const isOpen = openApps.includes(app.id)
          const isHovered = hoveredId === app.id

          return (
            <React.Fragment key={app.id}>
              {app.dividerBefore && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 -translate-y-1/2"
                  style={{
                    left: `${position - scaledSize / 2 - (dividerGap + baseSpacing) / 2}px`,
                    height: `${Math.round(baseIconSize * 0.56)}px`,
                    width: '1px',
                    backgroundColor: isPaper
                      ? 'rgba(34, 48, 46, 0.16)'
                      : 'rgba(255, 255, 255, 0.2)',
                  }}
                />
              )}

              <button
                type="button"
                ref={(el) => {
                  iconRefs.current[index] = el
                }}
                aria-label={app.name}
                aria-current={isOpen ? 'page' : undefined}
                onClick={() => handleAppClick(app.id, index)}
                onMouseEnter={() => setHoveredId(app.id)}
                onMouseLeave={() =>
                  setHoveredId((prev) => (prev === app.id ? null : prev))
                }
                onFocus={() => setHoveredId(app.id)}
                onBlur={() =>
                  setHoveredId((prev) => (prev === app.id ? null : prev))
                }
                className="group absolute flex flex-col items-center justify-end focus:outline-none focus-visible:outline-none"
                style={{
                  left: `${position - scaledSize / 2}px`,
                  bottom: '0px',
                  width: `${scaledSize}px`,
                  height: `${scaledSize}px`,
                  transformOrigin: 'bottom center',
                  zIndex: Math.round(scale * 10) + (isHovered ? 20 : 0),
                }}
              >
                {/* Floating tooltip pill above icon */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-[0.66rem] tracking-[0.06em] shadow-md transition-all duration-150 ${
                    isPaper
                      ? 'bg-ink text-paper'
                      : 'bg-[#1f2423] text-paper border border-white/10'
                  } ${
                    isHovered
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-1'
                  }`}
                >
                  {app.name}
                </span>

                {/* Icon tile */}
                <div
                  className="flex h-full w-full items-center justify-center overflow-hidden rounded-[26%] transition-shadow"
                  style={{
                    boxShadow:
                      scale > 1.15
                        ? '0 8px 18px rgba(34, 48, 46, 0.22)'
                        : '0 2px 7px rgba(34, 48, 46, 0.14)',
                  }}
                >
                  {app.renderIcon ? (
                    app.renderIcon(scaledSize)
                  ) : app.icon ? (
                    <img
                      src={app.icon}
                      alt={app.name}
                      draggable={false}
                      className={
                        app.isPhotoTile
                          ? 'film-photo h-full w-full object-cover ring-2 ring-inset ring-[#FCFBF7]/85 rounded-[26%]'
                          : 'h-full w-full object-contain'
                      }
                    />
                  ) : null}
                </div>

                {/* Active indicator dot beneath the icon */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full transition-all duration-200"
                  style={{
                    bottom: `${Math.max(-6, -Math.round(baseIconSize * 0.11))}px`,
                    width: isOpen ? '5px' : '0px',
                    height: isOpen ? '5px' : '0px',
                    opacity: isOpen ? 1 : 0,
                    backgroundColor: isPaper ? '#BC4736' : 'rgba(255,255,255,0.88)',
                  }}
                />
              </button>
            </React.Fragment>
          )
        })}
      </div>
    </div>
  )
}

export default MacOSDock
