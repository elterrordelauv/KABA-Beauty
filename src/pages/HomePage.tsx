import { useEffect, useMemo, useRef, useState } from "react"

import { AnimatePresence, LazyMotion, MotionConfig, domMax, m } from "motion/react"

import AboutSection from "../components/AboutSection"
import CartDrawer from "../components/CartDrawer"
import Footer from "../components/Footer"
import Header from "../components/Header"

import HeroSection from "../components/HeroSection"

import HowToBuySection from "../components/HowToBuySection"

import { Blossom } from "../components/Petals"

import ProductCard from "../components/ProductCard"

import ProductDetailModal from "../components/ProductDetailModal"

import Reveal from "../components/Reveal"

import type { CartItem } from "../hooks/useCart"

import type { Product } from "../lib/products"

// Ignora mayúsculas y tildes: "champu" encuentra "Champú".
const normalizeText = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("es")

const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER ?? "").replace(
  /\D/g,

  "",
)

const WHATSAPP_CONTACT_URL = WHATSAPP_NUMBER
  ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hola, quisiera conocer más sobre KABA Beauty.")}`
  : null

// Con pocos productos, una invitación ocupa las columnas libres de la última
// fila. Las clases van completas para que Tailwind las detecte.
const INVITE_SPAN: Record<number, string> = {
  1: "col-span-1 sm:col-span-2 lg:col-span-3",
  2: "col-span-2 sm:col-span-1 lg:col-span-2",
  3: "col-span-1 sm:col-span-3 lg:col-span-1",
}

