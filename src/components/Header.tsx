import { useEffect, useState } from "react"

import { AnimatePresence, m } from "motion/react"

import Link, { navigate } from "../lib/router"

import logoKaba from "../logoKABA.webp"

const SECTIONS = [
  { href: "/#catalogo", label: "Catálogo" },
  { href: "/#como-comprar", label: "Cómo comprar" },
  { href: "/#nosotros", label: "Visítanos" },
]

export default function Header({
  cartCount,
  onOpenCart,
}: {
  cartCount: number
  onOpenCart: () => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false)
    }

    window.addEventListener("keydown", closeOnEscape)

    return () => window.removeEventListener("keydown", closeOnEscape)
  }, [menuOpen])

  return (
    <header className="sticky top-3 z-30 mx-3 md:mx-5">
      <div className="mx-auto flex h-16 max-w-[88rem] items-center justify-between gap-2 rounded-full border border-white/70 bg-white/90 pl-2.5 pr-2 shadow-[0_10px_40px_-18px_rgba(90,30,50,0.35)] backdrop-blur-xl">
        <button
          className="flex min-w-0 items-center gap-2 rounded-full pr-1 md:gap-2.5"
          onClick={() => navigate("/")}
        >
          <img
            src={logoKaba}
            alt="KABA Beauty"
            className="h-11 w-11 shrink-0 object-cover"
          />
          <span
            aria-hidden="true"
            className="whitespace-nowrap font-titulo text-base max-[359px]:hidden sm:text-lg md:text-xl"
          >
            KABA Beauty
          </span>
        </button>
        <nav
          aria-label="Secciones"
          className="hidden items-center gap-1 text-[0.95rem] md:flex"
        >
          {SECTIONS.map((section) => (
            <Link
              key={section.href}
              href={section.href}
              className="rounded-full px-4 py-2.5 transition-colors hover:bg-rubor"
            >
              {section.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <m.button
            onClick={() => {
              setMenuOpen(false)
              onOpenCart()
            }}
            whileTap={{ scale: 0.94 }}
            className="flex h-11 shrink-0 items-center gap-2 md:h-12 whitespace-nowrap rounded-full bg-tinta pl-4 pr-2.5 text-sm font-medium text-white transition-colors hover:bg-rosa"
            aria-label={`Ver carrito, ${cartCount} productos`}
          >
            <span className="hidden sm:inline">Mi pedido</span>
            <span className="sm:hidden">Pedido</span>
            <m.span
              key={cartCount}
              initial={{ scale: cartCount > 0 ? 1.7 : 1 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 420, damping: 14 }}
              className="flex h-7 min-w-7 items-center justify-center rounded-full bg-petalo px-1.5 text-xs font-semibold tabular-nums text-tinta"
            >
              {cartCount}
            </m.span>
          </m.button>
          <button
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            className="flex h-11 w-11 shrink-0 flex-col items-center justify-center gap-1.5 rounded-full bg-rubor md:hidden"
          >
            <span
              className={`h-0.5 w-5 rounded-full bg-tinta transition-transform duration-300 ${menuOpen ? "translate-y-1 rotate-45" : ""}`}
            />
            <span
              className={`h-0.5 w-5 rounded-full bg-tinta transition-transform duration-300 ${menuOpen ? "-translate-y-1 -rotate-45" : ""}`}
            />
          </button>
        </div>
      </div>
      <AnimatePresence>
        {menuOpen && (
          <m.nav
            aria-label="Menú"
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-0 top-[4.5rem] origin-top rounded-[1.75rem] bg-white p-3 shadow-[0_24px_60px_-20px_rgba(90,30,50,0.45)] md:hidden"
          >
            {SECTIONS.map((section) => (
              <Link
                key={section.href}
                href={section.href}
                onClick={() => setMenuOpen(false)}
                className="block rounded-2xl px-4 py-3 font-titulo text-3xl active:bg-rubor"
              >
                {section.label}
              </Link>
            ))}
          </m.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
