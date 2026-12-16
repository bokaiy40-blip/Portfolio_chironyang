import { profilePages } from './profile-pages.mjs'

import { renderHome } from './home.mjs'

const origin = 'https://chironyang.uk'
const alternateLinks = `<link rel="alternate" hreflang="zh-CN" href="${origin}/zh/">
    <link rel="alternate" hreflang="en" href="${origin}/en/">
    <link rel="alternate" hreflang="x-default" href="${origin}/">`

function localizedHome(html, lang) {
  const path = lang ? '/' + lang + '/' : '/'
  let result = html.replace('<link rel="canonical" href="https://chironyang.uk/" />', `<link rel="canonical" href="${origin}${lang === 'en' ? '/en/' : '/zh/'}">\n    ${alternateLinks}`)
    .replace('property="og:url" content="https://chironyang.uk/"', `property="og:url" content="${origin}${path}"`)
  if (lang === 'en') {
    result = result.replace('lang="zh-CN"', 'lang="en"').replace('content="zh_CN"', 'content="en_US"')
      .replaceAll('杨博开个人作品集：嵌入式控制、机器人视觉与 AI 感知。', 'Bokai Yang’s portfolio in embedded control, robot vision and AI sensing.')
      .replaceAll('杨博开 · Embedded', 'Bokai Yang · Embedded').replaceAll('杨博开个人头像', 'Chiron Yang portfolio')
      .replace('杨博开 · Yang Bokai', 'Bokai Yang').replace('大连理工大学电子信息工程本科生', 'Electronic Information Engineering student at Dalian University of Technology')
      .replace('href="/resume/"', 'href="/en/resume/"').replace('简历与项目', 'Résumé and projects')
  }
  return result
    .replace('<div id="app"></div>', () => `<div id="app">${renderHome(lang === 'en')}</div>`)
    .replace('placeholder="name@example.com"', 'data-email-placeholder placeholder=""')
    .replace('href="mailto:"', '')
}

export default function portfolioPages() {
  const pages = profilePages()
  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    ['/zh/', '/en/', ...pages.keys()].map(path => `  <url><loc>${origin}${path}</loc></url>`).join('\n') + '\n</urlset>\n'
  return {
    name: 'portfolio-pages',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url, origin)
        const path = url.pathname.endsWith('/') ? url.pathname : url.pathname + '/'
        if (pages.has(path) || url.pathname === '/sitemap.xml') {
          const xml = url.pathname === '/sitemap.xml'
          res.setHeader('Content-Type', xml ? 'application/xml' : 'text/html; charset=utf-8')
          return res.end(xml ? sitemap : pages.get(path))
        }
        next()
      })
    },
    transformIndexHtml: { order:'post', handler(html, ctx) {
      if (ctx.server) return localizedHome(html, ctx.originalUrl?.startsWith('/en/') ? 'en' : 'zh')
    } },
    generateBundle: { order: 'post', handler(_, bundle) {
      const entry = bundle['index.html']
      const template = String(entry.source)
      entry.source = localizedHome(template, '')
      for (const lang of ['zh', 'en']) this.emitFile({ type:'asset', fileName:lang + '/index.html', source:localizedHome(template, lang) })
      for (const [path, source] of pages) this.emitFile({ type:'asset', fileName:path.slice(1) + 'index.html', source })
      this.emitFile({ type:'asset', fileName:'sitemap.xml', source:sitemap })
    } },
  }
}