export default function HomePage({
  products,

  loading,

  error,

  cartItems,

  cartCount,

  subtotal,

  addToCart,

  changeQuantity,

  removeFromCart,
}: {
  products: Product[]

  loading: boolean

  error: string

  cartItems: CartItem[]

  cartCount: number

  subtotal: number

  addToCart: (product: Product, quantity?: number) => void

  changeQuantity: (product: Product, delta: number) => void

  removeFromCart: (productId: string) => void
}) {
  const [cartOpen, setCartOpen] = useState(false)

  const [cartError, setCartError] = useState("")

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

  const [detailQuantity, setDetailQuantity] = useState(1)

  const [query, setQuery] = useState("")

  const [category, setCategory] = useState("Todas")

  const dialogOpen = useRef(false)

  // Cada ventana agrega una entrada al historial, para que el botón "atrás" del
  // celular la cierre en vez de salir de la tienda.
  useEffect(() => {
    const onPopState = () => {
      dialogOpen.current = false
      setCartOpen(false)
      setSelectedProduct(null)
    }

    window.addEventListener("popstate", onPopState)

    return () => window.removeEventListener("popstate", onPopState)
  }, [])

  const trackDialogOpen = () => {
    if (dialogOpen.current) return
    dialogOpen.current = true
    window.history.pushState({}, "")
  }

  const closeDialog = () => {
    setCartOpen(false)
    setSelectedProduct(null)

    if (!dialogOpen.current) return
    dialogOpen.current = false
    window.history.back()
  }

  const openCart = () => {
    trackDialogOpen()
    setCartOpen(true)
  }

  const openProductDetails = (product: Product) => {
    const quantityInCart =
      cartItems.find((item) => item.product.id === product.id)?.quantity ?? 0

    trackDialogOpen()

    setSelectedProduct(product)

    setDetailQuantity(Math.min(1, Math.max(0, product.stock - quantityInCart)))
  }

  const detailAvailableToAdd = selectedProduct
    ? Math.max(
        0,

        selectedProduct.stock -
          (cartItems.find((item) => item.product.id === selectedProduct.id)
            ?.quantity ?? 0),
      )
    : 0

  const visibleProducts = useMemo(() => {
    const normalizedQuery = normalizeText(query.trim())

    return products.filter((product) => {
      const matchesCategory =
        category === "Todas" || product.category === category

      const matchesQuery =
        !normalizedQuery ||
        normalizeText(
          `${product.name} ${product.description} ${product.category}`,
        ).includes(normalizedQuery)

      return product.active && matchesCategory && matchesQuery
    })
  }, [category, products, query])

  const sendWhatsAppOrder = () => {
    if (!WHATSAPP_NUMBER) {
      setCartError(
        "Configura VITE_WHATSAPP_NUMBER con el número de WhatsApp del negocio para recibir pedidos.",
      )

      return
    }

    if (!cartItems.length) return

    setCartError("")

    const lines = cartItems.map(
      ({ product, quantity }) => `• ${product.name} x${quantity}`,
    )

    const message = [
      "Hola, quiero hacer este pedido en KABA Beauty:",

      "",

      ...lines,

      "",

      "¿Me confirman disponibilidad, despacho y forma de pago?",
    ].join("\n")

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,

      "_blank",

      "noopener,noreferrer",
    )
  }

  const categories = [
    "Todas",
    ...new Set(
      products
        .filter((product) => product.active)
        .map((product) => product.category),
    ),
  ]

  const inviteSpan = query.trim() ? undefined : INVITE_SPAN[visibleProducts.length]

  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen bg-nacar text-tinta">
          <Header cartCount={cartCount} onOpenCart={openCart} />
          <main>
            <HeroSection />
            <section
              id="catalogo"
              className="mx-auto max-w-7xl scroll-mt-[6.5rem] px-5 py-16 md:scroll-mt-20 md:px-10 md:py-24"
            >
              <Reveal className="mb-8 flex flex-col justify-between gap-6 md:mb-10 md:flex-row md:items-end">
                <h2 className="font-serif text-4xl leading-[1.1] tracking-[-0.01em] md:text-6xl">
                  Nuestro <i className="text-rosa">catálogo</i>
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
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </label>
              </Reveal>
              <div className="-mx-5 mb-8 flex gap-1 overflow-x-auto px-5 pb-2 md:mx-0 md:px-0">
                {categories.map((item) => (
                  <button
                    key={item}
                    onClick={() => setCategory(item)}
                    aria-pressed={category === item}
                    className={`relative isolate shrink-0 rounded-full px-5 py-2.5 text-sm transition-colors ${
                      category === item ? "text-white" : "hover:text-rosa"
                    }`}
                  >
                    {category === item && (
                      <m.span
                        layoutId="categoria-activa"
                        className="absolute inset-0 -z-10 rounded-full bg-rosa"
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
                <div
                  role="status"
                  className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6"
                >
                  <span className="sr-only">Cargando productos...</span>
                  {[0, 1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="aspect-[4/5] animate-pulse rounded-[0.5rem_2.75rem_0.5rem_2.75rem] bg-rubor"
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
                <div className="relative grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
                  <AnimatePresence mode="popLayout">
                    {visibleProducts.map((product, index) => (
                      <m.div
                        key={product.id}
                        layout
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{
                          duration: 0.6,
                          delay: (index % 4) * 0.07,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                      >
                        <ProductCard
                          product={product}
                          quantityInCart={
                            cartItems.find(
                              (item) => item.product.id === product.id,
                            )?.quantity ?? 0
                          }
                          onOpenDetails={openProductDetails}
                          onAdd={addToCart}
                          onChangeQuantity={changeQuantity}
                        />
                      </m.div>
                    ))}
                  </AnimatePresence>
                  {inviteSpan && WHATSAPP_CONTACT_URL && (
                    <Reveal delay={0.12} className={`flex ${inviteSpan}`}>
                      <a
                        href={WHATSAPP_CONTACT_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="group relative flex min-h-56 w-full flex-col justify-end overflow-hidden rounded-[0.5rem_2.75rem_0.5rem_2.75rem] bg-gradient-to-br from-rubor to-petalo p-5 sm:p-8"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute -right-[12%] -top-[18%] aspect-square w-[85%] max-w-[30rem] text-white/50 transition-transform duration-1000 ease-out group-hover:rotate-45 group-hover:scale-110"
                        >
                          <Blossom className="girar h-full w-full" />
                        </span>
                        <span className="relative font-serif text-xl leading-tight sm:text-3xl lg:text-4xl">
                          ¿Buscas algo más?
                        </span>
                        <span className="relative mt-2 max-w-sm text-sm leading-6 sm:text-base">
                          Escríbenos por WhatsApp y te contamos qué más tenemos
                          en la tienda.
                        </span>
                      </a>
                    </Reveal>
                  )}
                </div>
              )}
            </section>
            <HowToBuySection />
            <AboutSection />
          </main>
          <Footer />
          {WHATSAPP_CONTACT_URL && (
            <m.a
              href={WHATSAPP_CONTACT_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="Escríbenos por WhatsApp"
              initial={{ scale: 0, rotate: -60 }}
              animate={{ scale: 1, rotate: 0 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.92 }}
              transition={{ type: "spring", stiffness: 260, damping: 16 }}
              className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-7 w-7"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12.04 2a9.9 9.9 0 0 0-8.48 15.01L2.2 22l5.12-1.34A9.93 9.93 0 1 0 12.04 2Zm0 18.08a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3.04.8.81-2.96-.2-.31a8.14 8.14 0 1 1 6.86 3.78Zm4.47-6.1c-.24-.12-1.43-.7-1.65-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.94-1.2-.72-.64-1.2-1.43-1.34-1.67-.14-.24-.02-.37.1-.49.1-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.46-.4-.4-.54-.4h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.7 2.6 4.12 3.64.58.25 1.03.4 1.38.51.58.18 1.1.15 1.51.09.46-.07 1.43-.58 1.63-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z" />
              </svg>
            </m.a>
          )}
          <AnimatePresence>
            {selectedProduct && (
              <ProductDetailModal
                key="detalle"
                product={selectedProduct}
                availableToAdd={detailAvailableToAdd}
                quantity={detailQuantity}
                onQuantityChange={setDetailQuantity}
                onAddToCart={() => {
                  addToCart(selectedProduct, detailQuantity)
                  closeDialog()
                }}
                onClose={closeDialog}
              />
            )}
            {cartOpen && (
              <CartDrawer
                key="carrito"
                items={cartItems}
                subtotal={subtotal}
                error={cartError}
                onClose={closeDialog}
                onChangeQuantity={changeQuantity}
                onRemove={removeFromCart}
                onCheckout={sendWhatsAppOrder}
              />
            )}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </LazyMotion>
  )
}
