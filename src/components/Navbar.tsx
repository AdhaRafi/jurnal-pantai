import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'
import { MacOSDock, type DockApp } from './ui/mac-os-dock'

export type NavSectionId = 'beranda' | 'galeri' | 'perjalanan' | 'tentang'

interface NavbarProps {
  activeSection: NavSectionId
  isVisible: boolean
  onNavigate: (section: NavSectionId) => void
}

const DOCK_APPS: DockApp[] = [
  {
    id: 'beranda',
    name: 'Beranda',
    renderIcon: () => (
      <div className="flex h-full w-full items-center justify-center rounded-[26%] bg-gradient-to-b from-[#FFFDF7] to-[#EFE9DC] p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] ring-1 ring-inset ring-ink/12">
        <img
          src="/images/logo.png"
          alt="Beranda"
          draggable={false}
          className="h-full w-full object-contain mix-blend-multiply"
        />
      </div>
    ),
  },
  {
    id: 'galeri',
    name: 'Galeri · Satu rol foto',
    renderIcon: () => (
      <img
        src="/images/dock/galeri.png"
        alt="Galeri"
        draggable={false}
        className="h-full w-full rounded-[26%] object-cover"
      />
    ),
  },
  {
    id: 'perjalanan',
    name: 'Perjalanan · Jejak pantai',
    renderIcon: () => (
      <img
        src="/images/dock/perjalanan.png"
        alt="Perjalanan"
        draggable={false}
        className="h-full w-full rounded-[26%] object-cover"
      />
    ),
  },
  {
    id: 'tentang',
    name: 'Tentang · Catatan',
    renderIcon: () => (
      <img
        src="/images/dock/tentang.png"
        alt="Tentang"
        draggable={false}
        className="h-full w-full rounded-[26%] object-cover"
      />
    ),
  },
]

export function Navbar({ activeSection, isVisible, onNavigate }: NavbarProps) {
  const dockWrapRef = useRef<HTMLElement>(null)
  const hasMountedRef = useRef(false)

  // Start tucked cleanly beneath the viewport while viewing the 100% full-screen hero
  useLayoutEffect(() => {
    const el = dockWrapRef.current
    if (!el) return
    gsap.set(el, { yPercent: 140, opacity: 0 })
  }, [])

  // Smooth macOS-style dock rise-up / tuck-down animation on scroll
  useEffect(() => {
    const el = dockWrapRef.current
    if (!el) return

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (!hasMountedRef.current) {
      hasMountedRef.current = true
      if (!isVisible) return
    }

    gsap.killTweensOf(el)

    if (isVisible) {
      if (reduced) {
        gsap.set(el, { yPercent: 0, opacity: 1 })
        return
      }
      gsap.to(el, {
        yPercent: 0,
        opacity: 1,
        duration: 0.55,
        ease: 'back.out(1.25)',
      })
    } else {
      if (reduced) {
        gsap.set(el, { yPercent: 140, opacity: 0 })
        return
      }
      gsap.to(el, {
        yPercent: 140,
        opacity: 0,
        duration: 0.32,
        ease: 'power2.in',
      })
    }
  }, [isVisible])

  const openApps = useMemo(() => [activeSection], [activeSection])

  const handleDockClick = (appId: string) => {
    onNavigate(appId as NavSectionId)
  }

  return (
    <nav
      ref={dockWrapRef}
      aria-label="Navigasi utama"
      aria-hidden={!isVisible}
      className={`fixed bottom-5 left-1/2 z-40 -translate-x-1/2 will-change-transform sm:bottom-6 ${
        isVisible ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <MacOSDock
        apps={DOCK_APPS}
        openApps={openApps}
        onAppClick={handleDockClick}
        tone="paper"
      />
    </nav>
  )
}
