/**
 * Save a picture as PNG. The site serves AVIF, which many editors and slide tools
 * cannot open, so the browser converts it before saving.
 */
export async function downloadAsPng(source: string, name: string, maxWidth = 1920): Promise<void> {
  const image = new Image()
  image.src = source
  await image.decode()
  const scale = Math.min(1, maxWidth / image.naturalWidth)
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(image.naturalWidth * scale)
  canvas.height = Math.round(image.naturalHeight * scale)
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"))
  if (!blob) throw new Error("The browser could not create a PNG")

  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `${name}.png`
  link.click()
  // Give the browser time to start reading the file before its address goes away.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
