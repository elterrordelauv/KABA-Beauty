import { normalizeText } from "./text"

export type Product = {
  id: string

  name: string

  description: string

  category: string

  price: number

  stock: number

  image_url: string | null

  image_urls: string[] | null

  active: boolean

  /** Precio normal, cuando `price` es un precio de oferta. */
  compare_at_price: number | null

  label: ProductLabel | null

  /** Lo comparten los colores de un mismo producto: es el id del primero. */
  variant_group: string | null

  variant_name: string | null

  variant_color: string | null
}

export const LABELS = {
  nuevo: "Nuevo",

  ultimas: "Últimas unidades",
}

export type ProductLabel = keyof typeof LABELS

export type ProductForm = Omit<Product, "id" | "image_url" | "image_urls"> & {
  image_urls: string[]
}

export const CATEGORIES = [
  "Maquillaje",

  "Cuidado facial",

  "Cuidado capilar",

  "Cuidado corporal",

  "Fragancias",

  "Accesorios",

  "Otros",
]

const BASE_COLUMNS =
  "id, name, description, category, price, stock, image_url, active"

/**
 * Columnas de cada migración, de la más nueva a la más antigua. Si falta
 * ejecutar alguna en Supabase, la tienda sigue funcionando con las anteriores.
 */
export const COLUMN_SETS = [
  {
    columns: `${BASE_COLUMNS}, image_urls, compare_at_price, label, variant_group, variant_name, variant_color`,
    gallery: true,
    extras: true,
  },
  { columns: `${BASE_COLUMNS}, image_urls`, gallery: true, extras: false },
  { columns: BASE_COLUMNS, gallery: false, extras: false },
]

export const PRODUCT_IMAGE_BUCKET = "product-images"

export const MAX_IMAGE_SIZE = 20 * 1024 * 1024

export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",

  "image/png": "png",

  "image/webp": "webp",
}

export const formatCLP = (amount: number) =>
  new Intl.NumberFormat("es-CL", {
    style: "currency",

    currency: "CLP",

    maximumFractionDigits: 0,
  }).format(amount)

export function getProductImages(product: Product): string[] {
  return [
    ...new Set(
      [...(product.image_urls ?? []), product.image_url].filter(
        (url): url is string => Boolean(url),
      ),
    ),
  ]
}

export function getProductImageStoragePath(imageUrl: string): string | null {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()

  if (!supabaseUrl) return null

  try {
    const url = new URL(imageUrl)

    const projectUrl = new URL(supabaseUrl)

    const bucketPrefix = `/storage/v1/object/public/${PRODUCT_IMAGE_BUCKET}/`

    if (
      url.origin !== projectUrl.origin ||
      !url.pathname.startsWith(bucketPrefix)
    )
      return null

    return decodeURIComponent(url.pathname.slice(bucketPrefix.length)) || null
  } catch {
    return null
  }
}

/** Nombre con su color o variante, para el pedido y los textos sueltos. */
export const getFullName = (product: Product) =>
  product.variant_name
    ? `${product.name} (${product.variant_name})`
    : product.name

/** Porcentaje de descuento, o 0 si el producto no está en oferta. */
export function getDiscount({
  price,
  compare_at_price,
}: Pick<Product, "price" | "compare_at_price">): number {
  if (!compare_at_price || price <= 0 || compare_at_price <= price) return 0

  return Math.max(1, Math.round((1 - price / compare_at_price) * 100))
}

export const getVariantGroup = (product: Product) =>
  product.variant_group ?? product.id

/** El producto y sus otros colores o variantes. */
export const getVariants = (products: Product[], product: Product) =>
  products.filter((item) => getVariantGroup(item) === getVariantGroup(product))

/** Deja juntos los colores de un mismo producto, del primero al último. */
export function groupVariants(products: Product[]): Product[] {
  const groups = new Map<string, Product[]>()

  for (const product of products) {
    const group = getVariantGroup(product)
    groups.set(group, [product, ...(groups.get(group) ?? [])])
  }

  return [...groups.values()].flat()
}

/** Dirección legible del producto: nombre más el inicio de su id. */
export function getProductPath(product: Product): string {
  const slug = normalizeText(getFullName(product))
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")

  return `/producto/${slug || "kaba"}-${product.id.slice(0, 8)}`
}

/** Busca por el id del final, así el enlace sirve aunque cambie el nombre. */
export function findProductByPath(
  products: Product[],
  path: string,
): Product | undefined {
  const shortId = path.replace(/\/$/, "").split("-").pop()

  return shortId
    ? products.find((product) => product.id.slice(0, 8) === shortId)
    : undefined
}

/**
 * Primero los de la misma categoría y, entre ellos, los disponibles. De cada
 * producto con varios colores se muestra uno solo.
 */
export function getRelatedProducts(
  products: Product[],
  product: Product,
  limit = 4,
): Product[] {
  const score = (item: Product) =>
    (item.category === product.category ? 2 : 0) + (item.stock > 0 ? 1 : 0)

  const groups = new Set([getVariantGroup(product)])

  return products
    .filter((item) => item.active)
    .sort((a, b) => score(b) - score(a))
    .filter((item) => {
      const group = getVariantGroup(item)
      if (groups.has(group)) return false
      groups.add(group)
      return true
    })
    .slice(0, limit)
}
