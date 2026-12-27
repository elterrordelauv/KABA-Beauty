import { AnimatePresence, m } from "motion/react"

import { formatCLP, getFullName, getProductImages } from "../lib/products"

import type { CartItem } from "../hooks/useCart"

import useDialog from "../hooks/useDialog"

import { PetalShape } from "./Petals"

export default function CartDrawer({
  items,
  subtotal,
  error,
  onClose,
  onChangeQuantity,
  onRemove,
  onCheckout,
}: {
  items: CartItem[]
  subtotal: number
  error: string
  onClose: () => void
  onChangeQuantity: (product: CartItem["product"], delta: number) => void
  onRemove: (productId: string) => void
  onCheckout: () => void
}) {
  const dialogRef = useDialog<HTMLElement>(onClose)

  return (
    <m.div
      className="fixed inset-0 z-50 flex justify-end bg-tinta/45 backdrop-blur-[2px]"
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <m.aside
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        className="flex h-full w-full max-w-md flex-col bg-nacar p-5 shadow-2xl outline-none sm:rounded-l-[2.5rem] sm:p-7"
        onClick={(event) => event.stopPropagation()}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 320, damping: 36 }}
      >
        <div className="flex items-center justify-between border-b border-linea pb-4">
          <h2 id="cart-title" className="font-titulo text-3xl">
            Tu pedido
          </h2>
          <button
            onClick={onClose}
            className="h-11 w-11 rounded-full transition-colors hover:bg-rubor"
            aria-label="Cerrar carrito"
          >
            ✕
          </button>
        </div>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
            <m.span
              className="text-petalo"
              animate={{ rotate: [-8, 8, -8], y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <PetalShape size={64} />
            </m.span>
            <p className="text-suave">Tu pedido está vacío.</p>
            <button
              onClick={onClose}
              className="rounded-full bg-tinta px-6 py-3 text-sm text-white transition-colors hover:bg-rosa"
            >
              Ver productos
            </button>
          </div>
        ) : (
          <>
            <div className="-mx-1 flex-1 overflow-y-auto overflow-x-hidden px-1">
              <AnimatePresence initial={false}>
                {items.map(({ product, quantity }) => {
                  const image = getProductImages(product)[0]

                  return (
                    <m.div
                      key={product.id}
                      exit={{ opacity: 0, x: 60, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden border-b border-linea"
                    >
                      <div className="flex gap-4 py-4">
                        <div className="h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-rubor">
                          {image && (
                            <img
                              src={image}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-titulo text-lg leading-snug">
                            {product.name}
                          </p>
                          {product.variant_name && (
                            <p className="text-sm text-suave">
                              {product.variant_name}
                            </p>
                          )}
                          <p className="mt-1 text-sm">
                            {formatCLP(product.price)}
                          </p>
                          <div className="mt-2 flex items-center justify-between text-sm">
                            <div className="flex items-center rounded-full bg-tinta text-white">
                              <button
                                onClick={() => onChangeQuantity(product, -1)}
                                className="h-11 w-11 rounded-full text-lg transition-colors hover:bg-rosa"
                                aria-label={`Quitar una unidad de ${getFullName(product)}`}
                              >
                                −
                              </button>
                              <span className="min-w-7 text-center tabular-nums">
                                {quantity}
                              </span>
                              <button
                                onClick={() => onChangeQuantity(product, 1)}
                                disabled={quantity >= product.stock}
                                aria-label={`Agregar una unidad de ${getFullName(product)}`}
                                className="h-11 w-11 rounded-full text-lg transition-colors hover:bg-rosa disabled:opacity-30"
                              >
                                +
                              </button>
                            </div>
                            <button
                              onClick={() => onRemove(product.id)}
                              className="py-3 pl-3 text-suave underline underline-offset-4 hover:text-rosa"
                            >
                              Quitar
                            </button>
                          </div>
                        </div>
                      </div>
                    </m.div>
                  )
                })}
              </AnimatePresence>
            </div>
            <div className="border-t border-linea pt-4">
              <div className="mb-4 flex items-baseline justify-between">
                <span>Total referencial</span>
                <m.span
                  key={subtotal}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="font-titulo text-2xl"
                >
                  {formatCLP(subtotal)}
                </m.span>
              </div>
              <m.button
                onClick={onCheckout}
                whileTap={{ scale: 0.97 }}
                className="w-full rounded-full bg-tinta px-4 py-4 text-white transition-colors hover:bg-rosa"
              >
                Continuar por WhatsApp
              </m.button>
              {error && (
                <p role="alert" className="mt-3 text-sm text-[#8B3C35]">
                  {error}
                </p>
              )}
              <p className="mt-3 text-center text-xs text-suave">
                El pago y el despacho se coordinan directamente con la tienda.
              </p>
            </div>
          </>
        )}
      </m.aside>
    </m.div>
  )
}
