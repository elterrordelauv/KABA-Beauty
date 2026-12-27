import { useState, type FormEvent, type ReactNode } from "react"

import { m } from "motion/react"

import {
  getFullName,
  LABELS,
  type Product,
  type ProductForm,
  type ProductLabel,
} from "../../lib/products"

import ProductCard from "../ProductCard"

import { FIELD, SWITCH } from "./fields"

import VariantFields from "./VariantFields"

export type VariantValues = { name: string; color: string | null }

const LABEL_OPTIONS: { value: ProductLabel | null; text: string }[] = [
  { value: null, text: "Sin etiqueta" },
  { value: "nuevo", text: LABELS.nuevo },
  { value: "ultimas", text: LABELS.ultimas },
]

/**
 * Número entero escrito con el teclado. Guarda el texto aparte para poder
 * borrar todo el campo, y quita los ceros sobrantes ("09" queda como "9").
 */
function IntegerField({
  label,
  value,
  placeholder,
  startsEmpty,
  onChange,
}: {
  label: string
  value: number
  placeholder: string
  startsEmpty: boolean
  onChange: (value: number) => void
}) {
  const [text, setText] = useState(startsEmpty ? "" : String(value))

  return (
    <label className="text-sm">
      {label}
      <input
        required
        type="text"
        inputMode="numeric"
        autoComplete="off"
        maxLength={9}
        placeholder={placeholder}
        value={text}
        onChange={(event) => {
          const digits = event.target.value
            .replace(/\D/g, "")
            .replace(/^0+(?=\d)/, "")

          setText(digits)
          onChange(Number(digits))
        }}
        className={FIELD}
      />
    </label>
  )
}

function Photo({
  src,
  alt,
  isCover,
  removeLabel,
  onRemove,
}: {
  src: string
  alt: string
  isCover: boolean
  removeLabel: string
  onRemove: () => void
}) {
  return (
    <div className="relative aspect-square overflow-hidden rounded-xl bg-rubor">
      <img src={src} alt={alt} className="h-full w-full object-cover" />
      {isCover && (
        <span className="absolute bottom-1.5 left-1.5 rounded-full bg-tinta px-2 py-0.5 text-xs text-white">
          Principal
        </span>
      )}
      <button
        type="button"
        onClick={onRemove}
        aria-label={removeLabel}
        className="absolute right-1 top-1 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-sm transition-colors hover:bg-rubor"
      >
        ✕
      </button>
    </div>
  )
}

