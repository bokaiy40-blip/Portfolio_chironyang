import { optimizedMedia } from './media-manifest'

export const mediaUrl = (source: string) => {
  const url = optimizedMedia[source]?.url || source
  const base = (import.meta.env.VITE_MEDIA_BASE_URL as string | undefined)?.replace(/\/$/, '')
  return base && url.startsWith('/optimized/') ? base + url : url
}

const variantSet = (value?: string) => value?.split(', ').map((entry) => {
  const [url, width] = entry.split(' ')
  const base = (import.meta.env.VITE_MEDIA_BASE_URL as string | undefined)?.replace(/\/$/, '')
  return (base ? base + url : url) + ' ' + width
}).join(', ')

export const responsiveImageProps = (source: string, sizes = '(max-width: 768px) 90vw, 600px') => {
  const entry = optimizedMedia[source]
  return {
    src: mediaUrl(source),
    ...(entry?.srcSet ? { srcSet: variantSet(entry.srcSet), sizes } : {}),
  }
}

export const applyResponsiveImage = (image: HTMLImageElement, source: string, sizes?: string) => {
  const entry = optimizedMedia[source]
  const props = responsiveImageProps(source, sizes)
  if (entry?.placeholder) {
    image.style.backgroundImage = 'url("' + entry.placeholder + '")'
    image.style.backgroundSize = 'cover'
    image.style.backgroundPosition = 'center'
    const clear = () => { image.style.backgroundImage = ''; image.style.backgroundSize = ''; image.style.backgroundPosition = '' }
    image.addEventListener('load', clear, { once: true })
    image.addEventListener('error', clear, { once: true })
  }
  if (props.srcSet) {
    image.sizes = props.sizes || '100vw'
    image.srcset = props.srcSet
  } else {
    image.removeAttribute('srcset')
    image.removeAttribute('sizes')
  }
  image.src = props.src
}

export const prefersLightMedia = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
  Boolean((navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection?.saveData) ||
  ['slow-2g', '2g'].includes((navigator as Navigator & { connection?: { effectiveType?: string } }).connection?.effectiveType || '')
