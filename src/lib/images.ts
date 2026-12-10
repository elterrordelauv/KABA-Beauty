const MAX_DIMENSION = 1600

const QUALITY = 0.85

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, QUALITY))
}

/**
 * Reduce la foto a un máximo de 1600 px por lado y la convierte a WebP
 * (o JPEG si el navegador no puede generar WebP). Si la versión comprimida
 * no es más liviana, se devuelve el archivo original.
 */
export async function compressImage(file: File): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file)

    const scale = Math.min(
      1,
      MAX_DIMENSION / Math.max(bitmap.width, bitmap.height),
    )

    const canvas = document.createElement("canvas")

    canvas.width = Math.round(bitmap.width * scale)

    canvas.height = Math.round(bitmap.height * scale)

    const context = canvas.getContext("2d")

    if (!context) {
      bitmap.close()

      return file
    }

    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)

    bitmap.close()

    let blob = await canvasToBlob(canvas, "image/webp")

    if (!blob || blob.type !== "image/webp") {
      blob = await canvasToBlob(canvas, "image/jpeg")
    }

    if (!blob || blob.size >= file.size) return file

    const extension = blob.type === "image/webp" ? "webp" : "jpg"

    const baseName = file.name.replace(/\.[^.]+$/, "") || "foto"

    return new File([blob], `${baseName}.${extension}`, { type: blob.type })
  } catch (error) {
    console.warn("No se pudo comprimir la imagen; se subirá la original.", error)

    return file
  }
}
