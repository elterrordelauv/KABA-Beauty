import type { ReactNode } from "react"

import { m } from "motion/react"

import Reveal from "./Reveal"

const pop = (delay: number) => ({
  initial: { opacity: 0, y: 16, scale: 0.9 },
  whileInView: { opacity: 1, y: 0, scale: 1 },
  viewport: { once: true, amount: 0.8 },
  transition: { type: "spring" as const, stiffness: 260, damping: 20, delay },
})

const STEPS: {
  title: string
  text: string
  background: string
  preview: ReactNode
}[] = [
  {
    title: "Elige tus favoritos",
    text: "Recorre el catálogo y agrega a tu pedido todo lo que te guste.",
    background: "bg-[#FFE6D8]",
    preview: (
      <div className="flex gap-3">
        {["bg-[#F6B8A0]", "bg-petalo", "bg-[#CFC2F2]"].map((color, index) => (
          <m.span
            key={color}
            {...pop(0.15 + index * 0.12)}
            className="relative h-28 w-20 rounded-2xl bg-white p-2"
          >
            <span className={`block h-full rounded-xl ${color}`} />
            <span className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-full bg-tinta text-lg leading-none text-white">
              +
            </span>
          </m.span>
        ))}
      </div>
    ),
  },
  {
    title: "Envíalo por WhatsApp",
    text: "Abrimos el chat de la tienda con tu lista ya escrita.",
    background: "bg-[#D9F3E1]",
    preview: (
      <m.p
        {...pop(0.25)}
        className="ml-auto max-w-[15rem] origin-bottom-right rounded-3xl rounded-br-md bg-white px-5 py-4 text-sm leading-6"
      >
        Hola, quiero hacer este pedido en KABA Beauty:
      </m.p>
    ),
  },
  {
    title: "Coordina con nosotros",
    text: "Te confirmamos disponibilidad, forma de pago y despacho.",
    background: "bg-[#E6DFFA]",
    preview: (
      <div className="flex flex-col items-start gap-2 text-sm">
        {["Disponibilidad", "Forma de pago", "Despacho"].map((item, index) => (
          <m.span
            key={item}
            {...pop(0.2 + index * 0.16)}
            className="flex items-center gap-2.5 rounded-full bg-white py-2 pl-2 pr-4"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
              <circle cx="12" cy="12" r="12" className="fill-rosa" />
              <path
                d="m7.500 12.500 3 3 6-6.500"
                fill="none"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {item}
          </m.span>
        ))}
      </div>
    ),
  },
]

export default function HowToBuySection() {
  return (
    <section
      id="como-comprar"
      className="mx-auto max-w-[91rem] scroll-mt-24 px-3 py-14 md:px-5 md:py-20"
    >
      <Reveal className="px-2 md:px-5">
        <h2 className="text-balance font-titulo text-[clamp(2.6rem,6vw,5rem)] leading-[0.95]">
          Comprar es así de simple
        </h2>
      </Reveal>
      <ol className="mt-8 grid gap-3 md:mt-12 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step.title}>
            <Reveal
              delay={index * 0.1}
              className={`flex h-full flex-col rounded-[1.75rem] p-6 md:rounded-[2.25rem] md:p-8 ${step.background}`}
            >
              <div
                aria-hidden="true"
                className="mb-8 flex h-36 flex-col justify-center"
              >
                {step.preview}
              </div>
              <h3 className="mt-auto font-titulo text-2xl leading-tight lg:text-3xl">
                {index + 1}. {step.title}
              </h3>
              <p className="mt-2 max-w-sm leading-7">{step.text}</p>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  )
}
