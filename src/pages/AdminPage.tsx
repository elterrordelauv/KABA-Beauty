import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react"

import { LazyMotion, MotionConfig, domAnimation } from "motion/react"

import ProductFormPage, {
  type VariantValues,
} from "../components/admin/ProductFormPage"

import ProductBadge from "../components/ProductBadge"

import ProductPrice from "../components/ProductPrice"

import logoKaba from "../logoKABA.webp"

import { compressImage } from "../lib/images"

import { supabase } from "../lib/supabase"

import { normalizeText } from "../lib/text"

import {
  CATEGORIES,
  getDiscount,
  getFullName,
  getProductImages,
  getProductImageStoragePath,
  getVariantGroup,
  IMAGE_TYPES,
  MAX_IMAGE_SIZE,
  PRODUCT_IMAGE_BUCKET,
  type Product,
  type ProductForm,
} from "../lib/products"

const EMPTY_FORM: ProductForm = {
  name: "",
  description: "",
  category: CATEGORIES[0],
  price: 0,
  stock: 0,
  image_urls: [],
  active: true,
  compare_at_price: null,
  label: null,
  variant_group: null,
  variant_name: null,
  variant_color: null,
}

const LIST_PATH = "/admin"

const FORM_PATH = "/admin/producto"

const FILTERS = [
  { label: "Todos", matches: () => true },
  { label: "En la tienda", matches: (product: Product) => product.active },
  {
    label: "En oferta",
    matches: (product: Product) => getDiscount(product) > 0,
  },
  { label: "Agotados", matches: (product: Product) => product.stock === 0 },
  { label: "Ocultos", matches: (product: Product) => !product.active },
]

