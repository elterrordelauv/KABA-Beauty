import { useState } from "react"

import { AnimatePresence, m } from "motion/react"

import type { CartItem } from "../hooks/useCart"

import { getVariants, type Product } from "../lib/products"

import { isReturningToStore } from "../lib/router"

import { WHATSAPP_CONTACT_URL } from "../lib/whatsapp"

import { Blossom } from "./Petals"

import ProductCard from "./ProductCard"

import Reveal from "./Reveal"

export const GRID =
  "grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-4"

// Con pocos productos, una invitación ocupa las columnas libres de la última
// fila. Las clases van completas para que Tailwind las detecte.
const INVITE_SPAN: Record<number, string> = {
  0: "col-span-full",
  1: "col-span-1 sm:col-span-2 lg:col-span-3",
  2: "col-span-2 sm:col-span-1 lg:col-span-2",
  3: "col-span-1 sm:col-span-3 lg:col-span-1",
}

export default function ProductGrid({
  products,
  catalog,
  cartItems,
  onAdd,
  onChangeQuantity,
  showInvite = true,
}: {
  products: Product[]
  /** Todos los productos, para saber qué otros colores existen. */
  catalog: Product[]
  cartItems: CartItem[]
  onAdd: (product: Product) => void
  onChangeQuantity: (product: Product, delta: number) => void
  showInvite?: boolean
}) {
  const inviteSpan = showInvite ? INVITE_SPAN[products.length] : undefined

  const [returning] = useState(isReturningToStore)

  return (
    <div className={`relative ${GRID}`}>
      <AnimatePresence mode="popLayout">
        {products.map((product, index) => (
          <m.div
            key={product.id}
            layout
            initial={returning ? false : { opacity: 0, y: 40 }}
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
              variants={getVariants(catalog, product)}
              quantityInCart={
                cartItems.find((item) => item.product.id === product.id)
                  ?.quantity ?? 0
              }
              onAdd={onAdd}
              onChangeQuantity={onChangeQuantity}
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
            className="group relative flex min-h-56 w-full flex-col justify-end overflow-hidden rounded-[1.75rem] bg-petalo p-5 sm:p-8"
          >
            <span
              aria-hidden="true"
              className="absolute -right-[12%] -top-[18%] aspect-square w-[85%] max-w-[30rem] text-white/50 transition-transform duration-1000 ease-out group-hover:rotate-45 group-hover:scale-110"
            >
              <Blossom className="girar h-full w-full" />
            </span>
            <span className="relative font-titulo text-xl leading-tight sm:text-3xl lg:text-4xl">
              ¿Buscas algo más?
            </span>
            <span className="relative mt-2 max-w-sm text-sm leading-6 sm:text-base">
              Escríbenos por WhatsApp y te contamos qué más tenemos en la
              tienda.
            </span>
          </a>
        </Reveal>
      )}
    </div>
  )
}
