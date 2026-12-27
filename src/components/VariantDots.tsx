import type { Product } from "../lib/products"

const MAX_DOTS = 5

/** Vista previa en la tarjeta de los otros colores que tiene el producto. */
export default function VariantDots({
  variants,
  currentId,
}: {
  variants: Product[]
  currentId: string
}) {
  if (variants.length < 2) return null

  const colored = variants.filter((variant) => variant.variant_color)
  const hidden = variants.length - Math.min(colored.length, MAX_DOTS)

  return (
    <span className="mt-2 flex min-h-5 items-center gap-1.5 text-sm text-suave">
      <span className="sr-only">
        Disponible en {variants.length} opciones:{" "}
        {variants.map((variant) => variant.variant_name).join(", ")}
      </span>
      {colored.length === 0 ? (
        <span aria-hidden="true">{variants.length} opciones</span>
      ) : (
        <span aria-hidden="true" className="flex items-center gap-1.5">
          {colored.slice(0, MAX_DOTS).map((variant) => (
            <span
              key={variant.id}
              style={{ backgroundColor: variant.variant_color ?? undefined }}
              className={`h-4 w-4 rounded-full border border-tinta/20 ${
                variant.id === currentId
                  ? "outline-[1.5px] outline-offset-2 outline-tinta"
                  : ""
              }`}
            />
          ))}
          {hidden > 0 && <span className="ml-0.5">+{hidden}</span>}
        </span>
      )}
    </span>
  )
}