function AdminPage({
  onBack,

  onProductsChanged,

  catalogError,

  loading,

  products,
  galleryEnabled,
  extrasEnabled,
}: {
  onBack: () => void

  onProductsChanged: () => Promise<void>

  catalogError: string

  loading: boolean

  products: Product[]
  galleryEnabled: boolean
  extrasEnabled: boolean
}) {
  const [session, setSession] = useState<boolean | null>(null)

  const [email, setEmail] = useState("")

  const [password, setPassword] = useState("")

  const [message, setMessage] = useState("")

  const [saving, setSaving] = useState(false)

  const [editingId, setEditingId] = useState<string | null>(null)

  const [imageFiles, setImageFiles] = useState<File[]>([])

  const [imagePreviews, setImagePreviews] = useState<string[]>([])

  const [formOpen, setFormOpen] = useState(false)

  // Al agregar el segundo color se pregunta también cuál era el primero.
  const [firstVariant, setFirstVariant] = useState<
    (VariantValues & { id: string }) | null
  >(null)

  const listScroll = useRef(0)

  // Copia inmediata de `formOpen`: el aviso de "atrás" puede llegar antes de que
  // React termine de actualizar la vista.
  const formIsOpen = useRef(false)

  // Copia del formulario al abrirlo, para avisar si se cierra con cambios.
  const initialForm = useRef<ProductForm>(EMPTY_FORM)

  const [query, setQuery] = useState("")

  const [filter, setFilter] = useState(FILTERS[0])

  const [form, setForm] = useState<ProductForm>(EMPTY_FORM)

  useEffect(() => {
    if (!supabase) {
      setMessage(
        "Configura las credenciales de Supabase antes de usar el administrador.",
      )

      setSession(false)

      return
    }

    const client = supabase

    const verifyAdmin = async (userId: string | undefined) => {
      if (!userId) {
        setSession(false)

        return
      }

      const { data, error: adminError } = await client

        .from("product_admins")

        .select("user_id")

        .eq("user_id", userId)

        .maybeSingle()

      if (adminError) {
        setMessage(
          `No se pudo comprobar el acceso de administrador: ${adminError.message}`,
        )

        setSession(false)
      } else if (!data) {
        setMessage("Esta cuenta no está autorizada para administrar la tienda.")

        setSession(false)
      } else {
        setMessage("")

        setSession(true)

        await onProductsChanged()
      }
    }

    void client.auth.getSession().then(({ data, error: sessionError }) => {
      if (sessionError) {
        setMessage(`No se pudo comprobar la sesión: ${sessionError.message}`)

        setSession(false)

        return
      }

      void verifyAdmin(data.session?.user.id)
    })

    const { data } = client.auth.onAuthStateChange((_event, currentSession) => {
      window.setTimeout(() => void verifyAdmin(currentSession?.user.id), 0)
    })

    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    const previewUrls = imageFiles.map((file) => URL.createObjectURL(file))

    setImagePreviews(previewUrls)

    return () => previewUrls.forEach((url) => URL.revokeObjectURL(url))
  }, [imageFiles])

  // Incluye categorías antiguas que ya existan en productos guardados, para no
  // perderlas al editar.
  const categoryOptions = [
    ...new Set([
      ...CATEGORIES,
      ...products.map((product) => product.category),
      form.category,
    ]),
  ].filter(Boolean)

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!supabase) return

    setSaving(true)

    setMessage("")

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,

      password,
    })

    setMessage(
      !authError
        ? ""
        : authError.code === "invalid_credentials"
          ? "El correo o la contraseña no son correctos."
          : `No se pudo iniciar sesión: ${authError.message}`,
    )

    setSaving(false)
  }

  const signOut = async () => {
    if (!supabase) return

    const { error: authError } = await supabase.auth.signOut()

    setMessage(
      authError ? `No se pudo cerrar sesión: ${authError.message}` : "",
    )
  }

  const openForm = (
    values: ProductForm,
    productId: string | null,
    first: typeof firstVariant = null,
  ) => {
    initialForm.current = values
    setEditingId(productId)
    setFirstVariant(first)
    setImageFiles([])
    setForm(values)
    setMessage("")

    // Al pasar de un color a otro el formulario ya está abierto.
    if (formIsOpen.current) {
      window.scrollTo({ top: 0, behavior: "instant" })
      return
    }

    listScroll.current = window.scrollY
    window.history.pushState({}, "", FORM_PATH)
    formIsOpen.current = true
    setFormOpen(true)
  }

  const closeForm = () => {
    formIsOpen.current = false
    setFormOpen(false)
    setImageFiles([])

    if (window.location.pathname === FORM_PATH) window.history.back()
  }

  const canLeaveForm = () => {
    if (saving) return false

    const hasChanges =
      imageFiles.length > 0 ||
      Boolean(firstVariant?.name || firstVariant?.color) ||
      JSON.stringify(form) !== JSON.stringify(initialForm.current)

    return !hasChanges || window.confirm("¿Salir sin guardar los cambios?")
  }

  const requestCloseForm = () => {
    if (!canLeaveForm()) return

    setMessage("")
    closeForm()
  }

  // El formulario tiene su propia dirección: el botón "atrás" del navegador
  // vuelve a la lista, y pregunta antes si hay cambios sin guardar.
  const handlePopState = useRef(() => {})

  useEffect(() => {
    handlePopState.current = () => {
      const onFormPath = window.location.pathname === FORM_PATH

      if (!formIsOpen.current) {
        if (onFormPath) window.history.replaceState({}, "", LIST_PATH)
        return
      }

      if (onFormPath) return

      if (canLeaveForm()) {
        setMessage("")
        closeForm()
      } else {
        window.history.pushState({}, "", FORM_PATH)
      }
    }
  })

  useEffect(() => {
    // Al recargar no queda un formulario que mostrar, así que se abre la lista.
    if (window.location.pathname !== LIST_PATH)
      window.history.replaceState({}, "", LIST_PATH)

    const onPopState = () => handlePopState.current()

    window.addEventListener("popstate", onPopState)

    return () => window.removeEventListener("popstate", onPopState)
  }, [])

  useLayoutEffect(() => {
    window.scrollTo({
      top: formOpen ? 0 : listScroll.current,
      behavior: "instant",
    })
  }, [formOpen])

  const selectImages = (files?: FileList | File[]) => {
    if (!files?.length) return

    const selectedFiles = Array.from(files)

    const invalidType = selectedFiles.find((file) => !IMAGE_TYPES[file.type])

    if (invalidType) {
      setMessage("Usa imágenes JPG, PNG o WebP.")

      return
    }

    if (selectedFiles.some((file) => file.size > MAX_IMAGE_SIZE)) {
      setMessage("Cada imagen debe pesar como máximo 20 MB.")

      return
    }

    setMessage("")

    setImageFiles((current) => [...current, ...selectedFiles])
  }

  const saveProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!supabase) return

    if (
      !form.name.trim() ||
      !form.category.trim() ||
      form.price <= 0 ||
      form.stock < 0
    ) {
      setMessage(
        "Completa el nombre, categoría y un precio mayor a cero. El stock no puede ser negativo.",
      )

      return
    }

    if (
      form.compare_at_price !== null &&
      form.compare_at_price <= form.price
    ) {
      setMessage("El precio de oferta debe ser menor que el precio normal.")

      return
    }

    const variantName = form.variant_name?.trim() || null

    if (
      (!variantName && (siblings.length > 0 || form.variant_color)) ||
      (firstVariant && !firstVariant.name.trim())
    ) {
      setMessage("Escribe el nombre de cada color o variante.")

      return
    }

    if (!galleryEnabled && form.image_urls.length + imageFiles.length > 1) {
      setMessage(
        "Para guardar más de una foto, ejecuta la migración 20261112000000_product_image_gallery.sql en Supabase.",
      )
      return
    }

    setSaving(true)

    setMessage("")

    const uploadedImagePaths: string[] = []

    let productSaved = false

    try {
      const newImageUrls: string[] = []

      for (const originalFile of imageFiles) {
        const imageFile = await compressImage(originalFile)

        const extension = IMAGE_TYPES[imageFile.type]

        const uploadedImagePath = `${crypto.randomUUID()}.${extension}`

        const { error: uploadError } = await supabase.storage

          .from(PRODUCT_IMAGE_BUCKET)

          .upload(uploadedImagePath, imageFile, {
            contentType: imageFile.type,

            cacheControl: "3600",

            upsert: false,
          })

        if (uploadError) {
          const cleanup = uploadedImagePaths.length
            ? await supabase.storage

                .from(PRODUCT_IMAGE_BUCKET)

                .remove(uploadedImagePaths)
            : null

          setMessage(`No se pudo subir la imagen: ${uploadError.message}`)

          if (cleanup?.error) {
            setMessage(
              `No se pudo subir la imagen: ${uploadError.message}. También falló la limpieza de las imágenes cargadas: ${cleanup.error.message}`,
            )
          }

          return
        }

        uploadedImagePaths.push(uploadedImagePath)

        newImageUrls.push(
          supabase.storage

            .from(PRODUCT_IMAGE_BUCKET)

            .getPublicUrl(uploadedImagePath).data.publicUrl,
        )
      }

      const imageUrls = [...form.image_urls, ...newImageUrls]

      const product = {
        price: form.price,
        stock: form.stock,
        active: form.active,
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        image_url: imageUrls[0] ?? null,
        ...(galleryEnabled ? { image_urls: imageUrls } : {}),
        ...(extrasEnabled
          ? {
              compare_at_price: form.compare_at_price,
              label: form.label,
              variant_group: form.variant_group,
              variant_name: variantName,
              variant_color: form.variant_color,
            }
          : {}),
      }

      // Primero se completa el color del producto original: si eso falla, no
      // queda un segundo color suelto.
      const firstResult =
        firstVariant && form.variant_group
          ? await supabase
              .from("products")
              .update({
                variant_name: firstVariant.name.trim(),
                variant_color: firstVariant.color,
              })
              .eq("id", firstVariant.id)
          : null

      const result = firstResult?.error
        ? firstResult
        : editingId
          ? await supabase.from("products").update(product).eq("id", editingId)
          : await supabase.from("products").insert(product)

      if (result.error) {
        if (uploadedImagePaths.length) {
          const { error: cleanupError } = await supabase.storage

            .from(PRODUCT_IMAGE_BUCKET)

            .remove(uploadedImagePaths)

          if (cleanupError) {
            setMessage(
              `No se pudo guardar el producto: ${result.error.message}. También falló la limpieza de las imágenes: ${cleanupError.message}`,
            )

            return
          }
        }

        setMessage(`No se pudo guardar el producto: ${result.error.message}`)
      } else {
        productSaved = true

        const previousProduct = products.find((item) => item.id === editingId)
        const previousImages = previousProduct
          ? getProductImages(previousProduct)
          : []

        const imagesUsedElsewhere = new Set(
          products

            .filter((item) => item.id !== editingId)

            .flatMap(getProductImages),
        )

        const removedImagePaths = previousImages

          .filter(
            (imageUrl) =>
              !imageUrls.includes(imageUrl) &&
              !imagesUsedElsewhere.has(imageUrl),
          )

          .map(getProductImageStoragePath)

          .filter((path): path is string => path !== null)

        const { error: cleanupError } = removedImagePaths.length
          ? await supabase.storage

              .from(PRODUCT_IMAGE_BUCKET)

              .remove(removedImagePaths)
          : { error: null }

        closeForm()

        await onProductsChanged()

        setMessage(
          cleanupError
            ? `Producto guardado, pero no se pudieron eliminar las fotos reemplazadas: ${cleanupError.message}`
            : "Producto guardado.",
        )
      }
    } catch (saveError) {
      const detail =
        saveError instanceof Error ? saveError.message : String(saveError)

      const cleanup =
        !productSaved && uploadedImagePaths.length
          ? await supabase.storage

              .from(PRODUCT_IMAGE_BUCKET)

              .remove(uploadedImagePaths)
          : null

      setMessage(
        productSaved
          ? `Producto guardado, pero ocurrió un error al completar la limpieza: ${detail}`
          : cleanup?.error
            ? `No se pudo guardar el producto: ${detail}. También falló la limpieza de las imágenes cargadas: ${cleanup.error.message}`
            : `No se pudo guardar el producto: ${detail}`,
      )
    } finally {
      setSaving(false)
    }
  }

  const editProduct = (product: Product) =>
    openForm(
      {
        name: product.name,
        description: product.description,
        category: product.category,
        price: product.price,
        stock: product.stock,
        image_urls: getProductImages(product),
        active: product.active,
        compare_at_price: product.compare_at_price,
        label: product.label,
        variant_group: product.variant_group,
        variant_name: product.variant_name,
        variant_color: product.variant_color,
      },
      product.id,
    )

  // Parte con los mismos datos; solo faltan las fotos, el stock y el color.
  const addVariant = (product: Product) =>
    openForm(
      {
        ...EMPTY_FORM,
        name: product.name,
        description: product.description,
        category: product.category,
        price: product.price,
        compare_at_price: product.compare_at_price,
        variant_group: getVariantGroup(product),
      },
      null,
      product.variant_name
        ? null
        : { id: product.id, name: "", color: null },
    )

  const editingProduct = products.find((product) => product.id === editingId)

  const formGroup =
    form.variant_group ?? (editingProduct && getVariantGroup(editingProduct))

  const siblings = products.filter(
    (product) =>
      product.id !== editingId && getVariantGroup(product) === formGroup,
  )

  const toggleAvailability = async (product: Product) => {
    if (!supabase) return

    setMessage("")

    const { error: updateError } = await supabase

      .from("products")

      .update({ active: !product.active })

      .eq("id", product.id)

    if (updateError) {
      setMessage(`No se pudo actualizar el producto: ${updateError.message}`)

      return
    }

    await onProductsChanged()
  }

  const markOutOfStock = async (product: Product) => {
    if (!supabase || product.stock === 0) return

    setMessage("")

    const { error: updateError } = await supabase

      .from("products")

      .update({ stock: 0 })

      .eq("id", product.id)

    if (updateError) {
      setMessage(`No se pudo marcar como agotado: ${updateError.message}`)

      return
    }

    await onProductsChanged()
  }

  const deleteProduct = async (product: Product) => {
    if (
      !supabase ||
      !window.confirm(`¿Eliminar "${getFullName(product)}" permanentemente?`)
    )
      return

    setMessage("")

    const { error: deleteError } = await supabase

      .from("products")

      .delete()

      .eq("id", product.id)

    if (deleteError) {
      setMessage(`No se pudo eliminar el producto: ${deleteError.message}`)

      return
    }

    const imagesUsedElsewhere = new Set(
      products

        .filter((item) => item.id !== product.id)

        .flatMap(getProductImages),
    )

    const imagePaths = getProductImages(product)

      .filter((imageUrl) => !imagesUsedElsewhere.has(imageUrl))

      .map(getProductImageStoragePath)

      .filter((path): path is string => path !== null)

    const { error: cleanupError } = imagePaths.length
      ? await supabase.storage.from(PRODUCT_IMAGE_BUCKET).remove(imagePaths)
      : { error: null }

    await onProductsChanged()


    setMessage(
      cleanupError
        ? `Producto eliminado, pero no se pudieron borrar sus fotos: ${cleanupError.message}`
        : "Producto eliminado.",
    )
  }

  const normalizedQuery = normalizeText(query.trim())

  const visibleProducts = products.filter(
    (product) =>
      filter.matches(product) &&
      normalizeText(`${getFullName(product)} ${product.category}`).includes(
        normalizedQuery,
      ),
  )

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen bg-nacar text-tinta">
          <header className="border-b border-linea">
            <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-5 md:h-20 md:px-10">
              <span className="flex items-center gap-3">
                <img
                  src={logoKaba}
                  alt="KABA Beauty"
                  className="h-11 w-11 object-cover md:h-14 md:w-14"
                />
                <span className="hidden font-titulo text-2xl sm:inline">
                  Administración
                </span>
              </span>
              <nav className="flex items-center gap-1 text-sm sm:gap-3">
                <a
                  href="/"
                  onClick={(event) => {
                    event.preventDefault()
                    onBack()
                  }}
                  className="whitespace-nowrap rounded-full px-3 py-2.5 transition-colors hover:bg-rubor"
                >
                  Ver tienda
                </a>
                {session && (
                  <button
                    onClick={() => void signOut()}
                    className="whitespace-nowrap rounded-full px-3 py-2.5 transition-colors hover:bg-rubor"
                  >
                    Cerrar sesión
                  </button>
                )}
              </nav>
            </div>
          </header>

          <main className="mx-auto max-w-6xl px-5 pb-28 pt-10 md:px-10 md:pt-14">
            {message && !session && (
              <p
                role="status"
                className="mx-auto mb-6 max-w-md rounded-2xl bg-rubor px-5 py-4 text-sm"
              >
                {message}
              </p>
            )}
            {catalogError && (
              <p
                role="alert"
                className="mb-6 rounded-2xl border border-[#D7A6A0] bg-white px-5 py-4 text-sm text-[#8B3C35]"
              >
                {catalogError}
              </p>
            )}

            {session === null ? (
              <p className="py-16 text-center text-suave">
                Comprobando sesión...
              </p>
            ) : !session ? (
              <form
                onSubmit={(event) => void signIn(event)}
                className="mx-auto max-w-md rounded-[2rem] bg-rubor p-7 md:mt-6 md:p-10"
              >
                <h1 className="font-titulo text-4xl">Acceso privado</h1>
                <p className="mb-7 mt-2 text-suave">
                  Inicia sesión con la cuenta administradora de la tienda.
                </p>
                <label className="mb-4 block text-sm">
                  Correo
                  <input
                    type="email"
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-petalo bg-white px-4 py-3 text-base outline-none focus:border-rosa"
                  />
                </label>
                <label className="mb-7 block text-sm">
                  Contraseña
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-petalo bg-white px-4 py-3 text-base outline-none focus:border-rosa"
                  />
                </label>
                <button
                  disabled={saving}
                  className="w-full rounded-full bg-tinta px-4 py-4 text-white transition-colors hover:bg-rosa disabled:opacity-60"
                >
                  {saving ? "Ingresando..." : "Iniciar sesión"}
                </button>
              </form>
            ) : formOpen ? (
              <ProductFormPage
                key={editingId ?? `nuevo-${form.variant_group}`}
                form={form}
                onFormChange={setForm}
                isEditing={editingId !== null}
                extrasEnabled={extrasEnabled}
                siblings={siblings}
                firstVariant={firstVariant}
                onFirstVariantChange={(values) =>
                  setFirstVariant((first) => first && { ...first, ...values })
                }
                onOpenVariant={(product) => {
                  if (canLeaveForm()) editProduct(product)
                }}
                onAddVariant={() => {
                  if (editingProduct && canLeaveForm())
                    addVariant(editingProduct)
                }}
                saving={saving}
                message={message}
                categoryOptions={categoryOptions}
                imagePreviews={imagePreviews}
                onSelectImages={selectImages}
                onRemoveNewImage={(index) =>
                  setImageFiles((current) =>
                    current.filter((_, fileIndex) => fileIndex !== index),
                  )
                }
                onSubmit={(event) => void saveProduct(event)}
                onClose={requestCloseForm}
              />
            ) : (
              <>
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                  <h1 className="font-titulo text-4xl md:text-5xl">
                    Productos
                  </h1>
                  <button
                    onClick={() => openForm(EMPTY_FORM, null)}
                    className="rounded-full bg-rosa px-7 py-3.5 text-white transition-colors hover:bg-tinta"
                  >
                    Agregar producto
                  </button>
                </div>

                {!galleryEnabled && (
                  <p
                    role="status"
                    className="mt-6 rounded-2xl border border-linea bg-white px-5 py-4 text-sm leading-6 text-suave"
                  >
                    Por ahora cada producto admite una sola foto. Para usar
                    varias, ejecuta{" "}
                    <code className="break-all">
                      20261112000000_product_image_gallery.sql
                    </code>{" "}
                    en Supabase.
                  </p>
                )}

                {galleryEnabled && !extrasEnabled && (
                  <p
                    role="status"
                    className="mt-6 rounded-2xl border border-linea bg-white px-5 py-4 text-sm leading-6 text-suave"
                  >
                    Para usar ofertas, etiquetas y colores, ejecuta una vez{" "}
                    <code className="break-all">
                      20261227000000_product_offers_and_variants.sql
                    </code>{" "}
                    en Supabase.
                  </p>
                )}

                <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="-mx-5 flex gap-1 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:px-0">
                    {FILTERS.map((item) => (
                      <button
                        key={item.label}
                        onClick={() => setFilter(item)}
                        aria-pressed={filter === item}
                        className={`shrink-0 rounded-full px-4 py-2.5 text-sm transition-colors ${
                          filter === item
                            ? "bg-tinta text-white"
                            : "hover:bg-rubor"
                        }`}
                      >
                        {item.label}{" "}
                        <span className="tabular-nums opacity-70">
                          {products.filter(item.matches).length}
                        </span>
                      </button>
                    ))}
                  </div>
                  <input
                    type="search"
                    aria-label="Buscar productos"
                    placeholder="Buscar por nombre o categoría"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    className="w-full rounded-full border border-linea bg-white px-5 py-3 text-base outline-none placeholder:text-suave focus:border-rosa md:max-w-xs"
                  />
                </div>

                <ul className="mt-6 divide-y divide-linea border-y border-linea">
                  {visibleProducts.map((product) => {
                    const image = getProductImages(product)[0]

                    return (
                      <li
                        key={product.id}
                        className="flex flex-col gap-4 py-5 lg:flex-row lg:items-center"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-4">
                          <div
                            className={`h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-rubor ${
                              product.active ? "" : "opacity-50"
                            }`}
                          >
                            {image && (
                              <img
                                src={image}
                                alt=""
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h2 className="font-titulo text-xl leading-snug">
                              {product.name}
                            </h2>
                            <p className="mt-0.5 text-sm text-suave">
                              {product.variant_name && (
                                <span className="mr-2 inline-flex items-center gap-1.5 text-tinta">
                                  {product.variant_color && (
                                    <span
                                      aria-hidden="true"
                                      style={{
                                        backgroundColor: product.variant_color,
                                      }}
                                      className="h-3.5 w-3.5 rounded-full border border-tinta/20"
                                    />
                                  )}
                                  {product.variant_name}
                                </span>
                              )}
                              {product.category}
                            </p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                              <ProductPrice product={product} />
                              <ProductBadge product={product} />
                              {product.stock > 0 && (
                                <span className="text-sm text-suave">
                                  {product.stock}{" "}
                                  {product.stock === 1 ? "unidad" : "unidades"}
                                </span>
                              )}
                              {!product.active && (
                                <span className="rounded-full border border-petalo px-3 py-0.5 text-sm">
                                  Oculto
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-y-2 text-sm sm:gap-x-1 lg:w-[33rem] lg:justify-end">
                          <button
                            onClick={() => editProduct(product)}
                            aria-label={`Editar ${getFullName(product)}`}
                            className="rounded-full bg-tinta px-4 sm:mr-1 py-2.5 sm:px-5 text-white transition-colors hover:bg-rosa"
                          >
                            Editar
                          </button>
                          {extrasEnabled && (
                            <button
                              onClick={() => addVariant(product)}
                              aria-label={`Agregar otro color de ${product.name}`}
                              className="rounded-full px-2 py-2.5 sm:px-3 transition-colors hover:bg-rubor"
                            >
                              Agregar color
                            </button>
                          )}
                          <button
                            onClick={() => void toggleAvailability(product)}
                            aria-label={`${product.active ? "Ocultar" : "Publicar"} ${getFullName(product)}`}
                            className="rounded-full px-2 py-2.5 sm:px-3 transition-colors hover:bg-rubor"
                          >
                            {product.active ? "Ocultar" : "Publicar"}
                          </button>
                          {product.stock > 0 && (
                            <button
                              onClick={() => void markOutOfStock(product)}
                              aria-label={`Marcar agotado ${getFullName(product)}`}
                              className="rounded-full px-2 py-2.5 sm:px-3 transition-colors hover:bg-rubor"
                            >
                              Marcar agotado
                            </button>
                          )}
                          <button
                            onClick={() => void deleteProduct(product)}
                            aria-label={`Eliminar ${getFullName(product)}`}
                            className="rounded-full px-2 py-2.5 sm:px-3 text-[#A32E2E] transition-colors hover:bg-[#FBE4E1]"
                          >
                            Eliminar
                          </button>
                        </div>
                      </li>
                    )
                  })}
                  {visibleProducts.length === 0 && (
                    <li className="py-14 text-center text-suave">
                      {products.length > 0
                        ? "Ningún producto coincide con la búsqueda o el filtro."
                        : loading
                          ? "Cargando productos..."
                          : "Todavía no hay productos. Agrega el primero."}
                    </li>
                  )}
                </ul>
              </>
            )}
          </main>

          {session && message && !formOpen && (
            <div
              role="status"
              className="fixed inset-x-5 bottom-5 z-40 mx-auto flex max-w-lg items-center justify-between gap-3 rounded-2xl bg-tinta py-2 pl-5 pr-2 text-sm text-white shadow-xl"
            >
              <span className="py-2">{message}</span>
              <button
                onClick={() => setMessage("")}
                aria-label="Cerrar aviso"
                className="h-10 w-10 shrink-0 rounded-full transition-colors hover:bg-white/15"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      </MotionConfig>
    </LazyMotion>
  )
}

export default AdminPage
