import { useState } from "react"

import { AnimatePresence, m } from "motion/react"

import { formatCLP, getProductImages, type Product } from "../lib/products"

import { PetalShape } from "./Petals"

const BURST = Array.from({ length: 9 }, (_, index) => {
  const angle = (index / 9) * Math.PI * 2
  const distance = 70 + (index % 3) * 24

  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance - 30,
    rotate: 120 + index * 45,
    size: 12 + (index % 3) * 5,
  }
})

export default function ProductCard({
  product,
  quantityInCart,
  onOpenDetails,
  onAdd,
  onChangeQuantity,
}: {
  product: Product
  quantityInCart: number
  onOpenDetails: (product: Product) => void
  onAdd: (product: Product) => void
  onChangeQuantity: (product: Product, delta: number) => void
}) {
  const image = getProductImages(product)[0]
  const [burst, setBurst] = useState(0)

  const add = () => {
    onAdd(product)
    setBurst((current) => current + 1)
  }

  return (
    <article className="group flex h-full flex-col">
      <div className="relative">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[0.5rem_2.75rem_0.5rem_2.75rem] bg-rubor shadow-[0_18px_40px_-26px_rgba(120,40,60,0.55)] transition-shadow duration-500 group-hover:shadow-[0_28px_50px_-24px_rgba(120,40,60,0.6)]">
          <button
            type="button"
            onClick={() => onOpenDetails(product)}
            className="h-full w-full text-left"
            aria-label={`Ver detalles de ${product.name}`}
          >
            {image ? (
              <img
                src={image}
                alt={product.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
              />
            ) : (
              <span className="flex h-full items-center justify-center p-5 text-center font-serif text-xl text-rosa">
                {product.name}
              </span>
            )}
          </button>
          {product.stock < 1 && (
            <span className="absolute left-3 top-3 rounded-full bg-tinta px-3 py-1 text-xs text-white">
              Agotado
            </span>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={() => onOpenDetails(product)}
        className="mt-4 block w-full text-left"
      >
        <span className="block font-serif text-lg leading-snug transition-colors group-hover:text-rosa">
          {product.name}
        </span>
        <span className="mt-1 block text-sm text-suave">
          {product.category}
        </span>
        <span className="mt-1.5 block font-medium">
          {formatCLP(product.price)}
        </span>
      </button>
      {product.stock > 0 && (
        <div className="relative mt-auto pt-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {quantityInCart > 0 ? (
              <m.div
                key="cantidad"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: "spring", stiffness: 380, damping: 24 }}
                role="group"
                className="flex items-center justify-between rounded-full bg-tinta p-1 text-white"
                aria-label={`Cantidad de ${product.name} en el pedido`}
              >
                <button
                  type="button"
                  onClick={() => onChangeQuantity(product, -1)}
                  className="h-10 w-10 rounded-full text-xl transition-colors hover:bg-white/15"
                  aria-label={`Quitar una unidad de ${product.name}`}
                >
                  −
                </button>
                <span
                  className="min-w-8 text-center tabular-nums"
                  aria-live="polite"
                >
                  {quantityInCart}
                </span>
                <button
                  type="button"
                  onClick={add}
                  disabled={quantityInCart >= product.stock}
                  className="h-10 w-10 rounded-full text-xl transition-colors hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label={`Agregar una unidad de ${product.name}`}
                >
                  +
                </button>
              </m.div>
            ) : (
              <m.button
                key="agregar"
                type="button"
                onClick={add}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 380, damping: 24 }}
                className="h-12 w-full rounded-full bg-tinta text-sm font-medium text-white transition-colors hover:bg-rosa"
              >
                Agregar al pedido
              </m.button>
            )}
          </AnimatePresence>
          {burst > 0 && (
            <span
              key={burst}
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-6 z-10 text-rosa motion-reduce:hidden"
            >
              {BURST.map((petal, index) => (
                <m.span
                  key={index}
                  className="absolute"
                  initial={{ opacity: 1, x: 0, y: 0, scale: 0.3, rotate: 0 }}
                  animate={{
                    opacity: [1, 1, 0],
                    x: petal.x,
                    y: petal.y,
                    scale: 1,
                    rotate: petal.rotate,
                  }}
                  transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
                >
                  <PetalShape size={petal.size} />
                </m.span>
              ))}
            </span>
          )}
        </div>
      )}
    </article>
  )
}
