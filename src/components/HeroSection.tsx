import type { CSSProperties, PointerEvent } from "react"

import {
  m,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"

import { navigate } from "../lib/router"

import logoKaba from "../logoKABA.webp"

import Petals from "./Petals"

const EASE = [0.16, 1, 0.3, 1] as const

const TILE = "relative overflow-hidden rounded-[1.75rem] md:rounded-[2.25rem]"

const tile = {
  hidden: { opacity: 0, y: 40, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.9, ease: EASE },
  },
}

const word = {
  hidden: { opacity: 0, y: "0.6em" },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
}

function Glow({
  className,
  duration,
  x,
  y,
}: {
  className: string
  duration: number
  x: number
  y: number
}) {
  return (
    <span
      aria-hidden="true"
      className={`mancha ${className}`}
      style={
        {
          "--duracion": `${duration}s`,
          "--x": `${x}px`,
          "--y": `${y}px`,
        } as CSSProperties
      }
    />
  )
}

export default function HeroSection() {
  const reduceMotion = useReducedMotion()

  // El logo se inclina suavemente siguiendo el puntero.
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const spring = { stiffness: 90, damping: 16 }
  const rotateY = useSpring(
    useTransform(pointerX, [-0.5, 0.5], [-16, 16]),
    spring,
  )
  const rotateX = useSpring(
    useTransform(pointerY, [-0.5, 0.5], [14, -14]),
    spring,
  )

  const followPointer = (event: PointerEvent<HTMLElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") return
    const bounds = event.currentTarget.getBoundingClientRect()
    pointerX.set((event.clientX - bounds.left) / bounds.width - 0.5)
    pointerY.set((event.clientY - bounds.top) / bounds.height - 0.5)
  }

  const resetPointer = () => {
    pointerX.set(0)
    pointerY.set(0)
  }

  return (
    <m.section
      initial="hidden"
      animate="visible"
      transition={{ staggerChildren: 0.09 }}
      onPointerMove={followPointer}
      onPointerLeave={resetPointer}
      className="mx-auto grid max-w-[91rem] gap-3 px-3 pt-6 md:px-5 lg:h-[max(37rem,min(48rem,calc(100svh-6.25rem)))] lg:grid-cols-12"
    >
      <m.div
        variants={tile}
        className={`${TILE} flex min-h-[27rem] flex-col justify-end bg-[#F9CBD3] p-6 sm:p-9 lg:col-span-7 lg:p-12`}
      >
        <Glow
          className="-left-16 -top-20 h-72 w-72 bg-[#FFE0CC]"
          duration={11}
          x={90}
          y={60}
        />
        <Glow
          className="-right-10 top-10 h-80 w-80 bg-[#DCD2F7]"
          duration={14}
          x={-110}
          y={50}
        />
        <Glow
          className="-bottom-24 left-1/3 h-72 w-72 bg-[#F58FA6]"
          duration={12}
          x={70}
          y={-60}
        />
        <Petals className="text-white/70" />
        <m.h1
          variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
          className="relative font-titulo text-[clamp(3.1rem,14.5vw,5.5rem)] leading-[0.92] tracking-[-0.045em] [word-spacing:0.08em] lg:text-[clamp(4.5rem,7.1vw,6.9rem)]"
        >
          {["Pequeños", "rituales,", "gran belleza."].map((line) => (
            <m.span key={line} variants={word} className="block">
              {line}{" "}
            </m.span>
          ))}
        </m.h1>
        <m.div
          variants={word}
          className="relative mt-7 flex flex-col items-start gap-6 xl:flex-row xl:items-end xl:justify-between"
        >
          <p className="max-w-sm text-lg leading-7">
            Descubre maquillaje, cuidado facial, productos capilares y
            accesorios seleccionados para ti.
          </p>
          <m.a
            href="/#catalogo"
            onClick={(event) => {
              event.preventDefault()
              navigate("/#catalogo")
            }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className="shrink-0 rounded-full bg-tinta px-8 py-4 font-medium text-white transition-colors hover:bg-rosa"
          >
            Explorar productos
          </m.a>
        </m.div>
      </m.div>

      <m.div
        variants={tile}
        className={`${TILE} flex h-80 items-center justify-center bg-white sm:h-96 lg:col-span-5 lg:h-auto`}
        style={{ perspective: 900 }}
      >
        <Glow
          className="left-[8%] top-[5%] h-56 w-56 bg-[#E3DAFA]"
          duration={10}
          x={60}
          y={40}
        />
        <Glow
          className="bottom-[2%] right-[8%] h-56 w-56 bg-[#FFDCC8]"
          duration={13}
          x={-70}
          y={-30}
        />
        <m.img
          src={logoKaba}
          alt="KABA Beauty"
          style={{ rotateX, rotateY }}
          className="relative aspect-square h-[92%] lg:h-auto lg:w-[88%] object-contain drop-shadow-[0_22px_26px_rgba(120,50,70,0.25)]"
        />
      </m.div>
    </m.section>
  )
}
