import type Lenis from 'lenis'
import { t } from '../locale'
import { applyResponsiveImage, mediaUrl } from '../media'

export const createCompetitionPreview = (smoothScroll?: Lenis) => {
  createCompetitionMoreButtonMotion()
  const images = [...document.querySelectorAll<HTMLImageElement>('.competition-media img')]
  if (!images.length) return

  type PreviewSlide =
    | { type: 'image'; src: string; alt: string }
    | { type: 'video'; src: string; poster: string; alt: string }
  const brochureSlides: PreviewSlide[] = [
    { type: 'image', src: '/competitions/iot-brochure-01.png', alt: t('全国大学生物联网设计竞赛三折页 · 外侧', 'IoT design brochure · Outside') },
    { type: 'image', src: '/competitions/iot-brochure-02.png', alt: t('全国大学生物联网设计竞赛三折页 · 内侧', 'IoT design brochure · Inside') },
  ]
  const roboticsSlides: PreviewSlide[] = Array.from({ length: 13 }, (_, index) => {
    const page = String(index + 1).padStart(2, '0')
    return { type: 'image', src: `/competitions/robotics-${page}.png`, alt: `${t('中国机器人及人工智能大赛结项汇报 · 第', 'Robotics project report · Page ')} ${index + 1}${t(' 页', '')}` }
  })
  const embeddedSlides: PreviewSlide[] = [
    { type: 'video', src: '/media/embedded-intro.mp4', poster: '/competitions/embedded.webp', alt: t('嵌入式芯片与系统设计竞赛 · 项目介绍视频', 'Embedded systems competition · Project video') },
    { type: 'image', src: '/competitions/embedded.webp', alt: t('嵌入式芯片与系统设计竞赛 · 项目展示', 'Embedded systems competition · Project display') },
    { type: 'image', src: '/competitions/embedded-onsite.jpg', alt: t('嵌入式芯片与系统设计竞赛 · 全国总决赛现场', 'Embedded systems competition · National final') },
  ]
  const slidesForImage = (image: HTMLImageElement): PreviewSlide[] => {
    if (image.alt === t('中国机器人及人工智能大赛团队合影', 'Team at the China Robotics and AI Competition')) {
      return [...roboticsSlides, { type: 'image', src: '/competitions/ai-robotics.webp', alt: t('中国机器人及人工智能大赛现场', 'At the China Robotics and AI Competition') }]
    }
    if (image.alt === t('全国大学生物联网设计竞赛现场', 'At the National University IoT Design Competition')) {
      return [...brochureSlides, { type: 'image', src: '/competitions/iot-design.webp', alt: t('全国大学生物联网设计竞赛现场', 'At the National University IoT Design Competition') }]
    }
    if (image.alt === t('全国大学生嵌入式芯片与系统设计竞赛现场', 'At the National Undergraduate Embedded Chip and System Design Competition')) return embeddedSlides
    return [{ type: 'image', src: image.currentSrc || image.src || image.dataset.src || '', alt: image.alt }]
  }

  const preview = document.createElement('div')
  preview.className = 'competition-preview'
  preview.setAttribute('role', 'dialog')
  preview.setAttribute('aria-modal', 'true')
  preview.setAttribute('aria-hidden', 'true')
  preview.innerHTML = `<div class="competition-preview-backdrop" data-preview-close></div><div class="competition-preview-panel"><button class="competition-preview-close" type="button" aria-label="${t('关闭预览', 'Close preview')}"><span class="span-mother"><span>${t('关', 'Cl')}</span><span>${t('闭', 'ose')}</span></span><span class="span-mother2" aria-hidden="true"><span>${t('关', 'Cl')}</span><span>${t('闭', 'ose')}</span></span></button><div class="competition-preview-media"><button class="competition-preview-nav competition-preview-prev" type="button" aria-label="${t('上一页', 'Previous slide')}" hidden>‹</button><img class="competition-preview-image" alt="" /><video class="competition-preview-video" controls playsinline preload="metadata" hidden></video><button class="competition-preview-nav competition-preview-next" type="button" aria-label="${t('下一页', 'Next slide')}" hidden>›</button></div><div class="competition-preview-meta"><p class="competition-preview-caption"></p><span class="competition-preview-counter" aria-live="polite"></span></div></div>`
  document.body.appendChild(preview)

  const previewImage = preview.querySelector<HTMLImageElement>('.competition-preview-image')!
  const previewVideo = preview.querySelector<HTMLVideoElement>('.competition-preview-video')!
  const caption = preview.querySelector<HTMLElement>('.competition-preview-caption')!
  const counter = preview.querySelector<HTMLElement>('.competition-preview-counter')!
  const closeButton = preview.querySelector<HTMLButtonElement>('.competition-preview-close')!
  const previousButton = preview.querySelector<HTMLButtonElement>('.competition-preview-prev')!
  const nextButton = preview.querySelector<HTMLButtonElement>('.competition-preview-next')!
  let lastTrigger: HTMLElement | null = null
  let isOpen = false
  let activeSlides: PreviewSlide[] = []
  let activeSlideIndex = 0
  const preloadedSources = new Set<string>()

  const preloadSlides = (slides: PreviewSlide[]) => {
    slides.forEach((slide) => {
      if (slide.type !== 'image') return
      const { src } = slide
      if (!src || preloadedSources.has(src)) return
      preloadedSources.add(src)
      const image = new Image()
      image.decoding = 'async'
      image.fetchPriority = 'low'
      applyResponsiveImage(image, src, '(max-width: 1500px) 90vw, 1400px')
    })
  }

  const setSlide = (index: number) => {
    if (!activeSlides.length) return
    activeSlideIndex = (index + activeSlides.length) % activeSlides.length
    const slide = activeSlides[activeSlideIndex]
    const isVideo = slide.type === 'video'
    previewImage.hidden = isVideo
    previewVideo.hidden = !isVideo
    previewVideo.pause()
    previewVideo.removeAttribute('src')
    previewVideo.removeAttribute('poster')
    previewVideo.load()
    if (slide.type === 'video') {
      previewVideo.src = mediaUrl(slide.src)
      previewVideo.poster = mediaUrl(slide.poster)
      previewVideo.setAttribute('aria-label', slide.alt)
      previewVideo.load()
    } else {
      applyResponsiveImage(previewImage, slide.src, '(max-width: 1500px) 90vw, 1400px')
      previewImage.alt = slide.alt
    }
    caption.textContent = slide.alt
    const hasNavigation = activeSlides.length > 1
    previousButton.hidden = !hasNavigation
    nextButton.hidden = !hasNavigation
    counter.hidden = !hasNavigation
    counter.textContent = hasNavigation ? `${activeSlideIndex + 1} / ${activeSlides.length}` : ''
    if (hasNavigation) {
      const nextSlide = activeSlides[(activeSlideIndex + 1) % activeSlides.length]
      const previousSlide = activeSlides[(activeSlideIndex - 1 + activeSlides.length) % activeSlides.length]
      preloadSlides([nextSlide, previousSlide])
    }
  }

  const close = () => {
    if (!isOpen) return
    isOpen = false
    preview.classList.remove('is-open')
    preview.setAttribute('aria-hidden', 'true')
    document.body.classList.remove('competition-preview-open')
    previewVideo.pause()
    previewVideo.removeAttribute('src')
    previewVideo.load()
    smoothScroll?.start()
    lastTrigger?.focus()
    activeSlides = []
  }

  const open = (image: HTMLImageElement) => {
    lastTrigger = image.closest<HTMLElement>('.competition-media')
    activeSlides = slidesForImage(image)
    setSlide(0)
    preview.classList.add('is-open')
    preview.setAttribute('aria-hidden', 'false')
    document.body.classList.add('competition-preview-open')
    smoothScroll?.stop()
    isOpen = true
    // Only adjacent slides are preloaded by setSlide().
    closeButton.focus()
  }

  images.forEach((image) => {
    const trigger = image.closest<HTMLElement>('.competition-media')
    if (!trigger) return
    trigger.setAttribute('role', 'button')
    trigger.setAttribute('tabindex', '0')
    trigger.setAttribute('aria-label', `${t('点击查看大图：', 'Enlarge image — ')}${image.alt}`)
    trigger.addEventListener('click', () => open(image))
    trigger.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      open(image)
    })
  })

  closeButton.addEventListener('click', close)
  previousButton.addEventListener('click', () => setSlide(activeSlideIndex - 1))
  nextButton.addEventListener('click', () => setSlide(activeSlideIndex + 1))
  preview.querySelector<HTMLElement>('[data-preview-close]')?.addEventListener('click', close)
  document.addEventListener('keydown', (event) => {
    if (!isOpen) return
    if (event.key === 'Escape') close()
    if (activeSlides.length < 2) return
    if (event.key === 'ArrowLeft') { event.preventDefault(); setSlide(activeSlideIndex - 1) }
    if (event.key === 'ArrowRight') { event.preventDefault(); setSlide(activeSlideIndex + 1) }
  })
}


const createCompetitionMoreButtonMotion = () => {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('.competition-more-button')]
  if (!buttons.length) return

  buttons.forEach((button) => {
    const image = button.closest<HTMLElement>('.competition-card')?.querySelector<HTMLImageElement>('.competition-media img')
    button.addEventListener('click', () => image?.closest<HTMLElement>('.competition-media')?.click())
  })
}
