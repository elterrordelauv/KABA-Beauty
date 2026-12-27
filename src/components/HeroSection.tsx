import { useRef, type PointerEvent } from "react"

import {
  m,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react"

import logoKaba from "../logoKABA.webp"

import Petals, { PetalShape } from "./Petals"

const EASE = [0.16, 1, 0.3, 1] as const

const TICKER = [
  "Maquillaje",
  "Cuidado facial",
  "Cuidado capilar",
  "Accesorios",
]

const word = {
  hidden: { opacity: 0, y: "0.55em", rotate: 4 },
  visible: {
    opacity: 1,
    y: 0,
    rotate: 0,
    transition: { duration: 0.9, ease: EASE },
  },
}

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  })
  const logoY = useTransform(scrollYProgress, [0, 1], [0, 110])
  const textY = useTransform(scrollYProgress, [0, 1], [0, 50])

  // El logo se inclina suavemente siguiendo el puntero.
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const spring = { stiffness: 90, damping: 16 }
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-14, 14]), spring)
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [12, -12]), spring)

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
    <>
      <section
        ref={sectionRef}
        onPointerMove={followPointer}
        onPointerLeave={resetPointer}
        className="relative overflow-hidden bg-gradient-to-br from-[#FCEBEC] via-rubor to-[#F6C5CD]"
      >
        <Petals className="text-[#E98FA0]/70" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 pb-14 pt-10 md:px-10 md:py-16 lg:min-h-[min(44rem,calc(100svh-9rem))] lg:grid-cols-[1.1fr_0.9fr]">
          <m.div style={reduceMotion ? undefined : { y: textY }}>
            <m.h1
              initial="hidden"
              animate="visible"
              transition={{ staggerChildren: 0.12, delayChildren: 0.1 }}
              className="font-serif text-[clamp(3rem,13vw,4.5rem)] leading-[1.02] tracking-[-0.02em] text-tinta lg:text-[clamp(4.5rem,7.4vw,6.75rem)]"
            >
              <m.span variants={word} className="inline-block origin-left">
                Pequeños
              </m.span>{" "}
              <m.span variants={word} className="inline-block origin-left">
                rituales,
              </m.span>{" "}
              <br />
              <m.span
                variants={word}
                className="inline-block origin-left italic text-rosa"
              >
                gran
              </m.span>{" "}
              <m.span
                variants={word}
                className="inline-block origin-left italic text-rosa"
              >
                belleza.
              </m.span>
            </m.h1>
            <m.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.55, ease: EASE }}
            >
              <p className="mt-6 max-w-md text-lg leading-8 text-[#6A4850]">
                Descubre maquillaje, cuidado facial, productos capilares y
                accesorios seleccionados para ti.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
                <m.a
                  href="#catalogo"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="inline-block rounded-full bg-tinta px-8 py-4 text-white shadow-[0_14px_30px_-12px_rgba(59,30,38,0.6)] transition-colors hover:bg-rosa"
                >
                  Explorar productos
                </m.a>
                <a
                  href="#nosotros"
                  className="py-2 text-tinta underline decoration-rosa/50 underline-offset-[6px] hover:decoration-rosa"
                >
                  Visítanos en Reñaca
                </a>
              </div>
            </m.div>
          </m.div>

          <m.div
            style={reduceMotion ? undefined : { y: logoY }}
            className="mx-auto w-full max-w-[21rem] sm:max-w-[25rem] lg:max-w-[30rem]"
          >
            <m.div
              initial={{ opacity: 0, scale: 0.7, rotate: -25 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 1.3, delay: 0.15, ease: EASE }}
              className="relative aspect-square"
              style={{ perspective: 900 }}
            >
              <div
                aria-hidden="true"
                className="nacar absolute inset-[9%] rounded-full blur-xl"
              />
              <svg
                viewBox="0 0 400 400"
                className="girar absolute inset-0 h-full w-full text-tinta"
                aria-hidden="true"
              >
                <defs>
                  <path
                    id="anillo-logo"
                    d="M200 200m-184 0a184 184 0 1 1 368 0a184 184 0 1 1 -368 0"
                  />
                </defs>
                <text
                  fill="currentColor"
                  className="font-serif text-[17px] italic"
                >
                  <textPath href="#anillo-logo" textLength="1140">
                    tu belleza, a tu manera ✿ Reñaca ✿ tu belleza, a tu manera ✿
                    Reñaca ✿ tu belleza, a tu manera ✿ Reñaca ✿
                  </textPath>
                </text>
              </svg>
              <m.img
                src={logoKaba}
                alt="KABA Beauty"
                style={{ rotateX, rotateY }}
                className="absolute inset-[7%] h-[86%] w-[86%] object-cover drop-shadow-[0_24px_30px_rgba(120,50,70,0.28)]"
              />
            </m.div>
          </m.div>
        </div>
      </section>

      <div
        aria-hidden="true"
        className="overflow-hidden bg-tinta py-4 text-rubor"
      >
        <div className="cinta flex w-max">
          {[0, 1].map((half) => (
            <div key={half} className="flex shrink-0">
              {[...TICKER, ...TICKER, ...TICKER].map((item, index) => (
                <span
                  key={index}
                  className="flex items-center whitespace-nowrap font-serif text-xl italic md:text-2xl"
                >
                  {item}
                  <PetalShape size={14} className="mx-7 text-petalo" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
