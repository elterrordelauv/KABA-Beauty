import { useRef } from "react"

import { m, useScroll, useSpring } from "motion/react"

import Reveal from "./Reveal"

const STEPS = [
  {
    title: "Elige tus favoritos",
    text: "Recorre el catálogo y agrega a tu pedido todo lo que te guste.",
  },
  {
    title: "Envíalo por WhatsApp",
    text: "Abrimos el chat de la tienda con tu lista ya escrita.",
  },
  {
    title: "Coordina con nosotros",
    text: "Te confirmamos disponibilidad, forma de pago y despacho.",
  },
]

export default function HowToBuySection() {
  const listRef = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 0.85", "end 0.6"],
  })
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24 })

  return (
    <section
      id="como-comprar"
      className="scroll-mt-[6.5rem] bg-gradient-to-b from-nacar to-rubor md:scroll-mt-20"
    >
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-10 md:py-24">
        <Reveal>
          <h2 className="max-w-4xl text-balance font-serif text-4xl leading-[1.1] tracking-[-0.01em] md:text-6xl">
            Comprar es así <i className="text-rosa">de simple</i>
          </h2>
        </Reveal>
        <ol
          ref={listRef}
          className="relative mt-12 grid gap-10 md:mt-16 md:grid-cols-3 md:gap-8"
        >
          <span
            aria-hidden="true"
            className="absolute bottom-6 left-6 top-6 w-px bg-petalo md:bottom-auto md:left-0 md:right-0 md:top-6 md:h-px md:w-auto"
          />
          <m.span
            aria-hidden="true"
            style={{ scaleY: progress }}
            className="absolute bottom-6 left-6 top-6 w-px origin-top bg-rosa md:hidden"
          />
          <m.span
            aria-hidden="true"
            style={{ scaleX: progress }}
            className="absolute left-0 right-0 top-6 hidden h-px origin-left bg-rosa md:block"
          />
          {STEPS.map((step, index) => (
            <li key={step.title} className="relative flex gap-6 md:block">
              <m.span
                aria-hidden="true"
                initial={{ scale: 0, rotate: -90 }}
                whileInView={{ scale: 1, rotate: 0 }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{
                  type: "spring",
                  stiffness: 220,
                  damping: 16,
                  delay: index * 0.12,
                }}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[0.35rem_1.2rem_0.35rem_1.2rem] bg-rosa font-serif text-xl text-white"
              >
                {index + 1}
              </m.span>
              <Reveal delay={index * 0.12} className="md:mt-7">
                <h3 className="font-serif text-2xl">{step.title}</h3>
                <p className="mt-2 max-w-xs leading-7 text-suave">
                  {step.text}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
