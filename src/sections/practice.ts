import { gsap } from 'gsap'
import { mediaUrl } from '../media'

export const createPracticeWallHover = () => {
  const list = document.querySelector<HTMLElement>('[data-practice-wall-list]')
  const preview = document.querySelector<HTMLElement>('[data-practice-preview]')
  const previewImage = preview?.querySelector<HTMLImageElement>('img')
  const previewIndex = preview?.querySelector<HTMLElement>('span')
  const rows = list ? [...list.querySelectorAll<HTMLElement>('.practice-wall-row')] : []
  if (!list || !preview || !previewImage || !previewIndex || !rows.length) return

  // Keep the cursor preview in the viewport's coordinate system. The practice
  // chapter participates in page transitions, so leaving a fixed child inside
  // it can make its position relative to a transformed ancestor instead of
  // the actual pointer.
  if (preview.parentElement !== document.body) document.body.appendChild(preview)

  const media = gsap.matchMedia()
  media.add({ desktop: '(hover: hover) and (pointer: fine)', reduceMotion: '(prefers-reduced-motion: reduce)' }, (context) => {
    const { desktop, reduceMotion } = context.conditions as { desktop?: boolean; reduceMotion?: boolean }
    if (!desktop) return

    let activeRow: HTMLElement | null = null
    let lastPointer: { x: number; y: number } | null = null
    let activePreviewSource = ''
    const moveX = gsap.quickTo(preview, 'x', { duration: reduceMotion ? 0 : .28, ease: 'power3.out' })
    const moveY = gsap.quickTo(preview, 'y', { duration: reduceMotion ? 0 : .28, ease: 'power3.out' })
    const previewImageCache = new Map<string, HTMLImageElement>()
    const getPreviewImage = (source: string) => {
      const cachedImage = previewImageCache.get(source)
      if (cachedImage) return cachedImage
      const image = new Image()
      image.decoding = 'async'
      image.loading = 'eager'
      image.fetchPriority = 'low'
      image.src = mediaUrl(source, true)
      previewImageCache.set(source, image)
      return image
    }
    const resizePreviewToImage = () => {
      if (!previewImage.naturalWidth || !previewImage.naturalHeight) return
      const maxWidth = Math.min(window.innerWidth * .32, 360)
      const maxHeight = Math.min(window.innerHeight * .64, 540)
      const scale = Math.min(maxWidth / previewImage.naturalWidth, maxHeight / previewImage.naturalHeight)
      preview.style.width = `${Math.round(previewImage.naturalWidth * scale)}px`
      preview.style.height = `${Math.round(previewImage.naturalHeight * scale)}px`
    }
    const place = (clientX: number, clientY: number) => {
      const bounds = preview.getBoundingClientRect()
      const margin = 20
      const x = Math.min(Math.max(clientX + 26, margin), Math.max(margin, window.innerWidth - bounds.width - margin))
      const y = Math.min(Math.max(clientY - bounds.height * .56, margin), Math.max(margin, window.innerHeight - bounds.height - margin))
      moveX(x)
      moveY(y)
    }
    const show = (row: HTMLElement, clientX?: number, clientY?: number) => {
      activeRow = row
      rows.forEach((item) => item.classList.toggle('is-active', item === row))
      const source = row.dataset.practiceImage || ''
      const cachedImage = getPreviewImage(source)
      activePreviewSource = source
      preview.classList.toggle('is-image-loading', !(cachedImage?.complete && cachedImage.naturalWidth > 0))
      previewImage.src = mediaUrl(source, true)
      previewIndex.textContent = row.dataset.practiceIndex || ''
      if (cachedImage?.complete && cachedImage.naturalWidth > 0) resizePreviewToImage()
      if (clientX !== undefined && clientY !== undefined) place(clientX, clientY)
      else {
        const rowBounds = row.getBoundingClientRect()
        place(rowBounds.right, rowBounds.top + rowBounds.height * .5)
      }
      gsap.to(preview, { autoAlpha: 1, scale: 1, rotation: -2, duration: reduceMotion ? 0 : .32, ease: 'power3.out', overwrite: 'auto' })
    }
    const hide = () => {
      activeRow = null
      rows.forEach((item) => item.classList.remove('is-active'))
      gsap.to(preview, { autoAlpha: 0, scale: .94, duration: reduceMotion ? 0 : .22, ease: 'power2.out', overwrite: 'auto' })
    }
    const handlePointerMove = (event: PointerEvent) => {
      lastPointer = { x: event.clientX, y: event.clientY }
      const targetRow = event.target instanceof Element
        ? event.target.closest<HTMLElement>('.practice-wall-row')
        : null
      const hoveredRow = targetRow && list.contains(targetRow)
        ? targetRow
        : rows.find((row) => {
        const bounds = row.getBoundingClientRect()
        return event.clientX >= bounds.left && event.clientX <= bounds.right && event.clientY >= bounds.top && event.clientY <= bounds.bottom
      })
      if (!hoveredRow) {
        if (activeRow) hide()
        return
      }
      if (hoveredRow !== activeRow) show(hoveredRow, event.clientX, event.clientY)
      place(event.clientX, event.clientY)
    }
    const handleFocus = (event: FocusEvent) => {
      const row = event.currentTarget as HTMLElement
      show(row)
    }
    const handleBlur = () => {
      window.setTimeout(() => { if (!list.contains(document.activeElement)) hide() }, 0)
    }
    const handlePreviewLoad = () => {
      const loadedSource = previewImage.currentSrc || previewImage.src
      const expectedSource = activePreviewSource ? new URL(mediaUrl(activePreviewSource, true), window.location.href).href : ''
      if (expectedSource && loadedSource !== expectedSource) return
      preview.classList.remove('is-image-loading')
      resizePreviewToImage()
      if (lastPointer) place(lastPointer.x, lastPointer.y)
      else if (activeRow) {
        const rowBounds = activeRow.getBoundingClientRect()
        place(rowBounds.right, rowBounds.top + rowBounds.height * .5)
      }
    }
    const handleResize = () => {
      if (!activeRow) return
      resizePreviewToImage()
      if (lastPointer) place(lastPointer.x, lastPointer.y)
    }
    const rowHandlers = rows.map((row) => {
      const handleEnter = (event: PointerEvent) => show(row, event.clientX, event.clientY)
      row.addEventListener('pointerenter', handleEnter)
      row.addEventListener('focus', handleFocus)
      row.addEventListener('blur', handleBlur)
      return { row, handleEnter }
    })

    gsap.set(preview, { autoAlpha: 0, x: -500, y: -500, scale: .94, rotation: -2, transformOrigin: 'center center' })
    previewImage.addEventListener('load', handlePreviewLoad)
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('resize', handleResize)
      previewImage.removeEventListener('load', handlePreviewLoad)
      rowHandlers.forEach(({ row, handleEnter }) => {
        row.removeEventListener('pointerenter', handleEnter)
        row.removeEventListener('focus', handleFocus)
        row.removeEventListener('blur', handleBlur)
        row.classList.remove('is-active')
      })
      gsap.killTweensOf(preview)
    }
  })
}
