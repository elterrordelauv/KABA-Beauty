import { m } from "motion/react"

import logoKaba from "../logoKABA.webp"

const SECTIONS = [
  { href: "#catalogo", label: "Catálogo" },
  { href: "#como-comprar", label: "Cómo comprar" },
  { href: "#nosotros", label: "Visítanos" },
]

export default function Header({
  cartCount,
  onOpenCart,
}: {
  cartCount: number
  onOpenCart: () => void
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-linea bg-nacar/95 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-5 md:h-20 md:px-10">
        <button
          className="flex items-center gap-2.5 md:gap-3.5"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <m.img
            src={logoKaba}
            alt="KABA Beauty"
            className="h-11 w-11 shrink-0 object-cover md:h-14 md:w-14"
            whileHover={{ rotate: 18, scale: 1.08 }}
            transition={{ type: "spring", stiffness: 200, damping: 12 }}
          />
          <span className="whitespace-nowrap font-serif text-base min-[360px]:text-lg sm:text-2xl">
            KABA <span className="italic text-rosa">Beauty</span>
          </span>
        </button>
        <nav
          aria-label="Secciones"
          className="hidden items-center gap-9 text-sm md:flex"
        >
          {SECTIONS.map((section) => (
            <a
              key={section.href}
              href={section.href}
              className="relative py-2 after:absolute after:inset-x-0 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-rosa after:transition-transform after:duration-300 hover:text-rosa hover:after:scale-x-100"
            >
              {section.label}
            </a>
          ))}
        </nav>
        <m.button
          onClick={onOpenCart}
          whileTap={{ scale: 0.94 }}
          className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-tinta py-2 pl-4 pr-2 text-sm text-white transition-colors hover:bg-rosa"
          aria-label={`Ver carrito, ${cartCount} productos`}
        >
          Mi pedido
          <m.span
            key={cartCount}
            initial={{ scale: cartCount > 0 ? 1.7 : 1 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 420, damping: 14 }}
            className="flex h-6 min-w-6 items-center justify-center rounded-full bg-petalo px-1.5 text-xs font-semibold tabular-nums text-tinta"
          >
            {cartCount}
          </m.span>
        </m.button>
      </div>
      <nav
        aria-label="Secciones"
        className="flex justify-center gap-3 border-t border-linea text-sm md:hidden"
      >
        {SECTIONS.map((section) => (
          <a
            key={section.href}
            href={section.href}
            className="whitespace-nowrap px-2.5 py-2.5"
          >
            {section.label}
          </a>
        ))}
      </nav>
    </header>
  )
}
