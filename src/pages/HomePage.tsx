import { useMemo } from "react"

import { m } from "motion/react"

import AboutSection from "../components/AboutSection"

import HeroSection from "../components/HeroSection"

import HowToBuySection from "../components/HowToBuySection"

import ProductGrid, { GRID } from "../components/ProductGrid"

import Reveal from "../components/Reveal"

import type { CartItem } from "../hooks/useCart"

import { getFullName, type Product } from "../lib/products"

import { normalizeText } from "../lib/text"

export default function HomePage({
  products,
  loading,
  error,
  cartItems,
  query,
  category,
  onQueryChange,
  onCategoryChange,
  onAdd,
  onChangeQuantity,
}: {
  products: Product[]
  loading: boolean
  error: string
  cartItems: CartItem[]
  query: string
  category: string
  onQueryChange: (query: string) => void
  onCategoryChange: (category: string) => void
  onAdd: (product: Product) => void
  onChangeQuantity: (product: Product, delta: number) => void
}) {
  const visibleProducts = useMemo(() => {
    const normalizedQuery = normalizeText(query.trim())

    return products.filter((product) => {
      const matchesCategory =
        category === "Todas" || product.category === category

      const matchesQuery =
        !normalizedQuery ||
        normalizeText(
          `${getFullName(product)} ${product.description} ${product.category}`,
        ).includes(normalizedQuery)

      return matchesCategory && matchesQuery
    })
  }, [category, products, query])

  const categories = [
    "Todas",
    ...new Set(products.map((product) => product.category)),
  ]

  return (
    <>
      <HeroSection />
      <section
        id="catalogo"
        className="mx-auto max-w-[91rem] scroll-mt-20 px-3 py-14 md:px-5 md:py-20"
      >
        <Reveal className="mb-6 flex flex-col justify-between gap-6 px-2 md:mb-8 md:flex-row md:items-end md:px-5">
          <h2 className="font-titulo text-[clamp(2.6rem,6vw,5rem)] leading-[0.95]">
            Nuestro catálogo
          </h2>
          <label className="flex w-full max-w-sm items-center gap-3 rounded-full border border-linea bg-white px-5 py-3 transition-shadow focus-within:border-rosa focus-within:shadow-[0_0_0_4px_rgba(243,182,192,0.4)]">
            <span className="sr-only">Buscar productos</span>
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 shrink-0 text-rosa"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="6.500" />
              <path d="m16 16 4.500 4.500" />
            </svg>
            <input
              className="w-full bg-transparent text-base outline-none placeholder:text-suave"
              placeholder="Buscar productos..."
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
            />
          </label>
        </Reveal>
        <div className="-mx-3 mb-6 flex gap-1 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => onCategoryChange(item)}
              aria-pressed={category === item}
              className={`relative isolate shrink-0 rounded-full px-5 py-2.5 text-sm transition-colors ${
                category === item ? "text-white" : "hover:text-rosa"
              }`}
            >
              {category === item && (
                <m.span
                  layoutId="categoria-activa"
                  className="absolute inset-0 -z-10 rounded-full bg-tinta"
                  transition={{
                    type: "spring",
                    stiffness: 380,
                    damping: 32,
                  }}
                />
              )}
              {item}
            </button>
          ))}
        </div>
        {loading ? (
          <div role="status" className={GRID}>
            <span className="sr-only">Cargando productos...</span>
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="aspect-[4/5] animate-pulse rounded-[1.75rem] bg-rubor"
              />
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-2xl border border-[#D7A6A0] bg-white p-5 text-sm text-[#8B3C35]"
          >
            {error}
          </div>
        ) : visibleProducts.length === 0 ? (
          <p className="py-16 text-center text-suave">
            {query.trim()
              ? "No encontramos productos con esa búsqueda."
              : "Aún no hay productos publicados en esta categoría."}
          </p>
        ) : (
          <ProductGrid
            products={visibleProducts}
            catalog={products}
            cartItems={cartItems}
            onAdd={onAdd}
            onChangeQuantity={onChangeQuantity}
            showInvite={!query.trim()}
          />
        )}
      </section>
      <HowToBuySection />
      <AboutSection />
    </>
  )
}
