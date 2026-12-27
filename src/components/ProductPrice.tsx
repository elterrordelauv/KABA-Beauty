import { formatCLP, getDiscount, type Product } from "../lib/products"

/** Precio del producto y, si está en oferta, el descuento y el precio normal. */
export default function ProductPrice({
  product,
  size = "small",
}: {
  product: Pick<Product, "price" | "compare_at_price">
  size?: "small" | "large"
}) {
  const discount = getDiscount(product)
  const large = size === "large"

  return (
    <span
      className={`flex flex-wrap items-center tabular-nums ${large ? "gap-x-3 gap-y-2 font-titulo text-3xl" : "gap-x-2 gap-y-1 font-medium"}`}
    >
      {discount > 0 && (
        <span
          className={`rounded-full bg-rosa font-sans font-semibold text-white ${large ? "px-3 py-1 text-base" : "px-2 py-0.5 text-xs"}`}
        >
          <span className="sr-only">Descuento de </span>
          <span aria-hidden="true">−</span>
          {discount}%
        </span>
      )}
      <span className={discount > 0 ? "text-rosa" : ""}>
        {discount > 0 && <span className="sr-only">Precio de oferta: </span>}
        {formatCLP(product.price)}
      </span>
      {discount > 0 && product.compare_at_price && (
        <span
          className={`font-sans font-normal text-suave ${large ? "text-lg" : "text-sm"}`}
        >
          <span className="sr-only">Precio normal: </span>
          <s>{formatCLP(product.compare_at_price)}</s>
        </span>
      )}
    </span>
  )
}
