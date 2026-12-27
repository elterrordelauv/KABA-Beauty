import { LABELS, type Product } from "../lib/products"

const STYLES = {
  agotado: "bg-tinta text-white",
  nuevo: "bg-[#E6DFFA] text-tinta",
  ultimas: "bg-[#FFE0CC] text-tinta",
}

/** Etiqueta del producto. Si no queda stock, "Agotado" reemplaza a las demás. */
export default function ProductBadge({
  product,
  className = "",
}: {
  product: Pick<Product, "stock" | "label">
  className?: string
}) {
  const type = product.stock < 1 ? "agotado" : product.label

  if (!type) return null

  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${STYLES[type]} ${className}`}
    >
      {type === "agotado" ? "Agotado" : LABELS[type]}
    </span>
  )
}
