import { skillCards, menuItems, socialVideoItems, socialIconItems, socialFollowItems, photoWallItems, yoyoHobbyMarkup, socialFollowLabel, logoWallMarkup, portfolioMarkup } from './sections/content'
import { t, english } from './locale'
import './style.css'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { createElement } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import StaggeredMenu from './components/StaggeredMenu'
import { mediaUrl, applyResponsiveImage, imageSources, prefersLightMedia } from './media'

gsap.registerPlugin(ScrollTrigger)

const smoothScroll = prefersLightMedia() ? undefined : new Lenis({
  anchors: true,
  lerp: 0.09,
  smoothWheel: true,
  syncTouch: false,
  wheelMultiplier: 0.92,
  respectReducedMotion: true,
  prevent: (node) => Boolean(node.closest('.about-face, .competition-preview, [data-lenis-prevent]')),
})
smoothScroll?.on('scroll', ScrollTrigger.update)
if (smoothScroll) gsap.ticker.add((time) => smoothScroll.raf(time * 1000))
gsap.ticker.lagSmoothing(0)

const app = document.querySelector<HTMLDivElement>('#app')
if (!app) throw new Error('App root is missing')

const runWhenIdle = (callback: () => void, timeout = 1200) => {
  const requestIdle = (window as unknown as { requestIdleCallback?: (task: () => void, options?: { timeout: number }) => number }).requestIdleCallback
  if (requestIdle) requestIdle(callback, { timeout })
  else setTimeout(callback, Math.min(timeout, 420))
}

if (import.meta.env.VITE_VERCEL_ANALYTICS === 'true') runWhenIdle(() => {
  void import('@vercel/analytics').then(({ inject }) => inject()).catch(() => undefined)
})

app.innerHTML = portfolioMarkup

const staggeredMenuMount = app.querySelector<HTMLElement>('#staggered-menu-mount')
if (staggeredMenuMount) {
  const staggeredMenuRoot = createRoot(staggeredMenuMount)
  flushSync(() => staggeredMenuRoot.render(createElement(StaggeredMenu, {
    items: menuItems,
    socialItems: socialFollowItems.map((item) => ({ label: item.label, link: item.href })),
    displaySocials: true,
    displayItemNumbering: true,
    menuButtonColor: '#050505',
    openMenuButtonColor: '#F7F7EF',
    changeMenuColorOnOpen: true,
    colors: ['#C7FF00', '#F7F7EF', '#303A2D'],
    accentColor: '#C7FF00',
    isFixed: true,
    closeOnClickAway: true,
  })))
}

const topographyBackground = document.createElement('div')
topographyBackground.id = 'topography-background'
topographyBackground.className = 'topography-container topography-fallback'
topographyBackground.setAttribute('aria-hidden', 'true')
app.prepend(topographyBackground)
const startTopography = () => {
  if (prefersLightMedia()) return
  void import('./topography').then(({ createTopography }) => {
    topographyBackground.classList.remove('topography-fallback')
    createTopography(topographyBackground)
  }).catch(() => topographyBackground.classList.add('topography-fallback'))
}
if (matchMedia('(pointer: coarse)').matches) {
  window.addEventListener('pointerdown', startTopography, { once: true, passive: true })
} else {
  runWhenIdle(startTopography)
}
const aboutProfileImage = app.querySelector<HTMLImageElement>('.about-reference-head .profile-image')
if (aboutProfileImage) aboutProfileImage.style.backgroundImage = `url(${imageSources('/about-profile-2026.webp').placeholder})`
document.querySelectorAll<HTMLElement>('[data-about-reveal]').forEach((target) => {
  target.textContent = target.dataset.aboutReveal || ''
})

let aboutTextRevealsPromise: Promise<void> | null = null
const createAboutTextReveals = () => {
  if (aboutTextRevealsPromise) return aboutTextRevealsPromise
  aboutTextRevealsPromise = import('./components/originkit/ui/BlockTextReveal').then(({ default: BlockTextReveal }) => {
  const targets = [...document.querySelectorAll<HTMLElement>('[data-about-reveal]')]
  const configurations = targets.flatMap((target) => {
    const text = target.dataset.aboutReveal
    if (!text) return []
    const computed = getComputedStyle(target)
    return [{ target, text, computed }]
  })
  configurations.forEach(({ target, text, computed }) => {
    createRoot(target).render(createElement(BlockTextReveal, {
      text,
      font: {
        fontFamily: computed.fontFamily,
        fontSize: computed.fontSize,
        fontWeight: Number(computed.fontWeight) || 400,
        lineHeight: computed.lineHeight,
        letterSpacing: computed.letterSpacing,
      },
      align: computed.textAlign === 'right' ? 'right' : computed.textAlign === 'center' ? 'center' : 'left',
      textColor: computed.color,
      blockColor: 'rgb(0 0 0 / 58%)',
      revealType: 'blocks',
      direction: 'left',
      speed: 60,
      rounded: 0,
      style: { width: '100%', minWidth: 0 },
    }))
  })
  })
  return aboutTextRevealsPromise
}

