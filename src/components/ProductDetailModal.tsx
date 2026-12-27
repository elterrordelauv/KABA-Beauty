import { useEffect, useState } from "react"

import { AnimatePresence, m } from "motion/react"

import useDialog from "../hooks/useDialog"

import { formatCLP, getProductImages, type Product } from "../lib/products"

export default function ProductDetailModal({
  product,
  availableToAdd,
  quantity,
  onQuantityChange,
  onAddToCart,
  onClose,
}: {
  product: Product
  availableToAdd: number
  quantity: number
  onQuantityChange: (quantity: number) => void
  onAddToCart: () => void
  onClose: () => void
}) {
  const dialogRef = useDialog<HTMLElement>(onClose)

  const images = getProductImages(product)
  const [selectedImage, setSelectedImage] = useState(0)
  const image = images[selectedImage]

  useEffect(() => {
    setSelectedImage(0)
  }, [product.id])

  return (
    <m.div
      className="fixed inset-0 z-40 flex items-end justify-center bg-tinta/50 backdrop-blur-[2px] md:items-center md:p-6"
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <m.section
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-detail-title"
        className="relative max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-t-[2rem] bg-nacar shadow-2xl outline-none md:grid md:grid-cols-2 md:rounded-[0.75rem_3.5rem_0.75rem_3.5rem]"
        onClick={(event) => event.stopPropagation()}
        initial={{ y: 90, scale: 0.95, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 60, scale: 0.97, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-lg shadow-sm transition-colors hover:bg-rubor"
          aria-label="Cerrar detalles del producto"
        >
          ✕
        </button>
        <div className="flex flex-col">
          <div
            className={`relative aspect-[5/4] overflow-hidden md:aspect-auto md:min-h-[30rem] md:flex-1 ${
              image ? "bg-white" : "bg-rubor"
            }`}
          >
            {image ? (
              <AnimatePresence initial={false}>
                <m.img
                  key={image}
                  src={image}
                  alt={`${product.name}${
                    images.length > 1 ? `, foto ${selectedImage + 1}` : ""
                  }`}
                  className="absolute inset-0 h-full w-full object-contain"
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                />
              </AnimatePresence>
            ) : (
              <div className="flex h-full min-h-64 items-center justify-center p-8 text-center font-serif text-3xl text-rosa">
                {product.name}
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto p-3">
              {images.map((thumbnail, index) => (
                <button
                  type="button"
                  key={thumbnail}
                  onClick={() => setSelectedImage(index)}
                  aria-label={`Ver foto ${index + 1} de ${product.name}`}
                  aria-pressed={selectedImage === index}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-colors ${
                    selectedImage === index
                      ? "border-rosa"
                      : "border-transparent"
                  }`}
                >
                  <img
                    src={thumbnail}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col p-6 md:p-10">
          <h2
            id="product-detail-title"
            className="font-serif text-3xl leading-tight md:pr-10 md:text-4xl"
          >
            {product.name}
          </h2>
          <p className="mt-2 text-suave">{product.category}</p>
          <p className="mt-4 font-serif text-3xl text-rosa">
            {formatCLP(product.price)}
          </p>
          <p className="mt-5 whitespace-pre-line leading-7 text-[#6A4850]">
            {product.description ||
              "Consulta con nosotros para conocer más detalles de este producto."}
          </p>
          <p className="mt-5 text-sm text-suave">
            {product.stock > 0
              ? `Disponible: ${product.stock} ${
                  product.stock === 1 ? "unidad" : "unidades"
                }`
              : "Producto agotado"}
          </p>
          {product.stock > 0 && (
            <div className="mt-auto pt-8">
              {availableToAdd < 1 ? (
                <p className="rounded-2xl bg-rubor p-4 text-sm leading-6">
                  Ya agregaste al pedido todas las unidades disponibles.
                </p>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-4">
                    <span>Cantidad</span>
                    <div
                      role="group"
                      className="flex items-center rounded-full border border-linea bg-white"
                      aria-label="Seleccionar cantidad"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onQuantityChange(Math.max(1, quantity - 1))
                        }
                        disabled={quantity <= 1}
                        className="h-11 w-11 rounded-full text-lg transition-colors hover:bg-rubor disabled:opacity-30"
                        aria-label="Quitar una unidad"
                      >
                        −
                      </button>
                      <span
                        className="min-w-9 text-center tabular-nums"
                        aria-live="polite"
                      >
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onQuantityChange(
                            Math.min(availableToAdd, quantity + 1),
                          )
                        }
                        disabled={quantity >= availableToAdd}
                        className="h-11 w-11 rounded-full text-lg transition-colors hover:bg-rubor disabled:opacity-30"
                        aria-label="Agregar una unidad"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 text-right text-sm text-suave">
                    Subtotal: {formatCLP(product.price * quantity)}
                  </p>
                  <m.button
                    type="button"
                    onClick={onAddToCart}
                    disabled={quantity < 1 || quantity > availableToAdd}
                    whileTap={{ scale: 0.97 }}
                    className="mt-4 w-full rounded-full bg-tinta px-5 py-4 text-white transition-colors hover:bg-rosa disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Agregar {quantity} al pedido
                  </m.button>
                </>
              )}
            </div>
          )}
        </div>
      </m.section>
    </m.div>
  )
}
