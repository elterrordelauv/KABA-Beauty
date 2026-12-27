import { useState } from "react"

import { m } from "motion/react"

import { getFullName, type Product } from "../lib/products"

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

const SPRING = { type: "spring" as const, stiffness: 420, damping: 32 }

/**
 * Botón para agregar al pedido, el mismo en las tarjetas y en la página del
 * producto: al usarlo se abre el selector de cantidad y saltan pétalos.
 */
export default function AddToOrder({
  product,
  quantity,
  onAdd,
  onChangeQuantity,
  size = "compact",
}: {
  product: Product
  quantity: number
  onAdd: (product: Product) => void
  onChangeQuantity: (product: Product, delta: number) => void
  size?: "compact" | "large"
}) {
  const [burst, setBurst] = useState(0)

  const name = getFullName(product)
  const large = size === "large"
  const selected = quantity > 0
  const button = large ? 60 : 44

  const add = () => {
    onAdd(product)
    setBurst((current) => current + 1)
  }

  return (
    <div className="relative">
      <m.div
        role="group"
        aria-label={`Cantidad de ${name} en el pedido`}
        initial={false}
        animate={{ width: large ? "100%" : selected ? 124 : button }}
        transition={SPRING}
        style={{ height: button }}
        className={`flex items-center justify-end overflow-hidden rounded-full bg-tinta text-white ${large ? "" : "shadow-lg"}`}
      >
        {selected && (
          <>
            <button
              type="button"
              onClick={() => onChangeQuantity(product, -1)}
              style={{ width: button }}
              className="h-full shrink-0 rounded-full text-xl transition-colors hover:bg-rosa"
              aria-label={`Quitar una unidad de ${name}`}
            >
              −
            </button>
            <span
              className={`min-w-0 flex-1 whitespace-nowrap text-center font-medium tabular-nums ${large ? "" : "text-sm"}`}
              aria-live="polite"
            >
              {quantity}
              {large && " en tu pedido"}
            </span>
          </>
        )}
        <m.button
          type="button"
          onClick={add}
          initial={false}
          animate={{ width: large && !selected ? "100%" : button }}
          transition={SPRING}
          whileTap={{ scale: large && !selected ? 0.97 : 0.85 }}
          disabled={quantity >= product.stock}
          className="flex h-full shrink-0 items-center justify-center gap-3 rounded-full transition-colors hover:bg-rosa disabled:cursor-not-allowed disabled:opacity-40"
          aria-label={
            selected
              ? `Agregar una unidad de ${name}`
              : `Agregar ${name} al pedido`
          }
        >
          {large && !selected && (
            <span className="whitespace-nowrap font-medium">
              Agregar al pedido
            </span>
          )}
          <span className="text-2xl leading-none">+</span>
        </m.button>
      </m.div>
      {burst > 0 && (
        <span
          key={burst}
          aria-hidden="true"
          className={`pointer-events-none absolute z-10 text-rosa motion-reduce:hidden ${large ? "right-1/2 top-5" : "right-8 top-4"}`}
        >
          {BURST.map((petal, index) => (
            <m.span
              key={index}
              className="absolute"
              initial={{ opacity: 1, x: 0, y: 0, scale: 0.3, rotate: 0 }}
              animate={{
                opacity: [1, 1, 0],
                x: petal.x * (large ? 1.6 : 1),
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
  )
}