const mainContent = app.querySelector('main')!
const quickProfile = document.createElement('a')
quickProfile.href = english ? '/en/resume/' : '/resume/'
quickProfile.textContent = t('简历与项目', 'Résumé and projects')
quickProfile.style.cssText = 'display:block;text-align:center;padding:18px;font-size:12px;letter-spacing:.12em;background:#fcfcfb;color:#111;text-decoration:underline;text-underline-offset:4px'
app.append(quickProfile)
const projectBase = english ? '/en/projects/' : '/projects/'
const practiceProjects = ['embedded-control', 'robot-navigation', 'terrain-visualization', 'digit-recognition']
document.querySelectorAll<HTMLElement>('.practice-wall-row').forEach((row, index) => {
  const heading = row.querySelector('h3')!
  const link = document.createElement('a')
  link.href = projectBase + practiceProjects[index] + '/'
  link.textContent = heading.textContent
  heading.replaceChildren(link)
})
const iotInfo = document.querySelector('.competition-card:nth-child(2) .competition-info')
iotInfo?.insertAdjacentHTML('beforeend', `<a class="project-link" href="${projectBase}iot-design/">${t('项目详情','Project record')} ↗</a>`)
const skillsSection = document.querySelector<HTMLElement>('#skills')!
const practiceSection = document.querySelector<HTMLElement>('#practice')!
const backgroundSection = document.querySelector<HTMLElement>('#background')!
const competitionSection = document.querySelector<HTMLElement>('#competitions')!
const hobbiesSection = document.querySelector<HTMLElement>('#hobbies')!
const contactSection = document.querySelector<HTMLElement>('#contact')!
const runWhenNear = (target: Element | null, callback: () => void, rootMargin = '800px 0px') => {
  if (!target || !('IntersectionObserver' in window)) {
    callback()
    return
  }
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return
    observer.disconnect()
    callback()
  }, { rootMargin })
  observer.observe(target)
}
runWhenNear(competitionSection, () => document.documentElement.classList.add('editorial-font-ready'))
const photographyStackMount = hobbiesSection.querySelector<HTMLElement>('#photography-stack-mount')
let photographyStackModulePromise: Promise<any> | null = null
const loadPhotographyStackModule = () => {
  if (!photographyStackModulePromise) {
    // @ts-ignore The component is a JSX module without a local declaration.
    photographyStackModulePromise = import('./components/originkit/ui/Stack.jsx')
  }
  return photographyStackModulePromise
}
const loadPhotographyStack = async () => {
  if (!photographyStackMount) return
  if (photographyStackMount.childElementCount > 0) return
  const { default: Stack } = await loadPhotographyStackModule()
  const sizes = '(max-width: 768px) 85vw, 520px'
  createRoot(photographyStackMount).render(createElement(Stack, {
    randomRotation: true,
    sensitivity: 180,
    sendToBackOnClick: true,
    mobileClickOnly: true,
    cards: photoWallItems.map((item) => createElement('picture', { key: item.src },
      createElement('source', { type: 'image/avif', sizes, srcSet: imageSources(item.src).avif }),
      createElement('img', {
      key: item.src,
      src: mediaUrl(item.src), srcSet: imageSources(item.src).webp, sizes,
      style: { background: `center / cover url(${imageSources(item.src).placeholder})` },
      alt: item.alt,
      className: 'photo-wall-card-image',
      loading: item.src.includes('10-大连夜景') ? 'eager' : 'lazy',
      decoding: 'async',
      fetchPriority: item.src.includes('10-大连夜景') ? 'high' : 'low',
      draggable: false,
    }))),
  }))
  // The mount already reserves its final size with `aspect-ratio`. Refreshing
  // all ScrollTriggers immediately after React mounts the cards can move the
  // document while the user is entering this chapter, which is visible as a
  // downward jump. The existing trigger will refresh on resize/orientation
  // changes when its measurements genuinely need to change.
}
if (photographyStackMount) {
  const photographyObserver = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return
    photographyObserver.disconnect()
    void loadPhotographyStackModule().then(() => {
      window.setTimeout(() => { void loadPhotographyStack() }, 120)
    })
  }, { rootMargin: '200px 0px' })
  photographyObserver.observe(photographyStackMount)
}
const hobbyTrack = hobbiesSection.querySelector<HTMLElement>('.hobby-editorial-track')
const hobbyFooter = hobbiesSection.querySelector<HTMLElement>('.hobby-editorial-footer')
hobbiesSection.setAttribute('aria-label', t('摄影、旅游与悠悠球', 'Photography, travel and yo-yo'))
if (hobbyFooter) {
  hobbyFooter.insertAdjacentHTML('beforebegin', yoyoHobbyMarkup)
} else {
  hobbyTrack?.insertAdjacentHTML('beforeend', yoyoHobbyMarkup)
}
hobbyFooter?.remove()
mainContent.insertBefore(backgroundSection, skillsSection)
mainContent.insertBefore(practiceSection, skillsSection)
mainContent.insertBefore(competitionSection, practiceSection)
backgroundSection.insertAdjacentHTML('afterend', logoWallMarkup)

const socialsSection = document.createElement('section')
socialsSection.id = 'socials'
socialsSection.className = 'site-section white-section socials-section'
  socialsSection.innerHTML = `<div class="section-inner socials-inner"><div class="socials-heading"><span class="socials-symbol-rotator" data-socials-symbols aria-hidden="true">${socialIconItems.map((item, index) => `<img class="socials-symbol-icon${index === 0 ? ' is-active' : ''}" src="${item.src}" alt="" draggable="false" />`).join('')}</span><h2 aria-label="WHAT'S UP ON SOCIALS"><span>WHAT'S UP</span><em>ON SOCIALS</em></h2></div><div class="socials-gallery" data-socials-gallery aria-label="${t('社交动态视频', 'Social videos')}"><div class="socials-video-deck">${socialVideoItems.map((item, index) => `<button class="social-video-card${index === 2 ? ' is-selected' : ''}" type="button" data-social-video-index="${index}" aria-label="${t('选择', 'Select ')}${item.alt}" aria-pressed="${index === 2 ? 'true' : 'false'}"><span class="social-video-card-media"><video data-src="${item.src}" data-webm="${item.webm || ''}" poster="${item.poster}" autoplay muted loop playsinline preload="none" aria-hidden="true"></video></span><span class="social-video-card-index">0${index + 1}</span></button>`).join('')}</div></div><div class="socials-follow" aria-labelledby="socials-follow-title"><h3 id="socials-follow-title">${t('我的社交媒体', 'My social accounts')}</h3><p class="socials-follow-caption">Follow Chiron on social media</p><div class="socials-follow-actions" role="group" aria-label="${t('我的社交媒体', 'My social accounts')}">${socialFollowItems.map(({ label, href }) => `<a class="social-follow-button" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${label}">${socialFollowLabel(label, 'social-follow-label')}${socialFollowLabel(label, 'social-follow-label-hover', true)}</a>`).join('')}</div></div><div class="socials-footer"><span>CLICK / TO FOCUS</span><span>01—05 / LOOPING VIDEO ARCHIVE</span></div></div>`
socialsSection.querySelectorAll<HTMLImageElement>('.socials-symbol-icon').forEach((image, index) => {
  image.dataset.src = socialIconItems[index]?.deferredSrc || ''
  image.removeAttribute('src')
  image.loading = 'lazy'
  image.decoding = 'async'
})
socialsSection.querySelectorAll<HTMLVideoElement>('.social-video-card video').forEach((video, index) => {
  video.dataset.poster = socialVideoItems[index]?.deferredPoster || ''
  video.removeAttribute('poster')
})
mainContent.insertBefore(socialsSection, contactSection)
socialsSection.querySelector<HTMLElement>('.socials-footer')?.remove()

