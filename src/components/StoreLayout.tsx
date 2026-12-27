import { useEffect, useRef, useState, type ReactNode } from "react"

import { AnimatePresence, LazyMotion, MotionConfig, domMax, m } from "motion/react"

import type { CartItem } from "../hooks/useCart"

import { getFullName, type Product } from "../lib/products"

import { WHATSAPP_CONTACT_URL, whatsappUrl } from "../lib/whatsapp"

import CartDrawer from "./CartDrawer"

import Footer from "./Footer"

import Header from "./Header"

/** Encabezado, carrito y pie que comparten todas las páginas de la tienda. */
export default function StoreLayout({
  cartItems,
  cartCount,
  subtotal,
  changeQuantity,
  removeFromCart,
  children,
}: {
  cartItems: CartItem[]
  cartCount: number
  subtotal: number
  changeQuantity: (product: Product, delta: number) => void
  removeFromCart: (productId: string) => void
  children: (openCart: () => void) => ReactNode
}) {
  const [cartOpen, setCartOpen] = useState(false)
  const [cartError, setCartError] = useState("")

  const cartInHistory = useRef(false)

  // El carrito agrega una entrada al historial, para que el botón "atrás" del
  // celular lo cierre en vez de salir de la página.
  useEffect(() => {
    const onPopState = () => {
      cartInHistory.current = false
      setCartOpen(false)
    }

    window.addEventListener("popstate", onPopState)

    return () => window.removeEventListener("popstate", onPopState)
  }, [])

  const openCart = () => {
    if (!cartInHistory.current) {
      cartInHistory.current = true
      window.history.pushState({}, "")
    }

    setCartOpen(true)
  }

  const closeCart = () => {
    setCartOpen(false)

    if (!cartInHistory.current) return
    cartInHistory.current = false
    window.history.back()
  }

  const sendWhatsAppOrder = () => {
    if (!cartItems.length) return

    const url = whatsappUrl(
      [
        "Hola, quiero hacer este pedido en KABA Beauty:",
        "",
        ...cartItems.map(
          ({ product, quantity }) => `• ${getFullName(product)} x${quantity}`,
        ),
        "",
        "¿Me confirman disponibilidad, despacho y forma de pago?",
      ].join("\n"),
    )

    if (!url) {
      setCartError(
        "Configura VITE_WHATSAPP_NUMBER con el número de WhatsApp del negocio para recibir pedidos.",
      )
      return
    }

    setCartError("")
    window.open(url, "_blank", "noopener,noreferrer")
  }

  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen overflow-x-clip bg-nacar text-tinta">
          <Header cartCount={cartCount} onOpenCart={openCart} />
          <main>{children(openCart)}</main>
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
            {cartOpen && (
              <CartDrawer
                key="carrito"
                items={cartItems}
                subtotal={subtotal}
                error={cartError}
                onClose={closeCart}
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
