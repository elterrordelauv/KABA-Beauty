import { useCallback, useEffect, useState } from "react"

import AdminPage from "./pages/AdminPage"

import HomePage from "./pages/HomePage"

import ProductPage from "./pages/ProductPage"

import StoreLayout from "./components/StoreLayout"

import useCart from "./hooks/useCart"

import {
  COLUMN_SETS,
  findProductByPath,
  groupVariants,
  type Product,
} from "./lib/products"

import { navigate, usePath } from "./lib/router"

import { supabase } from "./lib/supabase"

function App() {
  const [products, setProducts] = useState<Product[]>([])

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState("")

  const [galleryEnabled, setGalleryEnabled] = useState(true)

  // Ofertas, etiquetas y colores.
  const [extrasEnabled, setExtrasEnabled] = useState(true)

  // Se guardan aquí para conservarlos al volver desde un producto.
  const [query, setQuery] = useState("")

  const [category, setCategory] = useState("Todas")

  const path = usePath()

  const cart = useCart(products)

  const loadProducts = useCallback(async () => {
    if (!supabase) {
      setError(
        "Falta configurar Supabase. Revisa las variables VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY.",
      )

      setLoading(false)

      return
    }

    setLoading(true)

    for (const { columns, gallery, extras } of COLUMN_SETS) {
      const { data, error: loadError } = await supabase
        .from("products")
        .select(columns)
        .order("created_at", { ascending: false })
        .overrideTypes<Product[], { merge: false }>()

      // Falta una migración en Supabase: se prueba con las columnas anteriores.
      if (loadError?.code === "42703" && gallery) continue

      if (loadError) {
        setError(`No se pudo cargar el catálogo: ${loadError.message}`)
        setProducts([])
        break
      }

      setError("")
      setGalleryEnabled(gallery)
      setExtrasEnabled(extras)
      setProducts(
        groupVariants(
          (data ?? []).map((product) => ({
            ...product,
            image_urls: product.image_urls ?? null,
            compare_at_price: product.compare_at_price ?? null,
            label: product.label ?? null,
            variant_group: product.variant_group ?? null,
            variant_name: product.variant_name ?? null,
            variant_color: product.variant_color ?? null,
          })),
        ),
      )
      break
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    void loadProducts()
  }, [loadProducts])

  useEffect(() => {
    // Enlaces directos a una sección, por ejemplo "/#catalogo".
    if (window.location.hash)
      document.querySelector(window.location.hash)?.scrollIntoView()
  }, [])

  if (/^\/admin(\/|$)/.test(path)) {
    return (
      <AdminPage
        onBack={() => navigate("/")}
        onProductsChanged={loadProducts}
        catalogError={error}
        loading={loading}
        products={products}
        galleryEnabled={galleryEnabled}
        extrasEnabled={extrasEnabled}
      />
    )
  }

  const publicProducts = products.filter((product) => product.active)

  return (
    <StoreLayout
      cartItems={cart.items}
      cartCount={cart.count}
      subtotal={cart.subtotal}
      changeQuantity={cart.changeQuantity}
      removeFromCart={cart.remove}
    >
      {(openCart) =>
        path.startsWith("/producto/") ? (
          <ProductPage
            product={findProductByPath(publicProducts, path)}
            products={publicProducts}
            loading={loading}
            error={error}
            cartItems={cart.items}
            onAdd={cart.add}
            onChangeQuantity={cart.changeQuantity}
            onOpenCart={openCart}
          />
        ) : (
          <HomePage
            products={publicProducts}
            loading={loading}
            error={error}
            cartItems={cart.items}
            query={query}
            category={category}
            onQueryChange={setQuery}
            onCategoryChange={setCategory}
            onAdd={cart.add}
            onChangeQuantity={cart.changeQuantity}
          />
        )
      }
    </StoreLayout>
  )
}

export default App