const setupDeferredMedia = () => {
  const videos = [...document.querySelectorAll<HTMLVideoElement>('video[data-src]')]
  const socialVideos = videos.filter(video => video.closest('.social-video-card'))
  const otherVideos = videos.filter(video => !socialVideos.includes(video))
  const gallery = socialsSection.querySelector('[data-socials-gallery]')
  const visible = new Set<HTMLVideoElement>()
  const manual = new Set<HTMLVideoElement>()
  let requestedHobby: HTMLVideoElement | undefined
  let selected = socialVideos.find(video => video.closest('.is-selected')) || socialVideos[0]
  let galleryVisible = false
  const setPoster = (video: HTMLVideoElement) => {
    if (video.dataset.poster && !video.poster) video.poster = mediaUrl(video.dataset.poster, true)
  }
  const loadVideo = (video: HTMLVideoElement) => {
    setPoster(video)
    if (!video.dataset.mediaLoaded && video.dataset.src) {
      video.preload = 'metadata'
      const source = document.createElement('source')
      source.src = mediaUrl(video.dataset.src)
      source.type = 'video/mp4'
      video.append(source)
      if (video.dataset.webm) {
        const fallback = document.createElement('source')
        fallback.src = mediaUrl(video.dataset.webm)
        fallback.type = 'video/webm'
        video.append(fallback)
      }
      video.dataset.mediaLoaded = 'true'
      video.load()
    }
    video.play().catch(() => undefined)
  }
  videos.forEach(video => {
    video.autoplay = false
    video.removeAttribute('autoplay')
    video.muted = true
    video.loop = true
    video.playsInline = true
  })
  const sync = () => {
    const active = !document.hidden
    const lite = prefersLightMedia()
    const hobbyVideo = requestedHobby && visible.has(requestedHobby) ? requestedHobby : otherVideos.find(video => visible.has(video) && (!lite || manual.has(video)))
    const target = active && galleryVisible && selected && (!lite || manual.has(selected)) ? selected : active ? hobbyVideo : undefined
    videos.forEach(video => {
      if (video === target && video.paused) loadVideo(video)
      else if (video !== target) video.pause()
    })
  }
  socialVideos.forEach(video => {
    video.closest('button')?.addEventListener('click', () => {
      selected = video
      manual.add(video)
      sync()
    })
  })
  otherVideos.forEach(video => {
    video.addEventListener('click', () => { requestedHobby = video; manual.add(video); sync() })
    video.tabIndex = 0
    video.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); requestedHobby = video; manual.add(video); sync() }
    })
  })
  if ('IntersectionObserver' in window) {
    const posterObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        if (entry.target === gallery) socialVideos.forEach(setPoster)
        else setPoster(entry.target as HTMLVideoElement)
        posterObserver.unobserve(entry.target)
      })
    }, { rootMargin: '600px 0px' })
    if (gallery) posterObserver.observe(gallery)
    otherVideos.forEach(video => posterObserver.observe(video))
    const playbackObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.target === gallery) galleryVisible = entry.isIntersecting
        else if (entry.isIntersecting) visible.add(entry.target as HTMLVideoElement)
        else visible.delete(entry.target as HTMLVideoElement)
      })
      sync()
    }, { threshold: 0.15 })
    if (gallery) playbackObserver.observe(gallery)
    otherVideos.forEach(video => playbackObserver.observe(video))
  } else {
    videos.forEach(setPoster)
    galleryVisible = true
  }
  window.addEventListener('pageshow', sync)
  document.addEventListener('visibilitychange', sync)
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', sync)
  window.addEventListener('pagehide', () => videos.forEach(video => video.pause()))
}
setupDeferredMedia()

const setupDeferredImages = () => {
  const images = [...document.querySelectorAll<HTMLImageElement>('img[data-src]:not([data-defer-until-flip])')]
  for (const image of images) {
    const { width, height } = imageSources(image.dataset.src!)
    if (width && height) {
      image.width = width
      image.height = height
    }
  }
  const loadImage = (image: HTMLImageElement) => {
    if (image.dataset.mediaLoaded === 'true') return
    const source = image.dataset.src
    if (!source) return
    image.dataset.mediaLoaded = 'true'
    applyResponsiveImage(image, source)
    image.removeAttribute('data-src')
  }
  if (!images.length) return
  if (!('IntersectionObserver' in window)) {
    images.forEach(loadImage)
    return
  }
  const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      const image = entry.target as HTMLImageElement
      loadImage(image)
      imageObserver.unobserve(image)
    })
  }, { rootMargin: '500px 400px' })
  images.forEach((image) => imageObserver.observe(image))
}
setupDeferredImages()

const setupDeferredSectionMedia = () => {
  runWhenNear(backgroundSection.querySelector('.education-brand-row'), () => backgroundSection.classList.add('is-education-media-ready'), '180px 0px')
  runWhenNear(contactSection, () => {
    contactSection.style.setProperty('--contact-photo', `url(${mediaUrl('/contact-background.webp')})`)
    contactSection.classList.add('is-contact-media-ready')
  }, '1000px 0px')
}
setupDeferredSectionMedia()
const contactEyebrow = contactSection.querySelector<HTMLElement>('.eyebrow')
if (contactEyebrow) contactEyebrow.textContent = 'CONTACT / 08'

const setupCompetitionTimeline = () => {
  const inner = competitionSection.querySelector<HTMLElement>('.section-inner')
  const heading = inner?.querySelector<HTMLElement>('.section-heading')
  const grid = inner?.querySelector<HTMLElement>('.competition-grid')
  const cards = grid ? [...grid.querySelectorAll<HTMLElement>('.competition-card')] : []
  if (!inner || !heading || !grid || !cards.length) return

  const timeline = document.createElement('div')
  timeline.className = 'competition-timeline'
  timeline.dataset.competitionTimeline = 'true'

  const body = document.createElement('div')
  body.className = 'competition-timeline-body'
  body.dataset.competitionTimelineBody = 'true'
  body.innerHTML = `<svg class="competition-rail" data-competition-rail aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><path class="competition-rail-main" data-competition-main pathLength="1" d="M 50 0 V 100"></path>${cards.map((_, index) => `<path class="competition-rail-branch competition-rail-branch-${index + 1}" data-competition-branch="${index + 1}" pathLength="1" d="M 50 0 C 50 0 50 0 50 0"></path>`).join('')}</svg><div class="competition-nodes" aria-hidden="true">${cards.map((_, index) => `<span class="competition-node competition-node-${index + 1}" data-competition-node="${index + 1}"><span class="competition-node-label">0${index + 1}</span><span class="competition-node-dot"></span></span>`).join('')}</div>`

  heading.classList.add('competition-timeline-intro')
  const competitionEyebrow = heading.querySelector<HTMLElement>('.eyebrow')
  if (competitionEyebrow) competitionEyebrow.textContent = 'CHIRON COMPETITIONS / 05'
  cards.forEach((card, index) => {
    const info = card.querySelector<HTMLElement>('.competition-info')
    if (info && !info.querySelector('.competition-more-button')) {
      info.insertAdjacentHTML('beforeend', `<button class="competition-more-button animated-button" type="button" aria-label="${t('了解更多：竞赛项目 0', 'View competition project 0')}${index + 1}"><span class="competition-more-text text">${t('了解更多', 'View details')}</span><svg class="competition-more-arrow arr-1" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11h13.2l-4.6-4.6L13 5l8 7-8 7-1.4-1.4 4.6-4.6H3Z" /></svg><svg class="competition-more-arrow arr-2" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11h13.2l-4.6-4.6L13 5l8 7-8 7-1.4-1.4 4.6-4.6H3Z" /></svg><span class="competition-more-circle circle" aria-hidden="true"></span></button>`)
    }
    card.dataset.timelineSide = index % 2 === 0 ? 'right' : 'left'
    card.dataset.timelineIndex = String(index + 1)
    card.classList.remove('reveal')
  })

  inner.insertBefore(timeline, heading)
  timeline.append(heading, body)
  body.appendChild(grid)
}

setupCompetitionTimeline()

const createInkSectionBlend = () => {
  const sections = [practiceSection, hobbiesSection]
  const from = { background: [252, 252, 251], text: [5, 5, 5], muted: [5, 5, 5], line: [5, 5, 5] }
  const to = { background: [48, 58, 45], text: [247, 247, 239], muted: [247, 247, 239], line: [247, 247, 239] }
  let frame = 0
  const clamp = (value: number) => Math.min(Math.max(value, 0), 1)
  const color = (start: number[], end: number[], progress: number, alpha = 1) => {
    const values = start.map((value, index) => Math.round(value + (end[index] - value) * progress))
    return `rgb(${values.join(' ')} / ${alpha})`
  }
  const update = () => {
    frame = 0
    const viewportHeight = Math.max(window.innerHeight, 1)
    sections.forEach((section) => {
      if (section === hobbiesSection && section.classList.contains('hobby-scroll-managed')) return
      const top = section.getBoundingClientRect().top
      const progress = clamp((viewportHeight * .92 - top) / (viewportHeight * .7))
      const surfaceAlpha = .72 + progress * .08
      section.style.setProperty('--ink-bg', color(from.background, to.background, progress, surfaceAlpha))
      section.style.setProperty('--ink-text', color(from.text, to.text, progress))
      section.style.setProperty('--ink-muted', color(from.muted, to.muted, progress, .58))
      section.style.setProperty('--ink-line', color(from.line, to.line, progress, .24))
      section.style.setProperty('--ink-progress', progress.toFixed(4))
    })
  }
  const requestUpdate = () => { if (!frame) frame = requestAnimationFrame(update) }
  window.addEventListener('scroll', requestUpdate, { passive: true })
  window.addEventListener('resize', requestUpdate)
  update()
}

