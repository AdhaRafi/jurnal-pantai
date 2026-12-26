import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AboutSection } from './components/AboutSection'
import { FilmRollSection } from './components/FilmRollSection'
import { FooterSection } from './components/FooterSection'
import { HeroCover } from './components/HeroCover'
import { LightboxModal } from './components/LightboxModal'
import { Navbar, type NavSectionId } from './components/Navbar'
import { TripModal } from './components/TripModal'
import { TripsSection } from './components/TripsSection'
import type { BeachTrip, FilmFrame } from './data/journal'
import { oceanAudio } from './utils/oceanAudio'

gsap.registerPlugin(ScrollTrigger)

export function App() {
  const rootRef = useRef<HTMLDivElement>(null)
  const [activeSection, setActiveSection] = useState<NavSectionId>('beranda')
  const [isNavVisible, setIsNavVisible] = useState(false)
  const [selectedFrame, setSelectedFrame] = useState<FilmFrame | null>(null)
  const [selectedTrip, setSelectedTrip] = useState<BeachTrip | null>(null)

  // Start ambient ocean waves automatically on page load (unlocks on first gesture if browser suspends autoplay)
  useEffect(() => {
    oceanAudio.startAuto()
    return () => {
      oceanAudio.dispose()
    }
  }, [])

  // GSAP + ScrollTrigger choreography with full prefers-reduced-motion support
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return

    const mm = gsap.matchMedia()

    // Active section tracking works regardless of reduced motion preference
    const navCtx = gsap.context(() => {
      const sectionIds: NavSectionId[] = [
        'beranda',
        'galeri',
        'perjalanan',
        'tentang',
      ]

      sectionIds.forEach((id) => {
        const el = document.getElementById(id)
        if (!el) return
        ScrollTrigger.create({
          trigger: el,
          start: 'top 42%',
          end: 'bottom 42%',
          onEnter: () => setActiveSection(id),
          onEnterBack: () => setActiveSection(id),
        })
      })

      // Reveal fixed navbar smoothly once scrolling past the full-screen hero
      ScrollTrigger.create({
        trigger: '#beranda',
        start: 'bottom 35%',
        end: 'max',
        onEnter: () => setIsNavVisible(true),
        onLeaveBack: () => setIsNavVisible(false),
      })
    }, root)

    // Full motion choreography when user allows animations
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // 1. Snappy hero opening choreography (~0.95s total, explicit fromTo for StrictMode safety)
      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      heroTl
        .fromTo(
          '[data-hero-bg]',
          { scale: 1.03, transformOrigin: 'center bottom' },
          { scale: 1, duration: 0.95, ease: 'power2.out' },
          0,
        )
        .fromTo(
          '[data-hero-band-inner]',
          { scaleY: 0 },
          {
            scaleY: 1,
            stagger: 0.045,
            duration: 0.65,
            ease: 'power3.out',
          },
          0.04,
        )
        .fromTo(
          '[data-hero-display]',
          { y: 26, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65 },
          0.16,
        )
        .fromTo(
          '[data-hero-script]',
          { clipPath: 'inset(-20% 100% -20% 0%)', opacity: 0 },
          {
            clipPath: 'inset(-20% 0% -20% 0%)',
            opacity: 1,
            duration: 0.72,
            ease: 'power2.out',
          },
          0.32,
        )
        .fromTo(
          '[data-hero-meta]',
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.08, duration: 0.55 },
          0.42,
        )
        .fromTo(
          '[data-pita-warna]',
          { scaleX: 0 },
          { scaleX: 1, duration: 0.65, ease: 'power3.out' },
          0.45,
        )

      // 2. Hero parallax scrub as the user opens the album (immediateRender: false prevents entrance conflicts)
      gsap.to('[data-hero-bg]', {
        yPercent: 12,
        scale: 1.05,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: {
          trigger: '#beranda',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })

      gsap.to('[data-hero-title]', {
        y: -44,
        opacity: 0.35,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: {
          trigger: '#beranda',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })

      gsap.utils.toArray<HTMLElement>('[data-hero-band]').forEach((band) => {
        const shift = Number(band.dataset.shift ?? 0)
        gsap.to(band, {
          yPercent: shift * 0.45,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: '#beranda',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })
      })

      // 3. Editorial section headers reveal
      gsap.utils.toArray<HTMLElement>('[data-section-header]').forEach((hdr) => {
        gsap.fromTo(
          hdr,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: hdr,
              start: 'top 94%',
              once: true,
            },
          },
        )
      })

      // 4. Analog film roll frames (Satu rol foto) crisp darkroom reveal
      gsap.utils.toArray<HTMLElement>('[data-film-card]').forEach((card, i) => {
        const img = card.querySelector('img')
        gsap.fromTo(
          card,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            delay: (i % 3) * 0.05,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 94%',
              once: true,
            },
          },
        )
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.06 },
            {
              scale: 1,
              duration: 0.85,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 94%',
                once: true,
              },
            },
          )
        }
      })

      // Subtle middle-column editorial parallax drift on desktop only
      if (window.matchMedia('(min-width: 768px)').matches) {
        const col2 = root.querySelector('[data-masonry-col="2"]')
        if (col2) {
          gsap.fromTo(
            col2,
            { y: 18 },
            {
              y: -18,
              ease: 'none',
              scrollTrigger: {
                trigger: '#galeri',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.5,
              },
            },
          )
        }
      }

      // 5. Travel Journal cards (Jejak pantai) crisp staggered reveal
      const tripCards = gsap.utils.toArray<HTMLElement>('[data-trip-card]')
      if (tripCards.length) {
        gsap.fromTo(
          tripCards,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.08,
            duration: 0.65,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '#perjalanan',
              start: 'top 92%',
              once: true,
            },
          },
        )
      }

      // 6. About section (Tentang Air Asin): taped print float + masking tape press + ink-write signoff
      const printEl = root.querySelector('[data-about-print]')
      const tapeEl = root.querySelector('[data-about-tape]')
      const aboutTexts = gsap.utils.toArray<HTMLElement>('[data-about-text]')
      const signoffEl = root.querySelector('[data-about-signoff]')

      if (printEl) {
        gsap.fromTo(
          printEl,
          { y: 34, rotation: -5.5, opacity: 0 },
          {
            y: 0,
            rotation: -2.4,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '#tentang',
              start: 'top 88%',
              once: true,
            },
          },
        )
      }

      if (tapeEl) {
        gsap.fromTo(
          tapeEl,
          { y: -14, scaleY: 0.4, opacity: 0 },
          {
            y: 0,
            scaleY: 1,
            opacity: 1,
            duration: 0.55,
            delay: 0.22,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '#tentang',
              start: 'top 88%',
              once: true,
            },
          },
        )
      }

      if (aboutTexts.length) {
        gsap.fromTo(
          aboutTexts,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.09,
            duration: 0.65,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '#tentang',
              start: 'top 88%',
              once: true,
            },
          },
        )
      }

      // Scroll-scrubbed ink-write reveal matching Figma prototype transition (completes 100% including '!')
      if (signoffEl) {
        gsap.fromTo(
          signoffEl,
          { clipPath: 'inset(0 100% 0 0)' },
          {
            clipPath: 'inset(0 0% 0 0)',
            ease: 'none',
            scrollTrigger: {
              trigger: '#tentang',
              start: 'top 72%',
              end: 'bottom 98%',
              scrub: 0.4,
            },
          },
        )
      }
    }, root)

    // Reduced motion: show sign-off ink immediately without scrub
    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set('[data-about-signoff]', { clipPath: 'inset(0 0% 0 0)' })
    })

    return () => {
      mm.revert()
      navCtx.revert()
    }
  }, [])

  const scrollToSection = (sectionId: NavSectionId) => {
    const target = document.getElementById(sectionId)
    if (!target) return
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    const top = target.getBoundingClientRect().top + window.scrollY

    window.scrollTo({
      top: Math.max(0, top),
      behavior: reduced ? 'auto' : 'smooth',
    })
  }

  return (
    <div ref={rootRef} className="min-h-screen bg-paper text-ink">
      <HeroCover onOpenAlbum={() => scrollToSection('galeri')} />

      <Navbar
        activeSection={activeSection}
        isVisible={isNavVisible}
        onNavigate={scrollToSection}
      />

      <main>
        <FilmRollSection onSelectFrame={setSelectedFrame} />
        <TripsSection onSelectTrip={setSelectedTrip} />
        <AboutSection />
      </main>

      <FooterSection />

      <LightboxModal
        frame={selectedFrame}
        onClose={() => setSelectedFrame(null)}
        onSelectFrame={setSelectedFrame}
      />

      <TripModal
        trip={selectedTrip}
        onClose={() => setSelectedTrip(null)}
        onSelectTrip={setSelectedTrip}
        onSelectFrame={setSelectedFrame}
      />
    </div>
  )
}

export default App
