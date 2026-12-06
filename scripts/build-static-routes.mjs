import { createHash } from 'node:crypto'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadEnv } from 'vite'
import { routes } from '../src/lib/routes.ts'
import { releaseFeedPath, releasesUrl } from '../src/lib/source-links.ts'

const websiteRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outputRoot = resolve(websiteRoot, 'dist')
const { renderPage } = await import(new URL('../.ssr/entry-server.js', import.meta.url))

// `vite build` (see the website:build script) runs in the default "production"
// mode and reads its env files from this same root, so this must match or the
// two would silently disagree about `.env.local`.
const fileEnv = loadEnv('production', websiteRoot, '')

function validOrigin(name, value) {
  const url = new URL(value)
  const localHttp = url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  if ((url.protocol !== 'https:' && !localHttp) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error(`${name} must be an HTTPS origin, except for a loopback development origin.`)
  }
  return url.origin
}

function configuredOrigin(name) {
  const value = (process.env[name] ?? fileEnv[name])?.trim()
  if (!value) throw new Error(`${name} is required for a website build.`)
  return validOrigin(name, value)
}

/**
 * An origin the built site can do without. The API is optional: with none
 * configured the site reads nothing, and its Content-Security-Policy names no
 * remote host at all.
 */
function optionalOrigin(name) {
  const value = (process.env[name] ?? fileEnv[name])?.trim()
  return value ? validOrigin(name, value) : ''
}

const siteOrigin = configuredOrigin('VITE_SESAME_SITE_ORIGIN')
const apiOrigin = optionalOrigin('VITE_SESAME_API_URL')
const privacyEmail = (process.env.VITE_SESAME_PRIVACY_EMAIL ?? fileEnv.VITE_SESAME_PRIVACY_EMAIL)?.trim()
if (!privacyEmail || /[\r\n]/.test(privacyEmail) || !/^[^\s@]+@[^\s@]+$/.test(privacyEmail)) {
  throw new Error('VITE_SESAME_PRIVACY_EMAIL must be a valid contact email address.')
}

const template = await readFile(resolve(outputRoot, 'index.html'), 'utf8')

function renderDocument(path) {
  const { head, body } = renderPage(path)
  const withHead = template.replace('<meta name="sesame-app-head" />', head)
  if (withHead === template) throw new Error(`Template head marker missing for ${path}.`)
  const html = withHead.replace('<div id="app"></div>', `<div id="app">${body}</div>`)
  if (html === withHead) throw new Error(`Template app shell missing for ${path}.`)
  return html
}

for (const route of routes) {
  const target = route.path === '/' ? resolve(outputRoot, 'index.html') : resolve(outputRoot, route.path.slice(1), 'index.html')
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, renderDocument(route.path), 'utf8')
}

await writeFile(resolve(outputRoot, '404.html'), renderDocument('/404'), 'utf8')
// A sitemap without lastmod gives a crawler no reason to prefer one page over
// another on a recrawl. The build date is the honest value here: every page is
// rendered from the same source tree in the same run.
const lastmod = new Date().toISOString().slice(0, 10)
const sitemapEntries = routes
  .filter((route) => route.index)
  .map((route) => `  <url><loc>${siteOrigin}${route.path}</loc><lastmod>${lastmod}</lastmod></url>`)
  .join('\n')
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries}\n</urlset>\n`
await writeFile(resolve(outputRoot, 'sitemap.xml'), sitemap, 'utf8')

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

const releaseHistory = JSON.parse(await readFile(resolve(websiteRoot, 'src', 'lib', 'release-history.json'), 'utf8'))
const feedUpdated = releaseHistory[0]?.publishedAt ? `${releaseHistory[0].publishedAt}T00:00:00Z` : `${lastmod}T00:00:00Z`
const feedEntries = releaseHistory
  .map((entry) => {
    const link = `${releasesUrl}/tag/v${entry.version}`
    const updated = `${entry.publishedAt}T00:00:00Z`
    return [
      '  <entry>',
      `    <id>${escapeXml(link)}</id>`,
      `    <title>Sesame ${escapeXml(entry.version)}</title>`,
      `    <link href="${escapeXml(link)}" rel="alternate" />`,
      `    <updated>${escapeXml(updated)}</updated>`,
      `    <summary>${escapeXml(entry.summary)}</summary>`,
      '  </entry>',
    ].join('\n')
  })
  .join('\n')
const releaseFeed = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<feed xmlns="http://www.w3.org/2005/Atom">',
  `  <id>${escapeXml(`${siteOrigin}${releaseFeedPath}`)}</id>`,
  '  <title>Sesame releases</title>',
  `  <link href="${escapeXml(`${siteOrigin}${releaseFeedPath}`)}" rel="self" type="application/atom+xml" />`,
  `  <link href="${escapeXml(`${siteOrigin}/releases`)}" rel="alternate" type="text/html" />`,
  `  <updated>${escapeXml(feedUpdated)}</updated>`,
  '  <author><name>Sesame</name></author>',
  feedEntries,
  '</feed>',
  '',
].join('\n')
await writeFile(resolve(outputRoot, releaseFeedPath.slice(1)), releaseFeed, 'utf8')

// IndexNow lets Bing and Yandex fetch changed pages immediately instead of
// waiting for a crawl. The key file must be reachable at the site root.
const indexNowKey = 'a7f3c1e94b2d48a6b5e0c9d7f8a1b3c2'
await writeFile(resolve(outputRoot, `${indexNowKey}.txt`), indexNowKey, 'utf8')
await writeFile(resolve(outputRoot, 'indexnow-key.txt'), indexNowKey, 'utf8')

const headersPath = resolve(outputRoot, '_headers')
let headers = await readFile(headersPath, 'utf8')
// With no API, connect-src stays 'self' and the placeholder goes away, so the
// shipped policy never names a host the site does not use.
headers = headers.replace(' __SESAME_API_ORIGIN__', apiOrigin ? ` ${apiOrigin}` : '')

// The inline hashes are derived from the rendered pages on every build. A
// hand-maintained hash goes stale with the next copy change and the CSP then
// blocks the site's own structured data, so this may never be edited by hand.
const inlineHashes = new Set()
const walk = async (directory) => {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const target = resolve(directory, entry.name)
    if (entry.isDirectory()) await walk(target)
    else if (entry.name.endsWith('.html')) {
      for (const match of (await readFile(target, 'utf8')).matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
        if (/\ssrc=/.test(match[1])) continue
        inlineHashes.add(`'sha256-${createHash('sha256').update(match[2]).digest('base64')}'`)
      }
    }
  }
}
await walk(outputRoot)
const scriptHashes = [...inlineHashes].sort().join(' ')
if (!headers.includes(" script-src 'self' __SESAME_INLINE_SCRIPT_HASHES__;")) {
  throw new Error('_headers no longer declares the inline script hash placeholder.')
}
headers = headers.replace(" script-src 'self' __SESAME_INLINE_SCRIPT_HASHES__;", scriptHashes ? ` script-src 'self' ${scriptHashes};` : " script-src 'self';")
await writeFile(headersPath, headers, 'utf8')

for (const file of ['index.html', '404.html', 'robots.txt', '.well-known/security.txt']) {
  const target = resolve(outputRoot, file)
  const content = await readFile(target, 'utf8')
  await writeFile(target, content
    .replaceAll('__SESAME_SITE_ORIGIN__', siteOrigin)
    .replaceAll('__SESAME_PRIVACY_EMAIL__', privacyEmail), 'utf8')
}