createInkSectionBlend()

const createHobbyScrollExperience = () => {
  const section = hobbiesSection
  const stage = section.querySelector<HTMLElement>('.hobby-scroll-stage')
  const track = section.querySelector<HTMLElement>('.hobby-scroll-track')
  if (!stage || !track) return

  const dark = { background: [48, 58, 45], text: [247, 247, 239], muted: [247, 247, 239], line: [247, 247, 239] }
  const light = { background: [252, 252, 251], text: [5, 5, 5], muted: [5, 5, 5], line: [5, 5, 5] }
  const clamp = (value: number) => Math.min(Math.max(value, 0), 1)
  const color = (start: number[], end: number[], progress: number, alpha = 1) => {
    const values = start.map((value, index) => Math.round(value + (end[index] - value) * progress))
    return `rgb(${values.join(' ')} / ${alpha})`
  }
  const applyBlend = (value: number) => {
    const progress = clamp(value)
    if (Math.abs(progress - Number(section.dataset.hobbyBlendProgress || -1)) < 0.002) return
    section.dataset.hobbyBlendProgress = progress.toFixed(4)
    const surfaceAlpha = .84 + progress * (window.matchMedia('(max-width:900px)').matches ? .04 : .1)
    section.style.setProperty('--ink-bg', color(dark.background, light.background, progress, surfaceAlpha))
    section.style.setProperty('--ink-text', color(dark.text, light.text, progress))
    section.style.setProperty('--ink-muted', color(dark.muted, light.muted, progress, .58))
    section.style.setProperty('--ink-line', color(dark.line, light.line, progress, .24))
    section.style.setProperty('--ink-progress', progress.toFixed(4))
    document.documentElement.style.setProperty('--hobby-topography-opacity', (0.44 + progress * .50).toFixed(3))
    const brightness = (2.45 - progress * 1.25).toFixed(3)
    const contrast = (1.28 - progress * .2).toFixed(3)
    document.documentElement.style.setProperty('--hobby-topography-filter', `grayscale(1) brightness(${brightness}) contrast(${contrast})`)
  }
  const distance = () => Math.max(0, track.scrollWidth - stage.clientWidth)
  const media = gsap.matchMedia()

  applyBlend(0)
  media.add({ desktop: '(min-width:901px)', mobile: '(max-width:900px)', reduceMotion: '(prefers-reduced-motion: reduce)' }, (context) => {
    const { desktop, mobile, reduceMotion } = context.conditions as { desktop?: boolean; mobile?: boolean; reduceMotion?: boolean }
    if (desktop && !reduceMotion) {
      // Do not combine the browser's sticky positioning with ScrollTrigger's
      // pinning. Both systems try to take control at the chapter boundary and
      // can cause a one-frame vertical correction during the hand-off.
      section.classList.add('hobby-scroll-gsap')
      const horizontal = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.max(distance(), window.innerHeight * .75)}`,
          pin: stage,
          scrub: .55,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            section.classList.add('hobby-scroll-managed')
            applyBlend(self.progress)
          },
          onRefresh: (self) => applyBlend(self.progress),
          onLeave: () => { section.classList.add('hobby-scroll-managed'); applyBlend(1) },
          onLeaveBack: () => { section.classList.remove('hobby-scroll-managed'); applyBlend(0) },
        },
      })
      return () => {
        horizontal.kill()
        section.classList.remove('hobby-scroll-gsap', 'hobby-scroll-managed')
      }
    }

    if (!mobile) return
    const yoyoTitle = section.querySelector<HTMLElement>('.hobby-editorial-yoyo .hobby-editorial-title')
    const lastYoyoVideo = section.querySelector<HTMLElement>('.hobby-yoyo-media--video-two')
    section.classList.add('hobby-scroll-managed')
    const sectionResizeObserver = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(() => ScrollTrigger.refresh())
    sectionResizeObserver?.observe(section)
    const verticalBlend = gsap.to({}, {
      scrollTrigger: {
        trigger: yoyoTitle ?? section,
        start: yoyoTitle ? 'top bottom' : 'top top',
        endTrigger: lastYoyoVideo ?? section,
        end: lastYoyoVideo ? 'center 58%' : 'bottom top',
        scrub: .55,
        invalidateOnRefresh: true,
        onUpdate: (self) => applyBlend(self.progress),
        onRefresh: (self) => applyBlend(self.progress),
        onLeave: () => applyBlend(1),
        onLeaveBack: () => applyBlend(0),
      },
    })
    return () => {
      verticalBlend.kill()
      sectionResizeObserver?.disconnect()
      section.classList.remove('hobby-scroll-managed')
    }
  })
}

if (matchMedia('(min-width:901px)').matches) createHobbyScrollExperience()
else runWhenNear(hobbiesSection, createHobbyScrollExperience)

const createEducationCountups = () => {
  const targets = [
    { target: document.querySelector<HTMLElement>('#background .education-rank-main > strong'), value: 82, decimals: 0 },
    { target: document.querySelector<HTMLElement>('#background .education-rank-side > div:first-child strong'), value: 83.3, decimals: 1 },
    { target: document.querySelector<HTMLElement>('#background .education-language-scores span:nth-child(1) strong'), value: 554, decimals: 0 },
    { target: document.querySelector<HTMLElement>('#background .education-language-scores span:nth-child(2) strong'), value: 477, decimals: 0 },
  ]
  const values = targets.flatMap(({ target, value, decimals }) => {
    if (!target) return []
    const valueElement = document.createElement('span')
    valueElement.className = 'education-countup'
    valueElement.textContent = '0'
    const firstChild = target.firstChild
    if (firstChild?.nodeType === Node.TEXT_NODE) firstChild.replaceWith(valueElement)
    else target.prepend(valueElement)
    return [{ element: valueElement, value, decimals }]
  })
  if (!values.length) return

  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return
    observer.disconnect()
    const reduceMotion = prefersLightMedia()
    values.forEach(({ element, value, decimals }) => {
      if (reduceMotion) {
        element.textContent = value.toFixed(decimals)
        return
      }
      const state = { current: 0 }
      gsap.to(state, {
        current: value,
        duration: 1.35,
        ease: 'power2.out',
        overwrite: 'auto',
        onUpdate: () => { element.textContent = state.current.toFixed(decimals) },
      })
    })
  }, { threshold: 0.2, rootMargin: '0px 0px -12% 0px' })
  observer.observe(backgroundSection)
}

runWhenNear(backgroundSection, createEducationCountups, '200px 0px')

const createLogoWallMotion = () => {
  const track = document.querySelector<HTMLElement>('[data-logo-track]')
  const group = track?.querySelector<HTMLElement>('.logo-wall-group')
  if (!track || !group) return

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  let reducedMotion = motionQuery.matches
  let groupDistance = 0
  let offset = 0
  let speed = 22
  let targetSpeed = 22
  let lastScrollY = window.scrollY
  let scrollTimer: number | undefined

  const measure = () => {
    groupDistance = group.getBoundingClientRect().width
    if (groupDistance > 0) offset %= groupDistance
  }
  const render = (_time: number, deltaTime: number) => {
    if (reducedMotion || groupDistance <= 0) return
    const seconds = Math.min(deltaTime / 1000, .05)
    speed += (targetSpeed - speed) * Math.min(seconds * 7, 1)
    offset = (offset + speed * seconds) % groupDistance
    track.style.transform = `translate3d(${-offset}px, 0, 0)`
  }
  const onScroll = () => {
    const nextScrollY = window.scrollY
    const delta = nextScrollY - lastScrollY
    lastScrollY = nextScrollY
    if (delta > 0) targetSpeed = 210
    else if (delta < 0) targetSpeed = -210
    else targetSpeed = 22
    window.clearTimeout(scrollTimer)
    scrollTimer = window.setTimeout(() => { targetSpeed = 22 }, 300)
  }
  const onMotionChange = (event: MediaQueryListEvent) => {
    reducedMotion = event.matches
    if (reducedMotion) {
      gsap.ticker.remove(render)
      track.style.transform = 'translate3d(0, 0, 0)'
    } else {
      measure()
      gsap.ticker.add(render)
    }
  }

  const resizeObserver = new ResizeObserver(measure)
  resizeObserver.observe(group)
  window.addEventListener('resize', measure)
  window.addEventListener('scroll', onScroll, { passive: true })
  motionQuery.addEventListener('change', onMotionChange)
  measure()
  if (!reducedMotion) gsap.ticker.add(render)
}

runWhenNear(document.querySelector('[data-logo-wall]'), createLogoWallMotion)

runWhenNear(socialsSection, () => void import('./sections/socials').then(m => m.initializeSocials()))

const createSocialsContactTransition = () => {
  const transition = contactSection.querySelector<HTMLElement>('.contact-transition')
  if (!transition) return

  const reduceMotion = prefersLightMedia()
  gsap.set(transition, { '--contact-flow': reduceMotion ? 1 : 0 })
  if (reduceMotion) return

  gsap.to(transition, {
    '--contact-flow': 1,
    ease: 'none',
    scrollTrigger: {
      trigger: contactSection,
      start: 'top bottom',
      end: () => `top ${Math.max(96, window.innerHeight * .14)}px`,
      scrub: .72,
      invalidateOnRefresh: true,
    },
  })
}

runWhenNear(contactSection, createSocialsContactTransition, '200px 0px')

const createCompetitionPracticeTransition = () => {
  if (prefersLightMedia()) return
  gsap.set([competitionSection, practiceSection], { clearProps: 'transform,opacity' })
  const transition = gsap.timeline({
      scrollTrigger: {
        trigger: practiceSection,
        start: 'top bottom',
        end: 'top 12%',
        scrub: .55,
        invalidateOnRefresh: true,
      },
    })
  // Let the document's natural scroll provide the slide-in. Only fade the
  // incoming chapter so no transform can create a gap between adjacent pages.
  transition.fromTo(practiceSection, { opacity: .72 }, { opacity: 1, ease: 'none' }, 0)

}

runWhenNear(practiceSection, createCompetitionPracticeTransition, '200px 0px')

runWhenNear(practiceSection, () => void import('./sections/practice').then(m => m.createPracticeWallHover()))

runWhenNear(competitionSection, () => void import('./sections/competition').then(m => m.createCompetitionPreview(smoothScroll)))

// The competition chapter is intentionally static: its cards and branch lines
// are laid out once, without scroll-linked parallax or reveal motion.

const createCompetitionTimelineGeometry = () => {
  const body = document.querySelector<HTMLElement>('[data-competition-timeline-body]')
  const rail = body?.querySelector<SVGSVGElement>('[data-competition-rail]')
  const mainLine = body?.querySelector<SVGPathElement>('[data-competition-main]')
  const branches = body ? [...body.querySelectorAll<SVGPathElement>('[data-competition-branch]')] : []
  const nodes = body ? [...body.querySelectorAll<HTMLElement>('[data-competition-node]')] : []
  const cards = body ? [...body.querySelectorAll<HTMLElement>('.competition-card')] : []
  if (!body || !rail || !mainLine || !branches.length || !nodes.length || !cards.length) return
  const setGeometry = () => {
    const bodyRect = body.getBoundingClientRect()
    const height = Math.max(bodyRect.height, 1)
    rail.setAttribute('viewBox', `0 0 100 ${height}`)
    mainLine.setAttribute('d', `M 50 0 V ${height}`)

    const metrics = cards.map((card, index) => {
      const cardRect = card.getBoundingClientRect()
      const side = card.dataset.timelineSide === 'left' ? 'left' : 'right'
      const cardY = cardRect.top - bodyRect.top + cardRect.height * .5
      const y = Math.min(height - 4, Math.max(4, cardY))
      const rawX = side === 'right'
        ? cardRect.left - bodyRect.left - 10
        : cardRect.right - bodyRect.left + 10
      const x = Math.min(96, Math.max(4, rawX / Math.max(bodyRect.width, 1) * 100))
      return { card, index, side, y, x }
    })

    metrics.forEach(({ index, side, y, x }) => {
      const railX = 50
      const branch = branches[index]
      branch.setAttribute('d', `M ${railX.toFixed(2)} ${y.toFixed(2)} L ${x.toFixed(2)} ${y.toFixed(2)}`)
      nodes[index].style.left = `${railX.toFixed(2)}%`
      nodes[index].style.top = `${y}px`
      nodes[index].classList.toggle('is-right', side === 'right')
      nodes[index].classList.toggle('is-left', side === 'left')
    })
  }

  setGeometry()
  const resizeObserver = new ResizeObserver(setGeometry)
  resizeObserver.observe(body)
}

runWhenNear(competitionSection, createCompetitionTimelineGeometry)

const createTiltedSkillCards = async () => {
  // @ts-ignore The component is a JSX module without a local declaration.
  const { default: TiltedCard } = await import('./components/originkit/ui/TiltedCard.jsx')
  const mounts = [...document.querySelectorAll<HTMLElement>('.skill-card-tilt')]
  mounts.forEach((mount, index) => {
    const card = skillCards[index]
    if (!card) return
    const overlayContent = createElement('div', { className: 'tilted-skill-overlay' },
      createElement('div', { className: 'tilted-skill-top' },
        createElement('span', { className: 'tilted-skill-index' }, card.number),
        createElement('span', { className: 'tilted-skill-label' }, 'CAPABILITY'),
      ),
      createElement('div', { className: 'tilted-skill-copy' },
        createElement('strong', { className: 'tilted-skill-title' }, card.title),
        createElement('p', { className: 'tilted-skill-body' }, card.body),
      ),
      createElement('div', { className: 'tilted-skill-tags' },
        ...card.tags.map((tag) => createElement('span', { key: tag }, tag)),
      ),
    )
    createRoot(mount).render(createElement(TiltedCard, {
      imageSrc: card.image,
      altText: `${card.title}${t('能力卡片', 'Skill card')}`,
      captionText: card.title,
      containerHeight: 'clamp(270px, 28vw, 350px)',
      containerWidth: '100%',
      imageHeight: '100%',
      imageWidth: '100%',
      rotateAmplitude: 9,
      scaleOnHover: 1.045,
      showMobileWarning: false,
      showTooltip: true,
      displayOverlayContent: true,
      overlayContent,
    }))
  })
}

if ('IntersectionObserver' in window) {
  const skillObserver = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return
    skillObserver.disconnect()
    void createTiltedSkillCards()
  }, { rootMargin: '600px 0px' })
  skillObserver.observe(skillsSection)
} else {
  void createTiltedSkillCards()
}

const createContactBadge = () => {
  const toggle = document.querySelector<HTMLButtonElement>('#contact-badge-toggle')
  const popover = document.querySelector<HTMLElement>('#contact-badge-popover')
  const mount = document.querySelector<HTMLElement>('#contact-badge-canvas')
  if (!toggle || !popover || !mount) return
  let root: ReturnType<typeof createRoot> | null = null
  let isOpen = false
  let closeTimer: number | undefined
  let lanyardModulePromise: Promise<any> | null = null

  const loadLanyard = () => {
    if (!lanyardModulePromise) {
      // @ts-ignore The component is a JSX module without a local declaration.
      lanyardModulePromise = import('./components/lanyard/Lanyard.jsx')
    }
    return lanyardModulePromise
  }

  const setOpen = (next: boolean) => {
    isOpen = next
    toggle.classList.toggle('is-open', next)
    toggle.setAttribute('aria-expanded', String(next))
    popover.classList.toggle('is-open', next)
    popover.setAttribute('aria-hidden', String(!next))
    document.documentElement.classList.toggle('is-contact-badge-open', next)
  }

  toggle.addEventListener('click', () => {
    if (closeTimer !== undefined) window.clearTimeout(closeTimer)
    if (isOpen) {
      setOpen(false)
      closeTimer = window.setTimeout(() => {
        root?.unmount()
        root = null
        mount.replaceChildren()
      }, 460)
      return
    }
    setOpen(true)
    if (prefersLightMedia()) {
      mount.innerHTML = '<a href="#contact"><img class="contact-badge-static" src="/lanyard-card.webp" alt="' + t('查看联系方式', 'Contact details') + '"></a>'
      return
    }
    if (!root) root = createRoot(mount)
    void loadLanyard().then(({ default: Lanyard }) => {
      if (!isOpen) return
      root?.render(createElement(Lanyard, {
        position: [0, 0, 25],
        gravity: [0, -28, 0],
        frontImage: '/lanyard-card.webp',
        imageFit: 'contain',
        lanyardWidth: 1.05,
      }))
    }).catch(() => {
      if (isOpen) mount.textContent = 'ybk0109@qq.com'
    })
  })
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && isOpen) toggle.click() })
  document.addEventListener('click', event => {
    if (isOpen && event.target instanceof Node && !toggle.contains(event.target) && !popover.contains(event.target)) toggle.click()
  })
}

createContactBadge()

runWhenNear(contactSection, () => void import('./sections/contact').then(m => m.createContactStepper()))

const setupResumeDownloads = () => {
  const button = document.querySelector<HTMLAnchorElement>('.resume-download-button')
  if (!button) return
  button.removeAttribute('href')
  button.removeAttribute('download')
  button.setAttribute('role', 'button')
  button.setAttribute('tabindex', '0')
  button.setAttribute('aria-haspopup', 'menu')
  button.setAttribute('aria-expanded', 'false')
  button.setAttribute('aria-controls', 'resume-download-menu')
  document.body.insertAdjacentHTML('beforeend', `<div class="resume-download-menu" id="resume-download-menu" role="menu" aria-hidden="true"><a href="/resumes/yang-bokai-resume-zh.pdf" download="${t('杨博开中文简历.pdf', 'Bokai-Yang-CV-Chinese.pdf')}" role="menuitem"><span>${t('中文简历', 'Chinese CV')}</span><small>${t('PDF · 中文', 'PDF · Chinese')}</small></a><a href="/resumes/yang-bokai-resume-en.pdf" download="Yang-Bokai-CV-English.pdf" role="menuitem"><span>English CV</span><small>PDF · EN</small></a></div>`)
  const menu = document.querySelector<HTMLElement>('#resume-download-menu')!
  const links = [...menu.querySelectorAll<HTMLAnchorElement>('a')]
  const positionMenu = () => {
    const rect = button.getBoundingClientRect()
    menu.style.setProperty('--resume-menu-x', `${rect.left + rect.width * .5}px`)
    menu.style.setProperty('--resume-menu-y', `${rect.top - 10}px`)
  }
  const setOpen = (open: boolean) => {
    if (open) positionMenu()
    menu.classList.toggle('is-open', open)
    menu.setAttribute('aria-hidden', String(!open))
    button.setAttribute('aria-expanded', String(open))
    if (open) {
      void menu.offsetWidth
      links[0]?.focus({ preventScroll: true })
    }
  }
  const toggle = (event: Event) => {
    event.preventDefault()
    event.stopPropagation()
    setOpen(!menu.classList.contains('is-open'))
  }
  button.addEventListener('click', toggle)
  button.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    toggle(event)
  })
  links.forEach((link) => link.addEventListener('click', () => setOpen(false)))
  document.addEventListener('click', (event) => {
    if ((event.target as HTMLElement).closest('.resume-download-button, .resume-download-menu')) return
    setOpen(false)
  })
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.classList.contains('is-open')) return
    setOpen(false)
    button.focus()
  })
  window.addEventListener('resize', () => { if (menu.classList.contains('is-open')) positionMenu() })
}

setupResumeDownloads()

const updateEducationResults = () => {
  const ranking = document.querySelector<HTMLElement>('#background .education-ranking')
  if (!ranking) return
  const rankTotal = ranking.querySelector<HTMLElement>('.education-rank-main small')
  const rankPercent = ranking.querySelector<HTMLElement>('.education-rank-main em')
  const average = ranking.querySelector<HTMLElement>('.education-rank-side > div:first-child strong')
  const roles = [...document.querySelectorAll<HTMLElement>('#background .education-role')]
  const firstRoleTitle = roles[0]?.querySelector<HTMLElement>('h3')
  const secondRoleTime = roles[1]?.querySelector<HTMLElement>('time')
  const secondRoleTitle = roles[1]?.querySelector<HTMLElement>('h3')
  if (rankTotal) rankTotal.textContent = '/ 206'
  if (rankPercent) rankPercent.textContent = '（39%）'
  if (average?.firstChild?.nodeType === Node.TEXT_NODE) average.firstChild.textContent = '83.3'
  if (firstRoleTitle) firstRoleTitle.textContent = t('机日2301班 宣传委员', 'Publicity representative, class 2301')
  if (secondRoleTime) secondRoleTime.textContent = '2023.09 — 2024.09'
  if (secondRoleTitle) secondRoleTitle.textContent = t('大连理工大学融媒体中心', 'Dalian University of Technology Media Center')
  ranking.removeAttribute('role')
  ranking.removeAttribute('aria-label')
}

updateEducationResults()

const heroFrame = document.querySelector<HTMLElement>('.hero-frame')!
const flipCard = document.querySelector<HTMLElement>('#flip-card')!
const frontFace = document.querySelector<HTMLElement>('#front-face')!
const invertedLayer = document.querySelector<HTMLElement>('#inverted-layer')!
const aboutFace = document.querySelector<HTMLElement>('#about-face')!
let aboutInitialized = false
let isFlipped = false
const toggleCard = () => {
  if (aboutProfileImage && !aboutProfileImage.hasAttribute('src')) applyResponsiveImage(aboutProfileImage, '/about-profile-2026.webp', '120px')
  isFlipped = !isFlipped
  flipCard.classList.toggle('is-flipped', isFlipped)
  document.documentElement.classList.toggle('is-card-flipped', isFlipped)
  heroFrame.setAttribute('aria-pressed', String(isFlipped))
  if (isFlipped) {
    if (!aboutInitialized) { createAboutScrollExpand(); aboutInitialized = true }
    void createAboutTextReveals()
    const aboutMedia = document.querySelector<HTMLImageElement>('#about-expand-media')
    if (aboutMedia?.dataset.src) {
      applyResponsiveImage(aboutMedia, aboutMedia.dataset.src, '100vw')
      aboutMedia.removeAttribute('data-src')
    }
    aboutFace.scrollTop = 0
    aboutFace.dispatchEvent(new Event('scroll'))
  }
}
heroFrame.addEventListener('click', (event) => { if (!(event.target as HTMLElement).closest('a, button')) toggleCard() })
heroFrame.addEventListener('keydown', (event) => { if (event.target === heroFrame && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); toggleCard() } })
document.querySelector<HTMLButtonElement>('#about-return-button')?.addEventListener('click', toggleCard)
document.querySelector<HTMLButtonElement>('.about-reference-contact')?.addEventListener('click', () => { window.location.href = 'mailto:ybk0109@qq.com' })

const createAboutScrollExpand = () => {
  const root = aboutFace
  const track = document.querySelector<HTMLElement>('#about-expand-track')!
  const stage = document.querySelector<HTMLElement>('#about-expand-stage')!
  const frame = document.querySelector<HTMLElement>('#about-expand-frame')!
  const media = document.querySelector<HTMLElement>('#about-expand-media')!
  const scrim = document.querySelector<HTMLElement>('#about-expand-scrim')!
  const overlay = document.querySelector<HTMLElement>('#about-expand-overlay')!
  const title = document.querySelector<HTMLElement>('#about-expand-title')!
  const hint = document.querySelector<HTMLElement>('#about-expand-hint')!
  const reducedMotion = prefersLightMedia()
  let stageHeight = 0
  let current = 0
  let target = 0
  let frameId = 0
  let running = false
  const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)
  const smoothstep = (edge0: number, edge1: number, value: number) => { const t = clamp((value - edge0) / (edge1 - edge0 || 1e-6), 0, 1); return t * t * (3 - 2 * t) }
  const applyProgress = (progress: number) => { const ease = smoothstep(0, 1, progress); const width = 42 + (100 - 42) * ease; const height = 58 + (100 - 58) * ease; const insetX = Math.max(0, (100 - width) / 2); const insetY = Math.max(0, (100 - height) / 2); const radius = 24 * (1 - ease); frame.style.clipPath = `inset(${insetY}% ${insetX}% ${insetY}% ${insetX}% round ${radius}px)`; media.style.transform = `scale(${1.35 - .35 * ease})`; scrim.style.opacity = `${.68 * ease}`; const titleOut = smoothstep(.4, .88, progress); title.style.opacity = `${1 - titleOut}`; title.style.transform = `translate3d(0, ${-28 * titleOut}px, 0) scale(${1 + .06 * titleOut})`; const hintGone = smoothstep(0, .12, progress); hint.style.opacity = `${1 - hintGone}`; hint.style.transform = `translate3d(0, ${8 * hintGone}px, 0)`; const overlayIn = smoothstep(.56, .92, progress); overlay.style.opacity = String(overlayIn); overlay.style.transform = `translate3d(0, ${18 * (1 - overlayIn)}px, 0)` }
  const readProgress = () => clamp(root.scrollTop / Math.max(stageHeight * 1.2, 1), 0, 1)
  const tick = () => { const easing = reducedMotion ? 1 : 1 - Math.exp(-1 / (60 * .1)); current += (target - current) * easing; if (Math.abs(target - current) < .0004) { current = target; running = false } applyProgress(current); frameId = running ? requestAnimationFrame(tick) : 0 }
  const kick = () => { if (running) return; running = true; if (!frameId) frameId = requestAnimationFrame(tick) }
  const onScroll = () => { target = readProgress(); if (reducedMotion) { current = target; applyProgress(current); return } kick() }
  const measure = () => { stageHeight = root.clientHeight; if (stageHeight <= 0) return; stage.style.height = `${stageHeight}px`; track.style.height = `${stageHeight * 2.55}px`; stage.style.setProperty('--about-title-size', `${clamp(root.clientWidth * .075, 34, 84)}px`); target = readProgress(); current = target; applyProgress(current) }
  const resizeObserver = new ResizeObserver(measure)
  resizeObserver.observe(root)
  root.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', measure); measure()
}


type Point = { x: number; y: number }
type TitleMotion = { x: number; y: number; rotateX: number; rotateY: number; rotateZ: number }
const zeroMotion: TitleMotion = { x: 0, y: 0, rotateX: 0, rotateY: 0, rotateZ: 0 }
const targetPoint: Point = { x: -300, y: -300 }
const currentPoint: Point = { x: -300, y: -300 }
const targetMotion: TitleMotion = { ...zeroMotion }
const currentMotion: TitleMotion = { ...zeroMotion }
const resumeButton = document.querySelector<HTMLElement>('.resume-download-button')
const menuPill = document.querySelector<HTMLElement>('.sm-toggle')
let targetRadius = 0
let currentRadius = 0
let pointerInside = false
let animationFrame: number | null = null
let canFollowPointer = false
let reducedMotion = false
const radiusFor = (width: number, height: number) => Math.min(Math.min(135, Math.max(width * 0.09, 96)), width <= 768 ? width * 0.28 : Math.min(width / 2 - 10, height / 2 - 10))
let pointerBounds: DOMRect | null = null
const isLensOverElement = (element: HTMLElement, point: Point, radius: number) => {
  if (!pointerBounds) return false
  const elementBounds = element.getBoundingClientRect()
  const left = elementBounds.left - pointerBounds.left
  const top = elementBounds.top - pointerBounds.top
  const right = elementBounds.right - pointerBounds.left
  const bottom = elementBounds.bottom - pointerBounds.top
  const nearestX = Math.max(left, Math.min(point.x, right))
  const nearestY = Math.max(top, Math.min(point.y, bottom))
  return Math.hypot(point.x - nearestX, point.y - nearestY) <= radius
}
const syncLensContrast = (point: Point, radius: number) => {
  resumeButton?.classList.toggle('is-lens-active', resumeButton ? isLensOverElement(resumeButton, point, radius) : false)
  menuPill?.classList.toggle('is-lens-active', menuPill ? isLensOverElement(menuPill, point, radius) : false)
}
const drawMotion = () => {
  if (!canFollowPointer || reducedMotion) { frontFace.style.setProperty('--title-x', '0px'); frontFace.style.setProperty('--title-y', '0px'); invertedLayer.style.opacity = '0'; invertedLayer.style.setProperty('--lens-radius', '0px'); resumeButton?.classList.remove('is-lens-active'); menuPill?.classList.remove('is-lens-active'); animationFrame = null; return }
  currentPoint.x += (targetPoint.x - currentPoint.x) * 0.1; currentPoint.y += (targetPoint.y - currentPoint.y) * 0.1; currentRadius += ((pointerInside ? targetRadius : 0) - currentRadius) * 0.16
  currentMotion.x += (targetMotion.x - currentMotion.x) * 0.12; currentMotion.y += (targetMotion.y - currentMotion.y) * 0.12; currentMotion.rotateX += (targetMotion.rotateX - currentMotion.rotateX) * 0.12; currentMotion.rotateY += (targetMotion.rotateY - currentMotion.rotateY) * 0.12; currentMotion.rotateZ += (targetMotion.rotateZ - currentMotion.rotateZ) * 0.12
  frontFace.style.setProperty('--title-x', `${currentMotion.x}px`); frontFace.style.setProperty('--title-y', `${currentMotion.y}px`); frontFace.style.setProperty('--title-rotate-x', `${currentMotion.rotateX}deg`); frontFace.style.setProperty('--title-rotate-y', `${currentMotion.rotateY}deg`); frontFace.style.setProperty('--title-rotate-z', `${currentMotion.rotateZ}deg`); frontFace.style.setProperty('--title-middle-x', `${currentMotion.x * 0.08}px`); frontFace.style.setProperty('--title-middle-y', `${currentMotion.y * 0.08}px`); frontFace.style.setProperty('--title-signature-x', `${currentMotion.x * -0.18}px`); frontFace.style.setProperty('--title-signature-y', `${currentMotion.y * -0.18}px`)
  invertedLayer.style.setProperty('--lens-x', `${currentPoint.x}px`); invertedLayer.style.setProperty('--lens-y', `${currentPoint.y}px`); invertedLayer.style.setProperty('--lens-radius', `${Math.max(currentRadius, 0)}px`)
  syncLensContrast(currentPoint, currentRadius)
  animationFrame = Math.abs(targetPoint.x - currentPoint.x) > 0.2 || Math.abs(targetPoint.y - currentPoint.y) > 0.2 || Math.abs((pointerInside ? targetRadius : 0) - currentRadius) > 0.2 || Math.abs(targetMotion.x - currentMotion.x) > 0.02 ? requestAnimationFrame(drawMotion) : null
}
const updateMotionPreferences = () => {
  reducedMotion = prefersLightMedia()
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  canFollowPointer = hasFinePointer && !reducedMotion
  if (!canFollowPointer) {
    pointerInside = false
    targetMotion.x = 0
    targetMotion.y = 0
    invertedLayer.style.opacity = '0'
    if (animationFrame !== null) cancelAnimationFrame(animationFrame)
    animationFrame = requestAnimationFrame(drawMotion)
  }
}
const applyLensPosition = (clientX: number, clientY: number, animateTitle: boolean) => {
  if (!canFollowPointer || reducedMotion) return
  const bounds = heroFrame.getBoundingClientRect()
  pointerBounds = bounds
  const point = { x: clientX - bounds.left, y: clientY - bounds.top }
  targetRadius = radiusFor(bounds.width, bounds.height)
  const inset = targetRadius + 10
  targetPoint.x = Math.max(inset, Math.min(point.x, bounds.width - inset))
  targetPoint.y = Math.max(inset, Math.min(point.y, bounds.height - inset))
  if (animateTitle) {
    const normalizedX = Math.max(-1, Math.min(1, (point.x / bounds.width - 0.5) * 2))
    const normalizedY = Math.max(-1, Math.min(1, (point.y / bounds.height - 0.5) * 2))
    targetMotion.x = normalizedX * 10
    targetMotion.y = normalizedY * 8
    targetMotion.rotateX = normalizedY * 8
    targetMotion.rotateY = normalizedX * -11
    targetMotion.rotateZ = normalizedX * -4.2
  } else {
    targetMotion.x = 0
    targetMotion.y = 0
    targetMotion.rotateX = 0
    targetMotion.rotateY = 0
    targetMotion.rotateZ = 0
  }
  pointerInside = true
  invertedLayer.style.opacity = '1'
  if (animationFrame === null) animationFrame = requestAnimationFrame(drawMotion)
}
const endTouchLens = (event: PointerEvent) => {
  if (event.pointerType !== 'touch') return
  pointerInside = false
  pointerBounds = null
  targetMotion.x = 0
  targetMotion.y = 0
  targetMotion.rotateX = 0
  targetMotion.rotateY = 0
  targetMotion.rotateZ = 0
  resumeButton?.classList.remove('is-lens-active')
  menuPill?.classList.remove('is-lens-active')
  invertedLayer.style.opacity = '0'
  if (animationFrame === null) animationFrame = requestAnimationFrame(drawMotion)
}
heroFrame.addEventListener('pointermove', (event) => { if (event.pointerType !== 'touch') applyLensPosition(event.clientX, event.clientY, true) })
heroFrame.addEventListener('pointerup', endTouchLens)
heroFrame.addEventListener('pointercancel', endTouchLens)
heroFrame.addEventListener('pointerleave', () => { pointerInside = false; pointerBounds = null; targetMotion.x = 0; targetMotion.y = 0; targetMotion.rotateX = 0; targetMotion.rotateY = 0; targetMotion.rotateZ = 0; resumeButton?.classList.remove('is-lens-active'); menuPill?.classList.remove('is-lens-active'); invertedLayer.style.opacity = '0'; if (animationFrame === null) animationFrame = requestAnimationFrame(drawMotion) })
updateMotionPreferences(); window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', updateMotionPreferences); window.matchMedia('(hover: hover) and (pointer: fine)').addEventListener('change', updateMotionPreferences)

const revealObserver = new IntersectionObserver((entries) => { entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target) } }) }, { threshold: 0.14 })
document.querySelectorAll<HTMLElement>('.reveal').forEach((element) => revealObserver.observe(element))
const navLinks = [...document.querySelectorAll<HTMLAnchorElement>('.nav-link')]
const sectionObserver = new IntersectionObserver((entries) => { entries.forEach((entry) => { if (entry.isIntersecting) { const sectionId = (entry.target as HTMLElement).id; navLinks.forEach((link) => link.classList.toggle('is-active', link.dataset.section === sectionId)); document.documentElement.classList.toggle('is-on-dark-section', sectionId === 'practice' || sectionId === 'hobbies' || sectionId === 'contact'); document.documentElement.classList.toggle('is-after-home', sectionId !== 'home') } }) }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 })
document.querySelectorAll<HTMLElement>('main section[id]').forEach((section) => sectionObserver.observe(section))

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => runWhenIdle(() => {
    void navigator.serviceWorker.register('/sw.js').catch(() => undefined)
  }))
}
