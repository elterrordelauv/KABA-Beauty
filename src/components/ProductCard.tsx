import { getProductImages, getProductPath, type Product } from "../lib/products"

import Link from "../lib/router"

import AddToOrder from "./AddToOrder"

import ProductBadge from "./ProductBadge"

import ProductPrice from "./ProductPrice"

import VariantDots from "./VariantDots"

export default function ProductCard({
  product,
  variants,
  quantityInCart,
  onAdd,
  onChangeQuantity,
}: {
  product: Product
  variants: Product[]
  quantityInCart: number
  onAdd: (product: Product) => void
  onChangeQuantity: (product: Product, delta: number) => void
}) {
  const image = getProductImages(product)[0]
  const path = getProductPath(product)

  return (
    <article className="group">
      <div className="relative">
        <Link
          href={path}
          tabIndex={-1}
          aria-hidden="true"
          className="relative block aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-white"
        >
          {image ? (
            <img
              src={image}
              alt=""
              loading="lazy"
              data-foto-producto={path}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
            />
          ) : (
            <span className="flex h-full items-center justify-center bg-rubor p-5 text-center font-titulo text-xl">
              {product.name}
            </span>
          )}
          <ProductBadge product={product} className="absolute left-3 top-3" />
        </Link>
        {product.stock > 0 && (
          <div className="absolute bottom-2.5 right-2.5">
            <AddToOrder
              product={product}
              quantity={quantityInCart}
              onAdd={onAdd}
              onChangeQuantity={onChangeQuantity}
            />
          </div>
        )}
      </div>
      <Link href={path} className="mt-3 block rounded-lg px-1">
        <span className="block font-medium leading-snug transition-colors group-hover:text-rosa">
          {product.name}
        </span>
        <span className="mb-1.5 mt-0.5 block text-sm text-suave">
          {product.variant_name || product.category}
        </span>
        <ProductPrice product={product} />
        <VariantDots variants={variants} currentId={product.id} />
        {product.stock < 1 && <span className="sr-only">Agotado</span>}
      </Link>
    </article>
  )
}
