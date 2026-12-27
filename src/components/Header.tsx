import logoKaba from "../logoKABA.webp"

export default function Header({
  cartCount,

  onOpenCart,
}: {
  cartCount: number

  onOpenCart: () => void
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E4D8D0] bg-[#FAF8F5]/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-5 md:h-[84px] md:gap-4 md:px-10">
        <button
          className="flex items-center gap-2.5 md:gap-3.5"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <img
            src={logoKaba}
            alt="KABA Beauty"
            className="h-11 w-11 shrink-0 object-cover md:h-14 md:w-14"
          />
          <span className="whitespace-nowrap font-serif text-base tracking-[0.06em] sm:text-2xl sm:tracking-[0.14em]">
            KABA <span className="text-[#B8866A]">Beauty</span>
          </span>
        </button>
        <nav className="hidden items-center gap-8 text-sm md:flex">
          <a href="#catalogo" className="hover:text-[#B8866A]">
            Catálogo
          </a>
          <a href="#nosotros" className="hover:text-[#B8866A]">
            Nosotros
          </a>
        </nav>
        <button
          onClick={onOpenCart}
          className="shrink-0 whitespace-nowrap border border-[#B8866A] px-3 py-2 text-sm md:px-4 transition-colors hover:bg-[#B8866A] hover:text-white"
          aria-label={`Ver carrito, ${cartCount} productos`}
        >
          Mi pedido ({cartCount})
        </button>
      </div>
      <nav
        aria-label="Secciones"
        className="flex justify-center gap-10 border-t border-[#E4D8D0] text-sm md:hidden"
      >
        <a href="#catalogo" className="px-3 py-2.5">
          Catálogo
        </a>
        <a href="#nosotros" className="px-3 py-2.5">
          Nosotros
        </a>
      </nav>
    </header>
  )
}
