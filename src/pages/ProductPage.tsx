import { useEffect } from "react"

import { AnimatePresence, m } from "motion/react"

import AddToOrder from "../components/AddToOrder"

import ProductBadge from "../components/ProductBadge"

import ProductGallery from "../components/ProductGallery"

import ProductGrid from "../components/ProductGrid"

import ProductPrice from "../components/ProductPrice"

import Reveal from "../components/Reveal"

import VariantPicker from "../components/VariantPicker"

import type { CartItem } from "../hooks/useCart"

import {
  getFullName,
  getProductImages,
  getRelatedProducts,
  getVariantGroup,
  getVariants,
  type Product,
} from "../lib/products"

import Link from "../lib/router"

import { whatsappUrl } from "../lib/whatsapp"

function BackToCatalog() {
  return (
    <Link
      href="/#catalogo"
      className="inline-flex items-center gap-2 rounded-full px-3 py-2.5 text-sm transition-colors hover:bg-rubor"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M19 12H5m6-6-6 6 6 6" />
      </svg>
      Volver al catálogo
    </Link>
  )
}

export default function ProductPage({
  product,
  products,
  loading,
  error,
  cartItems,
  onAdd,
  onChangeQuantity,
  onOpenCart,
}: {
  product: Product | undefined
  products: Product[]
  loading: boolean
  error: string
  cartItems: CartItem[]
  onAdd: (product: Product) => void
  onChangeQuantity: (product: Product, delta: number) => void
  onOpenCart: () => void
}) {
  const name = product && getFullName(product)

  useEffect(() => {
    if (!name) return

    const previousTitle = document.title
    document.title = `${name} | KABA Beauty`

    return () => {
      document.title = previousTitle
    }
  }, [name])

  if (!product) {
    return (
      <section className="mx-auto min-h-[70svh] max-w-[91rem] px-3 pt-8 md:px-5">
        <BackToCatalog />
        {loading ? (
          <div role="status" className="mt-3 grid gap-3 lg:grid-cols-2">
            <span className="sr-only">Cargando producto...</span>
            <div className="aspect-square animate-pulse rounded-[2.25rem] bg-rubor" />
          </div>
        ) : (
          <div className="px-3 py-16">
            <h1 className="max-w-3xl font-titulo text-[clamp(2.6rem,6vw,5rem)] leading-[0.95]">
              {error
                ? "No pudimos cargar este producto"
                : "Este producto ya no está disponible"}
            </h1>
            <p className="mt-5 max-w-md text-lg leading-7">
              {error
                ? "Revisa tu conexión y vuelve a intentarlo en un momento."
                : "Puede que se haya retirado de la tienda. Mira lo que tenemos en el catálogo."}
            </p>
          </div>
        )}
      </section>
    )
  }

  const quantity =
    cartItems.find((item) => item.product.id === product.id)?.quantity ?? 0
  const available = product.stock > 0
  const related = getRelatedProducts(products, product)
  const questionUrl = whatsappUrl(
    `Hola, tengo una consulta sobre este producto: ${getFullName(product)}`,
  )

  return (
    <>
      <section className="mx-auto max-w-[91rem] px-3 pt-5 md:px-5">
        <BackToCatalog />
        <div className="mt-2 grid gap-3 lg:grid-cols-[1.15fr_1fr]">
          <ProductGallery
            key={product.id}
            images={getProductImages(product)}
            name={getFullName(product)}
          />
          <m.div
            // Con prefijo: el id del primer color es también el id del grupo.
            key={`info-${getVariantGroup(product)}`}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col px-3 py-6 md:px-6 lg:px-10 lg:py-8"
          >
            <p className="flex flex-wrap items-center gap-3 text-suave">
              {product.category}
              <ProductBadge product={product} />
            </p>
            <h1 className="mt-2 text-balance font-titulo text-[clamp(2.4rem,4.6vw,4.25rem)] leading-[0.98]">
              {product.name}
            </h1>
            <div className="mt-5">
              <ProductPrice product={product} size="large" />
            </div>
            <VariantPicker
              variants={getVariants(products, product)}
              currentId={product.id}
            />
            <p className="mt-6 max-w-prose whitespace-pre-line text-lg leading-8">
              {product.description ||
                "Consulta con nosotros para conocer más detalles de este producto."}
            </p>

            <div className="mt-8 max-w-md lg:mt-auto lg:pt-10">
              <p className="mb-3 text-sm text-suave">
                {available
                  ? `${product.stock} ${product.stock === 1 ? "unidad disponible" : "unidades disponibles"}`
                  : "Por ahora no nos quedan unidades"}
              </p>
              {available ? (
                <AddToOrder
                  key={product.id}
                  product={product}
                  quantity={quantity}
                  onAdd={onAdd}
                  onChangeQuantity={onChangeQuantity}
                  size="large"
                />
              ) : (
                <span className="flex h-[60px] items-center justify-center rounded-full bg-rubor font-medium">
                  Agotado
                </span>
              )}
              <AnimatePresence initial={false}>
                {quantity > 0 && (
                  <m.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    className="overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={onOpenCart}
                      className="mt-2.5 h-[60px] w-full rounded-full bg-petalo font-medium transition-colors hover:bg-[#EDA3B0]"
                    >
                      Ver mi pedido
                    </button>
                  </m.div>
                )}
              </AnimatePresence>
              {questionUrl && (
                <a
                  href={questionUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-block py-2 underline decoration-rosa/50 underline-offset-[6px] hover:decoration-rosa"
                >
                  Preguntar por este producto
                </a>
              )}
              <p className="mt-3 text-sm leading-6 text-suave">
                El pago y el despacho se coordinan por WhatsApp con la tienda.
              </p>
            </div>
          </m.div>
        </div>
      </section>

      <section className="mx-auto max-w-[91rem] px-3 py-14 md:px-5 md:py-20">
        {related.length > 0 && (
          <Reveal className="mb-6 px-2 md:mb-8 md:px-5">
            <h2 className="font-titulo text-[clamp(2.2rem,5vw,4rem)] leading-[0.95]">
              Podría gustarte
            </h2>
          </Reveal>
        )}
        <ProductGrid
          key={getVariantGroup(product)}
          products={related}
          catalog={products}
          cartItems={cartItems}
          onAdd={onAdd}
          onChangeQuantity={onChangeQuantity}
        />
      </section>
    </>
  )
}
