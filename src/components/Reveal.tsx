import { useState, type ReactNode } from "react"

import { m } from "motion/react"

import { isReturningToStore } from "../lib/router"

/** Hace aparecer su contenido la primera vez que entra en pantalla. */
export default function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const [returning] = useState(isReturningToStore)

  return (
    <m.div
      className={className}
      initial={returning ? false : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </m.div>
  )
}
