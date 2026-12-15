import { gsap } from 'gsap'

const createSocialsGallery = () => {
  const gallery = document.querySelector<HTMLElement>('[data-socials-gallery]')
  const deck = gallery?.querySelector<HTMLElement>('.socials-video-deck')
  const cards = deck ? [...deck.querySelectorAll<HTMLButtonElement>('.social-video-card')] : []
  const videos = cards.map((card) => card.querySelector<HTMLVideoElement>('video')).filter((video): video is HTMLVideoElement => Boolean(video))
  if (!gallery || !deck || cards.length !== 5) return

  type Pose = {
    current: { x: number; y: number; rotation: number; scale: number }
    target: { x: number; y: number; rotation: number; scale: number }
    velocity: { x: number; y: number; rotation: number; scale: number }
    z: number
  }

  const poses: Pose[] = cards.map(() => ({
    current: { x: 0, y: 0, rotation: 0, scale: 1 },
    target: { x: 0, y: 0, rotation: 0, scale: 1 },
    velocity: { x: 0, y: 0, rotation: 0, scale: 0 },
    z: 1,
  }))
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  let reducedMotion = motionQuery.matches
  let selectedIndex = 2
  let measured = false
  let frame: number | null = null
  let lastTime = 0

  const applyPose = (card: HTMLButtonElement, pose: Pose) => {
    card.style.transform = `translate3d(calc(-50% + ${pose.current.x}px), ${pose.current.y}px, 0) rotate(${pose.current.rotation}deg) scale(${pose.current.scale})`
    card.style.zIndex = String(pose.z)
  }

  const measure = () => {
    const width = Math.max(deck.clientWidth, 320)
    const height = Math.max(gallery.clientHeight, 360)
    const xSlots = [-.26, -.13, 0, .13, .26].map((value) => value * width)
    const ySlots = [.12, .06, 0, .06, .12].map((value) => value * height)
    const rotations = [-12, -7, 0, 7, 12]
    const scales = [.76, .9, 1, .9, .76]

    poses.forEach((pose, index) => {
      const distance = Math.abs(index - selectedIndex)
      const side = Math.sign(index - selectedIndex)
      const push = index === selectedIndex ? 0 : side * Math.max(6, 18 - (distance - 1) * 4)
      pose.target.x = xSlots[index] + push
      pose.target.y = ySlots[index] + (index === selectedIndex ? -Math.min(26, height * .055) - 15 : -65)
      pose.target.rotation = rotations[index] + (index === selectedIndex ? 0 : side * Math.min(1.5, distance * .45))
      pose.target.scale = index === selectedIndex ? 1.06 : scales[index]
      pose.z = index === selectedIndex ? 30 : 20 - distance
      if (!measured) {
        pose.current = { ...pose.target }
        pose.velocity = { x: 0, y: 0, rotation: 0, scale: 0 }
      }
      applyPose(cards[index], pose)
    })
    measured = true
  }

  const tick = (time: number) => {
    const seconds = Math.min(Math.max((time - (lastTime || time)) / 1000, 1 / 120), .05)
    lastTime = time
    let moving = false
    const stiffness = 185
    const damping = 24
    poses.forEach((pose, index) => {
      ;(['x', 'y', 'rotation', 'scale'] as const).forEach((property) => {
        const acceleration = (pose.target[property] - pose.current[property]) * stiffness - pose.velocity[property] * damping
        pose.velocity[property] += acceleration * seconds
        pose.current[property] += pose.velocity[property] * seconds
        if (Math.abs(pose.target[property] - pose.current[property]) > .06 || Math.abs(pose.velocity[property]) > .06) moving = true
      })
      applyPose(cards[index], pose)
    })
    if (moving && !reducedMotion) frame = window.requestAnimationFrame(tick)
    else { frame = null; lastTime = 0 }
  }

  const wake = () => {
    if (reducedMotion) {
      poses.forEach((pose, index) => {
        pose.current = { ...pose.target }
        pose.velocity = { x: 0, y: 0, rotation: 0, scale: 0 }
        applyPose(cards[index], pose)
      })
      return
    }
    if (frame === null) {
      lastTime = 0
      frame = window.requestAnimationFrame(tick)
    }
  }

  const selectCard = (index: number) => {
    selectedIndex = index
    cards.forEach((card, cardIndex) => {
      const selected = cardIndex === selectedIndex
      card.classList.toggle('is-selected', selected)
      card.setAttribute('aria-pressed', String(selected))
    })
    measure()
    wake()
  }
  const handleResize = () => { measure(); wake() }
  const handleMotionChange = (event: MediaQueryListEvent) => {
    reducedMotion = event.matches
    if (reducedMotion && frame !== null) {
      window.cancelAnimationFrame(frame)
      frame = null
    }
    wake()
  }

  cards.forEach((card, index) => card.addEventListener('click', () => selectCard(index)))
  videos.forEach((video) => {
    video.muted = true
    video.loop = true
    video.playsInline = true
  })
  measure()
  window.addEventListener('resize', handleResize)
  motionQuery.addEventListener('change', handleMotionChange)
}

const createSocialsSymbolRotation = () => {
  const rotator = document.querySelector<HTMLElement>('[data-socials-symbols]')
  const icons = rotator ? [...rotator.querySelectorAll<HTMLImageElement>('.socials-symbol-icon')] : []
  if (!rotator || icons.length < 2) return

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  let timeline: ReturnType<typeof gsap.timeline> | null = null

  const setup = () => {
    timeline?.kill()
    timeline = null
    gsap.set(icons, { autoAlpha: 0, scale: .84 })
    gsap.set(icons[0], { autoAlpha: 1, scale: 1 })
    if (motionQuery.matches) return

    timeline = gsap.timeline({ repeat: -1 })
    icons.forEach((icon, index) => {
      const nextIcon = icons[(index + 1) % icons.length]
      timeline!
        .to(icon, { autoAlpha: 0, scale: .84, duration: .28, ease: 'power2.inOut' }, '+=1.35')
        .to(nextIcon, { autoAlpha: 1, scale: 1, duration: .38, ease: 'power2.out' }, '<')
    })
  }

  setup()
  motionQuery.addEventListener('change', setup)
}

export function initializeSocials() {
  createSocialsGallery()
  createSocialsSymbolRotation()
}
