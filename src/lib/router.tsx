import {
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type MouseEvent,
} from "react"

import { flushSync } from "react-dom"

// Navegación mínima entre la tienda, cada producto y el panel. Al cambiar de
// vista recuerda la posición de la página y, si el navegador lo permite,
// transforma la foto de la tarjeta en la foto grande del producto.

/** Nombre de la foto grande del producto durante la transición. */
export const PHOTO_TRANSITION = "foto-producto"

const listeners = new Set<() => void>()

let currentPath = window.location.pathname

let returning = false

/** Al volver de un producto, la tienda aparece como estaba, sin animarse. */
export const isReturningToStore = () => returning

window.history.scrollRestoration = "manual"

function subscribe(listener: () => void) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

export const usePath = () =>
  useSyncExternalStore(subscribe, () => currentPath)

const isAdmin = (path: string) => /^\/admin(\/|$)/.test(path)

function setPath(path: string) {
  returning = path === "/" && currentPath.startsWith("/producto/")
  currentPath = path
  listeners.forEach((listener) => listener())
}

const cardPhoto = (path: string) =>
  document.querySelector<HTMLElement>(
    `[data-foto-producto="${CSS.escape(path)}"]`,
  )

function show(path: string, placeScroll: () => void, animate = true) {
  const update = () => {
    flushSync(() => setPath(path))
    placeScroll()
  }

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches

  if (
    !animate ||
    reduceMotion ||
    document.hidden ||
    !document.startViewTransition
  ) {
    update()
    return
  }

  const previousPath = currentPath
  const origin = document.querySelector<HTMLElement>("[data-foto-principal]")
    ? null
    : cardPhoto(path)

  if (origin) origin.style.viewTransitionName = PHOTO_TRANSITION

  let destination: HTMLElement | null = null

  const transition = document.startViewTransition(() => {
    if (origin) origin.style.viewTransitionName = ""

    update()

    // De vuelta en la tienda, la foto grande regresa a su tarjeta.
    if (!document.querySelector("[data-foto-principal]")) {
      destination = cardPhoto(previousPath)
      if (destination)
        destination.style.viewTransitionName = PHOTO_TRANSITION
    }
  })

  const cleanUp = () => {
    if (destination) destination.style.viewTransitionName = ""
  }

  // Una navegación nueva puede cancelar la animación anterior: no es un error.
  transition.ready.catch(() => {})
  transition.finished.then(cleanUp, cleanUp)
}

const scrollToHash = (hash: string, behavior: ScrollBehavior) => {
  const target = hash && document.getElementById(hash.slice(1))

  if (target) target.scrollIntoView({ behavior })
  else window.scrollTo({ top: 0, behavior })
}

/** Con `replace` cambia de vista en el lugar: ni sube la página ni suma "atrás". */
export function navigate(to: string, { replace = false } = {}) {
  const url = new URL(to, window.location.origin)

  if (url.pathname === currentPath) {
    scrollToHash(url.hash, "smooth")
    return
  }

  if (replace) {
    window.history.replaceState(window.history.state, "", url.pathname)
    show(url.pathname, () => {})
    return
  }

  window.history.replaceState(
    { ...window.history.state, scrollY: window.scrollY },
    "",
  )
  window.history.pushState({}, "", url.pathname)
  show(url.pathname, () => scrollToHash(url.hash, "instant"))
}

window.addEventListener("popstate", (event) => {
  const path = window.location.pathname

  // El carrito y el panel agregan entradas propias sin cambiar de vista.
  if (path === currentPath) return

  if (isAdmin(path) && isAdmin(currentPath)) {
    setPath(path)
    return
  }

  const top = Number(event.state?.scrollY) || 0

  show(
    path,
    () => window.scrollTo({ top, behavior: "instant" }),
    !event.hasUAVisualTransition,
  )
})

/** Enlace interno. Conserva abrir en otra pestaña con Ctrl o clic central. */
export default function Link({
  href,
  replace,
  onClick,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string
  replace?: boolean
}) {
  const follow = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return

    event.preventDefault()
    navigate(href, { replace })
  }

  return <a href={href} onClick={follow} {...props} />
}
