import projects from './projects.json' with { type: 'json' }
import { readFileSync } from 'node:fs'

const origin = 'https://chironyang.uk'
const resumePath = en => en ? '/en/resume/' : '/resume/'
const projectPath = (en, slug) => (en ? '/en' : '') + '/projects/' + slug + '/'
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')

export function profilePages() {
  const manifest = JSON.parse(readFileSync(new URL('../src/media-manifest.json', import.meta.url), 'utf8'))
  const pages = new Map()
  for (const en of [false, true]) {
    const t = (zh, english) => en ? english : zh
    const home = t('/zh/', '/en/')
    const doc = (title, description, path, alternate, body) => `<!doctype html>
<html lang="${t('zh-CN', 'en')}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)} · CHIRON YANG</title><meta name="description" content="${escape(description)}">
<link rel="canonical" href="${origin}${path}"><link rel="alternate" hreflang="en" href="${origin}${en ? path : alternate}"><link rel="alternate" hreflang="zh-CN" href="${origin}${en ? alternate : path}">
<meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:image" content="${origin}/share-card.jpg">
<link rel="stylesheet" href="/profile.css"><link rel="icon" href="/favicon-knot-contact.png"><link rel="manifest" href="/manifest.webmanifest"></head>
<body><main><nav><a href="${home}">CHIRON YANG</a><a href="${alternate}" lang="${t('en','zh-CN')}">${t('English','中文')}</a></nav>${body}<footer><a href="${home}">${t('互动作品集','Interactive portfolio')}</a><a href="mailto:ybk0109@qq.com">ybk0109@qq.com</a></footer></main></body></html>`
    const list = projects.map(p => `<li><a href="${projectPath(en,p.slug)}">${t(...p.title)}</a></li>`).join('\n')
    for (const p of projects) {
      const path = projectPath(en, p.slug)
      const photo = manifest[p.photo]
      const picture = `<picture><source type="image/avif" srcset="${photo.avifSrcSet}" sizes="(max-width:800px) 94vw, 740px"><img src="${photo.url}" srcset="${photo.srcSet}" sizes="(max-width:800px) 94vw, 740px" alt="${t(...p.title)}" loading="lazy"></picture>`
      pages.set(path,doc(t(...p.title), t(...p.overview), path, projectPath(!en,p.slug), `
<header><h1>${t(...p.title)}</h1><p>${t(...p.role)}</p></header>
<p>${t(...p.overview)}</p>${picture}
<h2>${t('我的工作','My work')}</h2><p>${t(...p.work)}</p>
<h2>${t('项目成果','Outcome')}</h2><p>${t(...p.result)}</p>
<a href="${resumePath(en)}">${t('查看简历与其他项目','Résumé and other projects')}</a>`))
    }
    const title = t('杨博开','Bokai Yang')
    const summary = t('大连理工大学电子信息工程本科生，关注嵌入式系统、机器人视觉与 AI 感知。','I study Electronic Information Engineering at Dalian University of Technology, with a focus on embedded systems, robot vision and AI sensing.')
    pages.set(resumePath(en),doc(title,summary,resumePath(en),resumePath(!en),`
<h1>${title}</h1><p>${summary}</p>
<a class="download" href="/resumes/yang-bokai-resume-${t('zh','en')}.pdf">${t('下载中文简历','Download English CV')} (PDF)</a> <a href="/resumes/yang-bokai-resume-${t('en','zh')}.pdf">${t('English CV','中文简历')} (PDF)</a>
<h2>${t('教育背景','Education')}</h2><p>${t('大连理工大学，电子信息工程，2023–2027。均分 83.3/100。','Dalian University of Technology · BEng studies, 2023–2027. Average mark 83.3/100.')}</p>
<h2>${t('实习与项目','Experience and projects')}</h2><ul>${list}</ul>
<h2>${t('竞赛奖项','Awards')}</h2><ul>
<li>${t('中国机器人及人工智能大赛 · 全国一等奖','China Robotics and AI Competition · National first prize')}</li>
<li>${t('全国大学生物联网设计竞赛 · 全国二等奖','National Undergraduate IoT Design Competition · National second prize')}</li>
<li>${t('全国三维数字化创新设计大赛、全国大学生嵌入式芯片与系统设计竞赛 · 全国三等奖','National 3D Digital Innovation Design Competition and National Undergraduate Embedded Chip and System Design Competition · National third prizes')}</li></ul>`))
  }
  return pages
}