export default function ProductFormPage({
  form,
  onFormChange,
  isEditing,
  extrasEnabled,
  siblings,
  firstVariant,
  onFirstVariantChange,
  onOpenVariant,
  onAddVariant,
  saving,
  message,
  categoryOptions,
  imagePreviews,
  onSelectImages,
  onRemoveNewImage,
  onSubmit,
  onClose,
}: {
  form: ProductForm
  onFormChange: (form: ProductForm) => void
  isEditing: boolean
  /** Ofertas, etiquetas y colores: necesitan la migración en Supabase. */
  extrasEnabled: boolean
  /** Los otros colores del mismo producto. */
  siblings: Product[]
  /** Datos del primer color, si al agregar el segundo aún no los tenía. */
  firstVariant: VariantValues | null
  onFirstVariantChange: (values: VariantValues) => void
  onOpenVariant: (product: Product) => void
  onAddVariant: () => void
  saving: boolean
  message: ReactNode
  categoryOptions: string[]
  imagePreviews: string[]
  onSelectImages: (files?: FileList | File[]) => void
  onRemoveNewImage: (index: number) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onClose: () => void
}) {
  const [draggingImage, setDraggingImage] = useState(false)

  const onSale = form.compare_at_price !== null

  const title = isEditing
    ? "Editar producto"
    : form.variant_group
      ? "Agregar otro color"
      : "Agregar producto"

  // La vista previa usa la misma tarjeta de la tienda.
  const draft: Product = {
    ...form,
    id: "vista-previa",
    name: form.name.trim() || "Nombre del producto",
    image_url: null,
    image_urls: [...form.image_urls, ...imagePreviews],
    // Un producto nuevo no se muestra agotado mientras falte escribir el stock.
    stock: isEditing ? form.stock : form.stock || 1,
  }

  const previewSiblings = firstVariant
    ? siblings.map((sibling) => ({
        ...sibling,
        variant_name: firstVariant.name,
        variant_color: firstVariant.color,
      }))
    : siblings

  return (
    <m.div
      className="mx-auto max-w-2xl lg:max-w-[62rem]"
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    >
      <button
        type="button"
        onClick={onClose}
        className="-ml-3 inline-flex items-center gap-2 rounded-full px-3 py-2.5 text-sm transition-colors hover:bg-rubor"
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
        Volver a productos
      </button>
      <h1 className="mt-3 font-titulo text-4xl md:text-5xl">
        {title}
      </h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_15rem]">
        <form onSubmit={onSubmit}>
          <div className="grid gap-6 rounded-[2rem] border border-linea bg-white p-5 sm:grid-cols-2 sm:p-9">
            <div className="text-sm sm:col-span-2">
              <span className="block">Fotos del producto (opcional)</span>
              <label
                onDragOver={(event) => {
                  event.preventDefault()
                  setDraggingImage(true)
                }}
                onDragLeave={() => setDraggingImage(false)}
                onDrop={(event) => {
                  event.preventDefault()
                  setDraggingImage(false)
                  onSelectImages(event.dataTransfer.files)
                }}
                className={`mt-1.5 flex min-h-44 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed p-4 text-center transition-colors focus-within:border-rosa ${
                  draggingImage
                    ? "border-rosa bg-rubor"
                    : "border-petalo bg-nacar hover:border-rosa"
                }`}
              >
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="sr-only"
                  onChange={(event) => {
                    onSelectImages(event.target.files ?? undefined)
                    event.target.value = ""
                  }}
                />
                <span className="text-base font-medium text-rosa">
                  Elegir fotos o arrastrarlas aquí
                </span>
                <span className="text-suave">
                  JPG, PNG o WebP, hasta 20 MB cada una. Se optimizan solas.
                </span>
              </label>
              {(form.image_urls.length > 0 || imagePreviews.length > 0) && (
                <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {form.image_urls.map((imageUrl, index) => (
                    <Photo
                      key={imageUrl}
                      src={imageUrl}
                      alt={`Foto ${index + 1} del producto`}
                      isCover={index === 0}
                      removeLabel={`Quitar foto ${index + 1}`}
                      onRemove={() =>
                        onFormChange({
                          ...form,
                          image_urls: form.image_urls.filter(
                            (_, imageIndex) => imageIndex !== index,
                          ),
                        })
                      }
                    />
                  ))}
                  {imagePreviews.map((imageUrl, index) => (
                    <Photo
                      key={imageUrl}
                      src={imageUrl}
                      alt={`Nueva foto ${index + 1} del producto`}
                      isCover={form.image_urls.length === 0 && index === 0}
                      removeLabel={`Quitar nueva foto ${index + 1}`}
                      onRemove={() => onRemoveNewImage(index)}
                    />
                  ))}
                </div>
              )}
            </div>
            <label className="text-sm sm:col-span-2">
              Nombre
              <input
                required
                value={form.name}
                onChange={(event) =>
                  onFormChange({ ...form, name: event.target.value })
                }
                className={FIELD}
              />
            </label>
            <label className="text-sm sm:col-span-2">
              Categoría
              <select
                required
                value={form.category}
                onChange={(event) =>
                  onFormChange({ ...form, category: event.target.value })
                }
                className={FIELD}
              >
                {categoryOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            {onSale ? (
              <>
                <IntegerField
                  key="precio-normal"
                  label="Precio normal"
                  placeholder="Ej: 4990"
                  value={form.compare_at_price ?? 0}
                  startsEmpty={!form.compare_at_price}
                  onChange={(compare_at_price) =>
                    onFormChange({ ...form, compare_at_price })
                  }
                />
                <IntegerField
                  key="precio-oferta"
                  label="Precio de oferta"
                  placeholder="Ej: 2990"
                  value={form.price}
                  startsEmpty={form.price === 0}
                  onChange={(price) => onFormChange({ ...form, price })}
                />
              </>
            ) : (
              <IntegerField
                key="precio"
                label="Precio en pesos"
                placeholder="Ej: 2990"
                value={form.price}
                startsEmpty={form.price === 0}
                onChange={(price) => onFormChange({ ...form, price })}
              />
            )}
            <IntegerField
              label="Unidades en stock"
              placeholder="Ej: 10"
              value={form.stock}
              startsEmpty={!isEditing}
              onChange={(stock) => onFormChange({ ...form, stock })}
            />
            {extrasEnabled && (
              <>
                <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-rubor px-5 py-4 sm:col-span-2">
                  <span>
                    Está en oferta
                    <span className="block text-sm text-suave">
                      Muestra el descuento y el precio normal tachado.
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    role="switch"
                    checked={onSale}
                    onChange={(event) =>
                      onFormChange(
                        event.target.checked
                          ? { ...form, compare_at_price: form.price, price: 0 }
                          : {
                              ...form,
                              price: form.compare_at_price || form.price,
                              compare_at_price: null,
                            },
                      )
                    }
                    className={SWITCH}
                  />
                </label>
                <fieldset className="text-sm sm:col-span-2">
                  <legend>Etiqueta sobre la foto</legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {LABEL_OPTIONS.map((option) => (
                      <label
                        key={option.text}
                        className="cursor-pointer rounded-full border border-linea bg-nacar px-5 py-3 transition-colors hover:border-rosa has-checked:border-tinta has-checked:bg-tinta has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-rosa"
                      >
                        <input
                          type="radio"
                          name="label"
                          checked={form.label === option.value}
                          onChange={() =>
                            onFormChange({ ...form, label: option.value })
                          }
                          className="sr-only"
                        />
                        {option.text}
                      </label>
                    ))}
                  </div>
                  <p className="mt-2 text-suave">
                    Si el stock queda en 0, se muestra "Agotado" en su lugar.
                  </p>
                </fieldset>
              </>
            )}
            <label className="text-sm sm:col-span-2">
              Descripción
              <textarea
                rows={5}
                value={form.description}
                onChange={(event) =>
                  onFormChange({ ...form, description: event.target.value })
                }
                className={FIELD}
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-rubor px-5 py-4 sm:col-span-2">
              <span>
                Mostrar en la tienda
                <span className="block text-sm text-suave">
                  Si lo desactivas, solo se ve en este panel.
                </span>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={form.active}
                onChange={(event) =>
                  onFormChange({ ...form, active: event.target.checked })
                }
                className={SWITCH}
              />
            </label>
            {extrasEnabled && (
              <section className="border-t border-linea pt-7 sm:col-span-2">
                <h2 className="font-titulo text-2xl">Colores o variantes</h2>
                <p className="mb-5 mt-1 text-sm leading-6 text-suave">
                  Úsalo si el producto viene en varios tonos, tamaños o aromas.
                  Cada uno tiene sus propias fotos, precio y stock.
                </p>
                {firstVariant && (
                  <div className="mb-6 rounded-2xl bg-rubor p-5">
                    <p className="mb-4">
                      Primero, ¿de qué color o variante es el que ya tenías?
                    </p>
                    <VariantFields
                      name={firstVariant.name}
                      color={firstVariant.color}
                      required
                      onChange={onFirstVariantChange}
                    />
                  </div>
                )}
                {firstVariant && <p className="mb-4">Y este que agregas ahora:</p>}
                <VariantFields
                  name={form.variant_name ?? ""}
                  color={form.variant_color}
                  required={siblings.length > 0}
                  onChange={({ name, color }) =>
                    onFormChange({
                      ...form,
                      variant_name: name,
                      variant_color: color,
                    })
                  }
                />
                {siblings.length > 0 && !firstVariant && (
                  <>
                    <h3 className="mb-2 mt-6 text-sm">
                      Otros colores de este producto
                    </h3>
                    <ul className="flex flex-wrap gap-2">
                      {siblings.map((sibling) => (
                        <li key={sibling.id}>
                          <button
                            type="button"
                            onClick={() => onOpenVariant(sibling)}
                            aria-label={`Editar ${getFullName(sibling)}`}
                            className="flex min-h-11 items-center gap-2.5 rounded-full border border-linea py-2 pl-3 pr-4 text-sm transition-colors hover:border-rosa"
                          >
                            <span
                              aria-hidden="true"
                              style={{
                                backgroundColor:
                                  sibling.variant_color ?? undefined,
                              }}
                              className="h-6 w-6 rounded-full border border-tinta/20"
                            />
                            {sibling.variant_name || "Sin nombre"}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {isEditing && (
                  <button
                    type="button"
                    onClick={onAddVariant}
                    className="mt-6 rounded-full border border-tinta px-6 py-3 text-sm transition-colors hover:bg-tinta hover:text-white"
                  >
                    Agregar otro color o variante
                  </button>
                )}
              </section>
            )}
          </div>

          <div className="sticky bottom-0 -mx-5 mt-6 bg-nacar/95 px-5 py-4 backdrop-blur sm:mx-0 sm:px-0">
            {message && (
              <p
                role="alert"
                className="mb-3 rounded-2xl bg-rubor px-5 py-4 text-sm"
              >
                {message}
              </p>
            )}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="rounded-full border border-petalo bg-white px-6 py-4 transition-colors hover:bg-rubor disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                disabled={saving}
                className="flex-1 rounded-full bg-tinta px-6 py-4 text-white transition-colors hover:bg-rosa disabled:opacity-60"
              >
                {saving
                  ? "Guardando..."
                  : isEditing
                    ? "Guardar cambios"
                    : "Agregar producto"}
              </button>
            </div>
          </div>
        </form>
        <aside className="mx-auto w-48 lg:sticky lg:top-8 lg:w-full lg:self-start">
          <h2 className="mb-3 text-sm text-suave">Así se verá en la tienda</h2>
          <div inert>
            <ProductCard
              product={draft}
              variants={[...previewSiblings, draft]}
              quantityInCart={0}
              onAdd={() => {}}
              onChangeQuantity={() => {}}
            />
          </div>
        </aside>
      </div>
    </m.div>
  )
}
