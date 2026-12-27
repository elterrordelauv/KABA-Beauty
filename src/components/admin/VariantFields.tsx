import { FIELD } from "./fields"

/** Nombre del color o variante y el círculo que lo representa en la tienda. */
export default function VariantFields({
  name,
  color,
  required,
  onChange,
}: {
  name: string
  color: string | null
  required: boolean
  onChange: (values: { name: string; color: string | null }) => void
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm">
        Nombre del color o variante
        <input
          required={required || color !== null}
          value={name}
          placeholder="Ej: Rojo cereza, 50 ml"
          onChange={(event) => onChange({ name: event.target.value, color })}
          className={FIELD}
        />
      </label>
      <div className="text-sm">
        <span className="block">Color que se muestra (opcional)</span>
        <div className="mt-1.5 flex items-center gap-2">
          <label className="relative flex min-h-[54px] flex-1 cursor-pointer items-center gap-3 rounded-xl border border-linea bg-nacar px-3 text-base focus-within:border-rosa focus-within:shadow-[0_0_0_4px_rgba(243,182,192,0.4)]">
            <span
              aria-hidden="true"
              style={color ? { backgroundColor: color } : undefined}
              className={`h-8 w-8 shrink-0 rounded-full border ${
                color ? "border-tinta/20" : "border-dashed border-suave"
              }`}
            />
            {color ? "Cambiar color" : "Elegir color"}
            <input
              type="color"
              aria-label="Color que se muestra en la tienda"
              value={color ?? "#b83f5c"}
              // Al abrirlo queda elegido el color de partida.
              onClick={() => {
                if (!color) onChange({ name, color: "#b83f5c" })
              }}
              onChange={(event) =>
                onChange({ name, color: event.target.value })
              }
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </label>
          {color && (
            <button
              type="button"
              onClick={() => onChange({ name, color: null })}
              className="rounded-full px-3 py-3 transition-colors hover:bg-rubor"
            >
              Quitar
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
