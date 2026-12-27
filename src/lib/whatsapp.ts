const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER ?? "").replace(
  /\D/g,
  "",
)

/** Enlace para escribir a la tienda, o `null` si falta configurar el número. */
export const whatsappUrl = (message: string) =>
  WHATSAPP_NUMBER
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
    : null

export const WHATSAPP_CONTACT_URL = whatsappUrl(
  "Hola, quisiera conocer más sobre KABA Beauty.",
)
