import { getProductPath, type Product } from "../lib/products"

import Link from "../lib/router"

/** Todos los colores o variantes del producto, para cambiar de uno a otro. */
export default function VariantPicker({
  variants,
  currentId,
}: {
  variants: Product[]
  currentId: string
}) {
  if (variants.length < 2) return null

  const current = variants.find((variant) => variant.id === currentId)
  const title = variants.every((variant) => variant.variant_color)
    ? "Color"
    : "Opción"

  return (
    <div className="mt-7">
      <p>
        <span className="text-suave">{title}:</span>{" "}
        <span className="font-medium">{current?.variant_name}</span>
      </p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {variants.map((variant) => {
          const selected = variant.id === currentId
          const soldOut = variant.stock < 1

          return (
            <li key={variant.id}>
              <Link
                href={getProductPath(variant)}
                replace
                aria-current={selected ? "true" : undefined}
                className={`flex min-h-11 items-center gap-2.5 rounded-full border py-2 pr-4 text-sm transition-colors ${
                  variant.variant_color ? "pl-2" : "pl-4"
                } ${
                  selected
                    ? "border-tinta bg-white shadow-[inset_0_0_0_1px_var(--color-tinta)]"
                    : "border-linea bg-white hover:border-rosa"
                }`}
              >
                {variant.variant_color && (
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: variant.variant_color }}
                    className="h-7 w-7 shrink-0 rounded-full border border-tinta/15"
                  />
                )}
                <span className={soldOut ? "text-suave line-through" : ""}>
                  {variant.variant_name || variant.name}
                </span>
                {soldOut && <span className="text-suave">Agotado</span>}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
