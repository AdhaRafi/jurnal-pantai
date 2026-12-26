export function AboutSection() {
  return (
    <section
      id="tentang"
      aria-labelledby="heading-tentang"
      className="paper-grain relative bg-paper pb-16 pt-20 sm:pb-20 sm:pt-24 md:pb-24 md:pt-28"
    >
      <div className="relative z-10 mx-auto max-w-[1360px] px-6 sm:px-10 md:px-14">
        <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-12 md:gap-10 lg:gap-16">
          {/* Left column: Taped tilted 35mm analog print matching Figma */}
          <div className="flex justify-center md:col-span-5 md:justify-start">
            <figure
              data-about-print
              className="relative w-full max-w-[440px] -rotate-[2.4deg] will-change-transform"
            >
              {/* Beige masking tape centered on top edge */}
              <div
                data-about-tape
                aria-hidden="true"
                className="masking-tape absolute -top-5 left-1/2 z-20 h-9 w-36 -translate-x-1/2 -rotate-[2deg] will-change-transform"
              />

              {/* Crisp white photo print border with warm natural elevation */}
              <div className="relative bg-[#FCFBF7] p-3 pb-3.5 shadow-[0_18px_38px_rgba(34,48,46,0.12),0_3px_10px_rgba(34,48,46,0.08)] sm:p-3.5">
                <div className="aspect-[4/3] w-full overflow-hidden bg-ink/8">
                  <img
                    src="/images/about-cliff-photographer.jpg"
                    alt="Rafi memotret senja laut dari tebing pantai menggunakan kamera analog 35mm"
                    loading="lazy"
                    className="film-photo h-full w-full object-cover"
                  />
                </div>
              </div>
            </figure>
          </div>

          {/* Right column: Editorial story + scroll-inked handwritten sign-off */}
          <div className="md:col-span-7 md:pl-4 lg:pl-10">
            <p
              data-about-text
              className="font-mono text-[0.72rem] tracking-[0.2em] text-terracotta uppercase"
            >
              TENTANG
            </p>

            <h2
              id="heading-tentang"
              data-about-text
              className="mt-3.5 font-sans font-semibold leading-[1.1] tracking-[-0.03em] text-ink text-[clamp(2.2rem,4.2vw,3.3rem)]"
            >
              Kenapa pantai?
            </h2>

            <p
              data-about-text
              className="mt-6 max-w-[540px] text-[0.98rem] leading-[1.78] text-ink-soft sm:text-[1.03rem]"
            >
              Awalnya aku cuma mau ingat nama pantai di setiap foto. Lama-lama
              aku juga pengin ingat siapa yang ikut, apa yang kami makan, dan
              kenapa waktu itu kami telat pulang.
            </p>

            {/* Scroll-scrubbed handwritten ink reveal matching Figma prototype */}
            <div className="mt-8 inline-block select-none">
              <p
                className="relative font-hand text-[1.85rem] font-medium leading-snug tracking-[0.01em] sm:text-[2.15rem]"
                aria-label="Sampai ketemu di pantai berikutnya!"
              >
                {/* Muted ghost ink base layer */}
                <span aria-hidden="true" className="text-ink/28">
                  Sampai ketemu di pantai berikutnya!
                </span>
                {/* Foreground deep ink layer revealed left-to-right on scroll */}
                <span
                  data-about-signoff
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 text-ink/90"
                  style={{ clipPath: 'inset(0 100% 0 0)' }}
                >
                  Sampai ketemu di pantai berikutnya!
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
