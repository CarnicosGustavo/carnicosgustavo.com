import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { BUSINESS, CONTACT, LINKS } from '../config'

interface HeroSlide {
  src: string
  position: string
}

const initialSlide: HeroSlide = {
  src: '/images/obrador/hero-obrador-canales.webp',
  position: '60% 35%',
}

const secondarySlides: HeroSlide[] = [
  {
    src: '/images/obrador/hero-canal-hombro.webp',
    position: '60% 40%',
  },
  {
    src: '/images/obrador/hero-medias-canales.webp',
    position: '60% 35%',
  },
  {
    src: '/images/obrador/hero-equipo-canales.webp',
    position: '60% 35%',
  },
]

export function Hero() {
  const [slides, setSlides] = useState<HeroSlide[]>([initialSlide])
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const reducedMotion = useReducedMotion()
  const reducedMotionRef = useRef(reducedMotion)

  useEffect(() => {
    reducedMotionRef.current = reducedMotion
  }, [reducedMotion])

  useEffect(() => {
    if (reducedMotion) return

    const loadImages = () => {
      window.setTimeout(() => {
        secondarySlides.forEach((slide) => {
          const image = new Image()
          image.src = slide.src
        })
        setSlides([initialSlide, ...secondarySlides])
      }, 400)
    }

    if (document.readyState === 'complete') {
      loadImages()
    } else {
      window.addEventListener('load', loadImages, { once: true })
    }

    return () => window.removeEventListener('load', loadImages)
  }, [reducedMotion])

  useEffect(() => {
    if (paused || reducedMotionRef.current || slides.length < 2) return

    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length)
    }, 7000)

    return () => window.clearInterval(interval)
  }, [paused, slides.length])

  const currentSlide = slides[activeIndex] ?? initialSlide

  return (
    <section
      id="inicio"
      className="relative isolate min-h-[620px] overflow-hidden bg-cg-carbon lg:min-h-[calc(100svh-64px)] lg:max-h-[980px]"
    >
      <div className="absolute inset-0" aria-hidden="true">
        <AnimatePresence initial={false} mode="sync">
          <motion.img
            key={currentSlide.src}
            src={currentSlide.src}
            alt=""
            fetchPriority={activeIndex === 0 ? 'high' : 'auto'}
            decoding="async"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 1.2, ease: 'easeInOut' }}
            className="photo absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: currentSlide.position }}
          />
        </AnimatePresence>
      </div>

      <div
        className="absolute inset-0 hidden lg:block"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(90deg, rgba(15,15,16,0.92) 0%, rgba(15,15,16,0.62) 42%, rgba(15,15,16,0.12) 100%)',
        }}
      />
      <div
        className="absolute inset-0 hidden lg:block"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(180deg, rgba(15,15,16,0) 0%, rgba(15,15,16,0) 75%, rgba(15,15,16,0.9) 100%)',
        }}
      />
      <div
        className="absolute inset-0 lg:hidden"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(180deg, rgba(15,15,16,0.48) 0%, rgba(15,15,16,0.62) 45%, rgba(15,15,16,0.94) 100%)',
        }}
      />
      <div className="grain" aria-hidden="true" />

      <div className="relative mx-auto grid min-h-[620px] max-w-[1440px] items-center gap-8 px-4 pb-24 pt-10 sm:px-6 sm:pb-28 lg:min-h-[calc(100svh-64px)] lg:grid-cols-[minmax(0,1fr)_220px] lg:gap-12 lg:px-8 lg:py-16">
        <div className="min-w-0">
          <div className="mb-6 flex items-center gap-4 sm:mb-7">
            <div className="logo-plate w-fit shrink-0 p-1.5 lg:!hidden">
              <img
                src="/brand/logo-principal.webp"
                alt={`${BUSINESS.name}, ${BUSINESS.tagline}`}
                width="210"
                height="248"
                fetchPriority="high"
                decoding="async"
                className="h-auto w-[72px] object-contain sm:w-[96px]"
              />
            </div>
            <p className="eyebrow text-cg-hueso">{BUSINESS.tagline}</p>
          </div>
          <div className="mt-4 lg:mt-0">
            <span className="mb-3 block h-1 w-10 bg-cg-rojo-vivo lg:hidden" aria-hidden="true" />
            <h1 className="max-w-4xl font-display text-[3rem] font-bold uppercase leading-[0.9] tracking-[-0.025em] text-cg-hueso sm:text-[clamp(3.5rem,7vw,5rem)] lg:text-[clamp(3.5rem,5.6vw,5.4rem)]">
              Obrador de cerdo.
              <span className="block">De la canal al corte exacto.</span>
            </h1>
          </div>

          <p className="mt-6 max-w-2xl text-base leading-7 text-cg-hueso sm:text-lg sm:leading-8">
            En el Centro de Distribución Cárnicos Gustavo, somos más que proveedores: somos el
            aliado estratégico de restaurantes y carnicerías que no comprometen la calidad en
            productos de cerdo.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#despiece" className="btn btn-primary">
              Ver el despiece
            </a>
            <a href={LINKS.ordersApp} className="btn btn-outline">
              Hacer pedido
            </a>
            <a
              href={`https://wa.me/${CONTACT.whatsappPhoneE164}`}
              className="btn btn-outline"
            >
              WhatsApp
            </a>
          </div>
        </div>

        <div className="hidden justify-self-end lg:flex">
          <div className="border border-cg-linea bg-cg-hueso-logo p-3 shadow-[0_0_0_1px_rgba(15,15,16,0.35)]">
            <div className="border border-cg-tinta/30 p-2">
              <img
                src="/brand/logo-principal.webp"
                alt={`${BUSINESS.name}, ${BUSINESS.tagline}`}
                width="210"
                height="248"
                fetchPriority="high"
                decoding="async"
                className="h-auto w-[190px] object-contain"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-5 left-4 z-10 flex items-center gap-3 sm:bottom-7 sm:left-6 lg:left-8">
        <div className="hidden items-center gap-1.5 sm:flex" aria-label="Estado del carrusel">
          {slides.map((slide, index) => (
            <span
              key={slide.src}
              className={`h-1 w-5 transition-colors ${
                index === activeIndex ? 'bg-cg-rojo-vivo' : 'bg-cg-hueso/40'
              }`}
              aria-hidden="true"
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => setPaused((current) => !current)}
          className="min-h-11 border border-cg-hueso/40 bg-cg-carbon/85 px-3 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-cg-hueso backdrop-blur-sm transition-colors hover:bg-cg-superficie-2"
          aria-label={paused ? 'Reanudar carrusel' : 'Pausar carrusel'}
        >
          {paused ? 'Reanudar' : 'Pausar'}
        </button>
      </div>
    </section>
  )
}
