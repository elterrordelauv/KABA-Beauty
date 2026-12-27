import { useEffect, useRef } from "react"

const FOCUSABLE = "a[href], button:not([disabled]), input, select, textarea"

// Una ventana puede abrirse mientras otra termina su animación de salida, por
// eso se cuentan los bloqueos en vez de guardar el valor anterior.
let scrollLocks = 0

function lockScroll() {
  scrollLocks += 1
  document.body.style.overflow = "hidden"

  return () => {
    scrollLocks -= 1
    if (scrollLocks === 0) document.body.style.overflow = ""
  }
}

/**
 * Comportamiento común de las ventanas superpuestas: cierra con Escape, evita
 * que la página se desplace detrás y mantiene el foco del teclado adentro.
 */
export default function useDialog<T extends HTMLElement>(onClose: () => void) {
  const dialogRef = useRef<T>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const previousFocus = document.activeElement
    const unlockScroll = lockScroll()

    dialogRef.current?.focus({ preventScroll: true })

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseRef.current()
        return
      }

      const dialog = dialogRef.current
      if (event.key !== "Tab" || !dialog) return

      const focusable = [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)]
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      const outside = !dialog.contains(active)

      if (event.shiftKey && (active === first || active === dialog || outside)) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && (active === last || outside)) {
        event.preventDefault()
        first?.focus()
      }
    }

    window.addEventListener("keydown", onKeyDown)

    return () => {
      window.removeEventListener("keydown", onKeyDown)
      unlockScroll()
      if (previousFocus instanceof HTMLElement)
        previousFocus.focus({ preventScroll: true })
    }
  }, [])

  return dialogRef
}
