import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

type Step = {
  number: string
  title: string
  label: string
  image: string
  imageSecondary?: string
  position: string
  text: string
}

const steps: Step[] = [
  {
    number: '01',
    title: 'Recepción de canales',
    label: 'Canales de cerdo',
    image: '/images/obrador/proceso-traslado-canal.webp',
    position: 'center top',
    text: 'Canales de cerdo',
  },
  {
    number: '02',
    title: 'Despiece en mesa de acero',
    label: 'Despiece',
    image: '/images/obrador/proceso-despiece-mesa.webp',
    imageSecondary: '/images/obrador/proceso-media-canal-abierta.webp',
    position: 'center top',
    text: 'Despiece',
  },
  {
    number: '03',
    title: 'Distribución mayorista',
    label: 'Abastecimiento',
    image: '/images/obrador/proceso-sala-obrador.webp',
    position: 'center top',
    text: 'Abastecemos restaurantes y carnicerías con calidad, cadena de frío y entregas programadas.',
  },
]

export function ObradorSteps() {
  const [showSecondary, setShowSecondary] = useState(false)
  const reducedMotion = useReducedMotion()

  return (
    <section id="obrador" className="scroll-mt-[60px] bg-cg-hueso text-cg-tinta lg:scroll-mt-[64px]">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-5 border-b border-cg-tinta/20 pb-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.16em] text-cg-tinta/65">
              Centro de Distribución de Carnicos
            </p>
            <h2 className="mt-3 font-display text-5xl font-bold uppercase leading-[0.9] tracking-[-0.02em] sm:text-6xl lg:text-7xl">
              El obrador en 3 tiempos
            </h2>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-3 lg:gap-5">
          {steps.map((step, index) => (
            <motion.article
              key={step.number}
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: reducedMotion ? 0 : index * 0.08 }}
              className="min-w-0 border border-cg-tinta/20 bg-cg-hueso"
            >
              <div className="relative aspect-[4/3] overflow-hidden border-b border-cg-tinta/20 bg-cg-tinta/10">
                <img
                  src={step.image}
                  alt={step.title}
                  width="800"
                  height="600"
                  loading="lazy"
                  decoding="async"
                  className="photo h-full w-full transition-opacity duration-300"
                  style={{ objectPosition: step.position }}
                />

                {step.number === '02' && step.imageSecondary && (
                  <>
                    <img
                      src={step.imageSecondary}
                      alt="Media canal abierta durante el despiece"
                      width="800"
                      height="600"
                      loading="lazy"
                      decoding="async"
                      className={`photo absolute inset-0 h-full w-full transition-opacity duration-300 ${
                        showSecondary ? 'opacity-100' : 'opacity-0'
                      }`}
                      style={{ objectPosition: 'center top' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecondary((current) => !current)}
                      className="absolute bottom-3 right-3 min-h-11 border border-cg-hueso/50 bg-cg-carbon/85 px-3 font-mono text-[0.65rem] uppercase tracking-[0.1em] text-cg-hueso backdrop-blur-sm transition-colors hover:bg-cg-rojo"
                      aria-label={showSecondary ? 'Ver despiece en mesa' : 'Ver media canal abierta'}
                    >
                      {showSecondary ? 'Ver mesa' : 'Ver canal'}
                    </button>
                  </>
                )}
              </div>

              <div className="p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-semibold text-cg-rojo">{step.number}</span>
                  <span className="h-px w-8 bg-cg-tinta/30" aria-hidden="true" />
                  <p className="font-mono text-[0.68rem] font-medium uppercase tracking-[0.14em] text-cg-rojo">
                    {step.label}
                  </p>
                </div>
                <h3 className="mt-3 font-display text-[1.65rem] font-bold uppercase leading-[1] tracking-[0.01em] sm:text-3xl lg:text-4xl">
                  {step.title}
                </h3>
                {step.text !== step.label && (
                  <p className="mt-4 min-h-12 text-sm leading-6 text-cg-tinta/75">{step.text}</p>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
