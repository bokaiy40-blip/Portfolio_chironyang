import { t } from '../locale'
import type { StaggeredMenuItem } from '../components/StaggeredMenu'

export const skillCards = [
  { number: '01', title: t('嵌入式控制', 'Embedded control'), image: '/skills/skill-01.svg', body: t('围绕 STM32 HAL 进行底层外设控制与 RTOS 应用开发，关注控制链路的稳定性与可调试性。', 'I use STM32 HAL and an RTOS to control peripherals, with an emphasis on reliable timing and debugging.'), tags: ['STM32', 'FreeRTOS', 'GPIO / USART / SPI / I2C', 'ADC / PWM'] },
  { number: '02', title: t('机器人视觉', 'Robot vision'), image: '/skills/skill-02.svg', body: t('从视觉感知、物体识别到机械臂抓取规划，持续探索 AI 感知与机器人系统的结合方式。', 'My robotics work connects visual perception and object recognition to arm motion planning and grasping.'), tags: ['ROS', 'MoveIt', 'IMU / SLAM', t('机器视觉', 'Machine vision')] },
  { number: '03', title: t('软硬件工具链', 'Engineering tools'), image: '/skills/skill-03.svg', body: t('能够使用常见开发和仿真工具完成从代码、原理图到机械结构的协同设计。', 'I work across firmware, circuit schematics and mechanical design using development and simulation tools.'), tags: ['C / Python', 'Keil / CubeMX', 'Multisim', 'SolidWorks', 'Verilog HDL'] },
  { number: '04', title: t('内容与表达', 'Video production'), image: '/skills/skill-04.svg', body: t('用视频把复杂的技术和团队活动讲得更容易被看见，也在持续训练对节奏、画面与信息层级的判断。', 'I edit videos about engineering projects and team activities, choosing shots and pacing that make the work easier to follow.'), tags: ['PR', t('剪映', 'CapCut'), t('抖音运营', 'Douyin publishing'), t('56.6 万单视频播放', '566,000 views on one video')] },
]
export const socialVideoItems = [
  { src: '/socials/social-01.mp4', webm: null, poster: '', deferredPoster: '/socials/social-01-poster.webp', alt: t('社交动态视频 01', 'Social video 01') },
  { src: '/socials/social-02.mp4', webm: null, poster: '', deferredPoster: '/socials/social-02-poster.webp', alt: t('社交动态视频 02', 'Social video 02') },
  { src: '/socials/social-03.mp4', webm: null, poster: '', deferredPoster: '/socials/social-03-poster.webp', alt: t('社交动态视频 03', 'Social video 03') },
  { src: '/socials/social-04.mp4', webm: null, poster: '', deferredPoster: '/socials/social-04-poster.webp', alt: t('社交动态视频 04', 'Social video 04') },
  { src: '/socials/social-05.mp4', webm: null, poster: '', deferredPoster: '/socials/social-05-poster.webp', alt: t('社交动态视频 05', 'Social video 05') },
]
const transparentPixel = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=='
export const socialIconItems = [
  { src: transparentPixel, deferredSrc: '/socials/icons/social-icon-01.webp', alt: t('网球拍图标', 'Tennis racket') },
  { src: transparentPixel, deferredSrc: '/socials/icons/social-icon-02.webp', alt: t('游戏手柄图标', 'Game controller') },
  { src: transparentPixel, deferredSrc: '/socials/icons/social-icon-03.webp', alt: t('相机图标', 'Camera') },
  { src: transparentPixel, deferredSrc: '/socials/icons/social-icon-04.webp', alt: t('网球拍图标', 'Tennis racket') },
]
export const socialFollowItems = [
  { label: t('抖音', 'Douyin'), href: 'https://www.douyin.com/user/MS4wLjABAAAAmwtctMoK-AY3bO01VHeSfO75N34v06kV4ygCd4y1O-Q?from_tab_name=main' },
  { label: t('小红书', 'RedNote'), href: 'https://www.xiaohongshu.com/user/profile/5cbad7da000000001202aec9?xsec_token=ABcYNoPHBqtFhPpV3SLmoaDbes4wCqTf_CLkU9Xfcfj3g%3D&xsec_source=pc_search' },
  { label: 'BiliBili', href: 'https://space.bilibili.com/418365641?spm_id_from=333.337.0.0' },
  { label: 'Instagram', href: 'https://www.instagram.com/kky_chiron/' },
]
export const menuItems: StaggeredMenuItem[] = [
  { label: t('概览', 'Overview'), english: 'OVERVIEW', ariaLabel: t('查看概览', 'View overview'), link: '#home' },
  { label: t('背景', 'Education'), english: 'BACKGROUND', ariaLabel: t('查看教育背景', 'View education'), link: '#background' },
  { label: t('实践', 'Practice'), english: 'PRACTICE', ariaLabel: t('查看实践档案', 'View experience'), link: '#practice' },
  { label: t('能力', 'Skills'), english: 'CAPABILITY', ariaLabel: t('查看能力系统', 'View skills'), link: '#skills' },
  { label: t('爱好', 'Interests'), english: 'HOBBIES', ariaLabel: t('查看爱好', 'View interests'), link: '#hobbies' },
  { label: t('竞赛', 'Awards'), english: 'COMPETITIONS', ariaLabel: t('查看竞赛奖项', 'View awards'), link: '#competitions' },
  { label: t('动态', 'Socials'), english: 'SOCIALS', ariaLabel: t('查看社交动态', 'View social videos'), link: '#socials' },
]
export const photoWallItems = [
  { src: '/hobbies/photography/photo-wall/11-seaside-triptych.webp', alt: t('海湾与行走中的身影', 'Figures walking beside the bay') },
  { src: '/hobbies/photography/photo-wall/12-mount-fuji.webp', alt: t('富士山与城市天际线', 'Mount Fuji above the city skyline') },
  { src: '/hobbies/photography/photo-wall/13-tokyo-tower-visit.webp', alt: t('东京塔前的合影', 'Group portrait at Tokyo Tower') },
  { src: '/hobbies/photography/photo-wall/14-grass-and-footsteps.webp', alt: t('草地上的脚步', 'Footsteps in the grass') },
  { src: '/hobbies/photography/photo-wall/15-ginkgo-autumn.webp', alt: t('银杏树下的秋日长椅', 'An autumn bench beneath a ginkgo tree') },
  { src: '/hobbies/photography/photo-wall/16-air-show.webp', alt: t('飞行表演与彩色烟迹', 'Aircraft trailing colored smoke') },
  { src: '/hobbies/photography/photo-wall/17-kyoto-backstreet.webp', alt: t('京都街巷与电线', 'Power lines over a Kyoto alley') },
  { src: '/hobbies/photography/photo-wall/18-tea-and-light.webp', alt: t('茶与灯光', 'Tea in lamplight') },
  { src: '/hobbies/photography/10-大连夜景.webp', alt: t('大连夜晚的城市道路与海湾', 'Roads and the bay in Dalian at night') },
]
export const yoyoHobbyMarkup = `
  <article class="hobby-editorial-yoyo">
    <p class="hobby-editorial-meta">HOBBIES / 03</p>
    <h2 class="hobby-editorial-title"><span class="hobby-editorial-cn">${t('悠悠球', 'Yo-yo')}</span><span class="hobby-editorial-en">YO-YO</span></h2>
    <p class="hobby-editorial-body">${t('让旋转、节奏和手感在一条线上相遇，在重复练习里寻找动作的秩序。', 'I practise the same tricks until the spin, rhythm and feel of the string come together.')}</p>
  </article>
  <figure class="hobby-editorial-yoyo-gallery">
    <figcaption>YO-YO, 2026</figcaption>
    <div class="hobby-yoyo-gallery-layout">
      <div class="hobby-yoyo-media hobby-yoyo-media--feature">
        <span class="hobby-yoyo-media-caption">${t('3舍231, DUT', 'Room 231, Hall 3, DUT')}</span>
        <img data-src="/hobbies/yo-yo/01-desk-yoyo.webp" alt="${t('桌面上的悠悠球与学习空间', 'Yo-yo on my study desk')}" loading="lazy" decoding="async" draggable="false" />
      </div>
      <div class="hobby-yoyo-media hobby-yoyo-media--video-one">
        <span class="hobby-yoyo-media-caption">Baicheng, 2023</span>
        <video data-src="/hobbies/yo-yo/video-01.mp4" data-webm="/hobbies/yo-yo/video-01.webm" data-poster="/hobbies/yo-yo/video-01-poster.webp" autoplay muted loop playsinline preload="none" aria-label="${t('悠悠球动作视频一', 'First yo-yo sequence')}"></video>
      </div>
      <div class="hobby-yoyo-media hobby-yoyo-media--meetup">
        <span class="hobby-yoyo-media-caption">With Kengo, Nir Tokyo</span>
        <img data-src="/hobbies/yo-yo/03-yoyo-meetup.webp" alt="${t('悠悠球交流活动合影', 'Group portrait at a yo-yo meetup')}" loading="lazy" decoding="async" draggable="false" />
      </div>
      <div class="hobby-yoyo-media hobby-yoyo-media--video-two">
        <span class="hobby-yoyo-media-caption">Shot by Kengo, 2024</span>
        <video data-src="/hobbies/yo-yo/video-02.mp4" data-webm="/hobbies/yo-yo/video-02.webm" data-poster="/hobbies/yo-yo/video-02-poster.webp" autoplay muted loop playsinline preload="none" aria-label="${t('悠悠球动作视频二', 'Second yo-yo sequence')}"></video>
      </div>
    </div>
  </figure>
`
export const socialFollowLabel = (label: string, className: string, ariaHidden = false) => `<span class="${className}"${ariaHidden ? ' aria-hidden="true"' : ''}>${[...label].map((character) => `<span>${character}</span>`).join('')}</span>`
const brandNikonUrl = new URL('../assets/brands/brand-nikon-transparent.webp', import.meta.url).href
const brandCetcUrl = new URL('../assets/brands/brand-cetc-transparent.webp', import.meta.url).href
const brandCorporateSymbolUrl = new URL('../assets/brands/brand-corporate-symbol-transparent.webp', import.meta.url).href
const brandBambuLabUrl = new URL('../assets/brands/brand-bambu-lab-transparent.webp', import.meta.url).href
const brandDjiUrl = new URL('../assets/brands/brand-dji-transparent.webp', import.meta.url).href
const brandYoyorecreationUrl = new URL('../assets/brands/brand-yoyorecreation-transparent.webp', import.meta.url).href
const brandYonexUrl = new URL('../assets/brands/brand-yonex-transparent.webp', import.meta.url).href
const logoWallItems = [
  { src: brandNikonUrl, alt: 'Nikon', className: 'logo-nikon' },
  { src: brandCetcUrl, alt: t('中国电子科技集团 CETC', 'China Electronics Technology Group'), className: 'logo-cetc' },
  { src: brandCorporateSymbolUrl, alt: t('中国电子科技集团标志', 'CETC logo'), className: 'logo-corporate-symbol' },
  { src: brandBambuLabUrl, alt: t('拓竹 Bambu Lab', 'Bambu Lab'), className: 'logo-bambu' },
  { src: brandDjiUrl, alt: t('大疆 DJI', 'DJI'), className: 'logo-dji' },
  { src: brandYoyorecreationUrl, alt: 'yoyorecreation', className: 'logo-yoyo' },
  { src: brandYonexUrl, alt: 'Yonex', className: 'logo-yonex' },
]
const logoWallGroup = (hidden = false) => `<div class="logo-wall-group"${hidden ? ' aria-hidden="true"' : ''}>${logoWallItems.map((item) => `<span class="brand-logo ${item.className}"><img class="brand-logo-image" data-src="${item.src}" alt="${hidden ? '' : item.alt}"${hidden ? ' aria-hidden="true"' : ''} loading="lazy" decoding="async" draggable="false" /></span>`).join('')}</div>`
export const logoWallMarkup = `<div class="logo-wall reveal" data-logo-wall><div class="logo-marquee" data-logo-marquee aria-label="${t('工具与品牌', 'Tools and brands')}"><div class="logo-marquee-track" data-logo-track>${logoWallGroup()}${logoWallGroup(true)}</div></div></div>`
