import { readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { crc32 } from 'node:zlib'
import { loadEnv } from 'vite'
import { isPublicOrigin, operatorPlaceholders } from '../src/lib/operator.ts'
import { routes } from '../src/lib/routes.ts'
import { releaseFeedPath } from '../src/lib/source-links.ts'

const websiteRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outputRoot = resolve(websiteRoot, 'dist')
const errors = []

const fileEnv = loadEnv('production', websiteRoot, '')
const siteOrigin = (process.env.VITE_SESAME_SITE_ORIGIN ?? fileEnv.VITE_SESAME_SITE_ORIGIN)?.replace(/\/$/, '')
if (!siteOrigin) throw new Error('VITE_SESAME_SITE_ORIGIN is required for the SEO check.')

async function checkCardImage(path, html) {
  const image = html.match(/property="og:image" content="([^"]+)"/)?.[1] ?? ''
  const width = Number(html.match(/property="og:image:width" content="(\d+)"/)?.[1])
  const height = Number(html.match(/property="og:image:height" content="(\d+)"/)?.[1])
  if (html.match(/name="twitter:image" content="([^"]+)"/)?.[1] !== image) errors.push(`${path}: twitter:image differs from og:image`)
  let png
  try {
    png = await readFile(resolve(outputRoot, image.slice(siteOrigin.length + 1)))
  } catch {
    errors.push(`${path}: og:image ${image} is not in the build`)
    return
  }
  const size = pngSize(png)
  if (!size) errors.push(`${path}: og:image is not a complete PNG`)
  else if (size.width !== width || size.height !== height) errors.push(`${path}: og:image is ${size.width}x${size.height}, not the declared ${width}x${height}`)
}

function pngSize(png) {
  if (!png.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return null
  const types = []
  let offset = 8
  while (offset + 12 <= png.length) {
    const length = png.readUInt32BE(offset)
    const end = offset + 12 + length
    if (end > png.length) return null
    if (crc32(png.subarray(offset + 4, end - 4)) !== png.readUInt32BE(end - 4)) return null
    types.push(png.subarray(offset + 4, offset + 8).toString('latin1'))
    offset = end
  }
  if (offset !== png.length || types[0] !== 'IHDR' || types.at(-1) !== 'IEND' || !types.includes('IDAT')) return null
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) }
}

for (const route of routes) {
  const { path, title, description, index } = route
  const file = path === '/' ? resolve(outputRoot, 'index.html') : resolve(outputRoot, path.slice(1), 'index.html')
  const html = await readFile(file, 'utf8')
  const canonical = `${siteOrigin}${path}`
  if (!html.includes(`<title>${title.replaceAll('&', '&amp;')}</title>`) && !html.includes(`<title>${title}</title>`)) errors.push(`${path}: title mismatch`)
  if (!html.includes(`content="${description}"`)) errors.push(`${path}: description mismatch`)
  if (!html.includes(`href="${canonical}"`)) errors.push(`${path}: canonical mismatch`)
  if (!html.includes(`type="application/atom+xml" title="Sesame releases" href="${siteOrigin}${releaseFeedPath}"`)) {
    errors.push(`${path}: release Atom feed link is missing`)
  }
  if (!html.includes(`content="${index ? 'index,follow' : 'noindex,nofollow'}"`)) errors.push(`${path}: robots mismatch`)
  if (!html.includes(`property="og:image" content="${siteOrigin}/`)) errors.push(`${path}: og:image is missing or not an absolute site URL`)
  else await checkCardImage(path, html)
  if (path !== '/' && html.includes('SoftwareApplication')) errors.push(`${path}: home structured data leaked`)
  if ((path === '/pricing' || path === '/support') && !html.includes('"@type":"FAQPage"')) errors.push(`${path}: FAQ structured data is missing`)
  if (['/security', '/pricing', '/roadmap', '/releases', '/support'].includes(path) && !html.includes('"@type":"BreadcrumbList"')) {
    errors.push(`${path}: breadcrumb structured data is missing`)
  }
  if (['/privacy', '/terms', '/cookies', '/authorities'].includes(path) && html.includes('sesame-structured-data')) {
    errors.push(`${path}: unexpected structured data`)
  }
  if (isPublicOrigin(siteOrigin) && Object.values(operatorPlaceholders).some((placeholder) => html.includes(placeholder))) {
    errors.push(`${path}: the operator is still a placeholder`)
  }
  if (!html.includes('class="site-header"') || !html.includes('class="site-footer"')) errors.push(`${path}: full page was not prerendered`)
  if (html.includes('class="static-page"') || /<div id="app">\s*<\/div>/.test(html)) errors.push(`${path}: static shim or empty app shell found`)
}

const sitemap = await readFile(resolve(outputRoot, 'sitemap.xml'), 'utf8')
for (const route of routes) {
  const present = sitemap.includes(`<loc>${siteOrigin}${route.path}</loc>`)
  if (route.index && !present) errors.push(`${route.path}: missing from sitemap`)
  if (!route.index && present) errors.push(`${route.path}: private route present in sitemap`)
}

const releaseHistory = JSON.parse(await readFile(resolve(websiteRoot, 'src', 'lib', 'release-history.json'), 'utf8'))
const releaseFeed = await readFile(resolve(outputRoot, releaseFeedPath.slice(1)), 'utf8')
if (!releaseFeed.includes('<feed xmlns="http://www.w3.org/2005/Atom">')) errors.push(`${releaseFeedPath}: missing Atom root element`)
if (!releaseFeed.includes(`<link href="${siteOrigin}${releaseFeedPath}" rel="self" type="application/atom+xml" />`)) {
  errors.push(`${releaseFeedPath}: self link mismatch`)
}
for (const entry of releaseHistory) {
  if (!releaseFeed.includes(`<title>Sesame ${entry.version}</title>`)) errors.push(`${releaseFeedPath}: missing entry for ${entry.version}`)
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`SEO output checked: ${routes.length} routes, sitemap, and robots directives.`)
