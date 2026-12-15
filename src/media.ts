import manifest from './media-manifest.json'

type MediaVariant = { url: string; width?: number; height?: number; srcSet?: string; avifSrcSet?: string; placeholder?: string }
const variants: Record<string, MediaVariant> = manifest
const base = import.meta.env.VITE_MEDIA_BASE_URL?.replace(/\/$/, '') ?? ''
const withBase = (url: string) => url.startsWith('/optimized/') ? base + url : url
const srcset = (value?: string) => value?.split(', ').map(withBase).join(', ')

export function mediaUrl(source: string, thumbnail = false) {
  const entry = variants[source]
  const url = thumbnail && entry?.srcSet ? entry.srcSet.split(' ')[0] : entry?.url ?? source
  return withBase(url)
}

export function imageSources(source: string) {
  const variant = variants[source]
  return {
    avif: srcset(variant?.avifSrcSet),
    webp: srcset(variant?.srcSet),
    placeholder: variant?.placeholder,
    width: variant?.width,
    height: variant?.height,
  }
}

export function applyResponsiveImage(image: HTMLImageElement, source: string, sizes = '(max-width: 768px) 92vw, 600px') {
  const variant = imageSources(source)
  if (variant.placeholder) {
    image.style.background = `center / cover url("${variant.placeholder}")`
    image.onload = () => image.style.removeProperty('background')
  }
  const existing = image.parentElement instanceof HTMLPictureElement ? image.parentElement : null
  if (variant.avif) {
    const picture = existing ?? document.createElement('picture')
    const avif = picture.querySelector('source') ?? document.createElement('source')
    avif.type = 'image/avif'
    avif.sizes = sizes
    avif.srcset = variant.avif
    if (!existing) {
      image.replaceWith(picture)
      picture.append(avif, image)
    }
  } else {
    existing?.querySelector('source')?.remove()
  }
  if (variant.webp) {
    image.sizes = sizes
    image.srcset = variant.webp
  } else {
    image.removeAttribute('srcset')
  }
  image.src = mediaUrl(source)
}

export function prefersLightMedia() {
  if (new URLSearchParams(location.search).get('mode') === 'lite') return true
  const device = navigator as Navigator & {
    deviceMemory?: number
    connection?: { saveData?: boolean; effectiveType?: string }
  }
  return matchMedia('(prefers-reduced-motion: reduce)').matches ||
    Boolean(device.connection?.saveData) || ['2g', 'slow-2g'].includes(device.connection?.effectiveType ?? '') ||
    (device.deviceMemory ?? 8) <= 2 || (device.hardwareConcurrency || 8) <= 2
}
