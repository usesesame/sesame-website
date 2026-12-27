import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromeExtensionState, parseExtensions } from '../src/lib/extension-parse.ts'
import { IMPORT_FORMAT_COUNT } from '../src/lib/product-facts.ts'
import { isDownloadable, parseProductRelease, parseProductStatus } from '../src/lib/product-parse.ts'
import { noteParts } from '../src/lib/release-notes.ts'
import { notFoundRoute, routes } from '../src/lib/routes.ts'
import { cosignWindowsUrl, releaseIssuer, releaseSigner, verifierScriptPath, verifierScriptSha256 } from '../src/lib/release-verifier.ts'

const websiteRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outputRoot = resolve(websiteRoot, 'dist')
const errors = []

const status = parseProductStatus(JSON.parse(await readFile(resolve(websiteRoot, 'src', 'lib', 'product-status.json'), 'utf8')))
if (!status) errors.push('src/lib/product-status.json does not satisfy the canonical status contract')

const release = parseProductRelease(JSON.parse(await readFile(resolve(websiteRoot, 'src', 'lib', 'latest-release.json'), 'utf8')))
if (!release) errors.push('src/lib/latest-release.json does not satisfy the canonical release contract')

const linuxRelease = parseProductRelease(JSON.parse(await readFile(resolve(websiteRoot, 'src', 'lib', 'latest-release-linux.json'), 'utf8')))
if (!linuxRelease) errors.push('src/lib/latest-release-linux.json does not satisfy the canonical release contract')

const paths = routes.map((route) => route.path)
if (new Set(paths).size !== paths.length) errors.push('route paths are not unique')
if (!routes.some((route) => route.path === '/')) errors.push('route table has no home route')

const publicDownload = status?.publicDownload === true

const extensions = parseExtensions(JSON.parse(await readFile(resolve(websiteRoot, 'src', 'lib', 'extension-status.json'), 'utf8')))
if (!extensions) errors.push('src/lib/extension-status.json does not satisfy the extension status contract')
const extensionState = chromeExtensionState(extensions ?? [])

const releaseNotes = JSON.parse(await readFile(resolve(websiteRoot, 'src', 'lib', 'release-notes.json'), 'utf8'))

const claimsUpdaterSignature = (message) =>
  message.includes('updater signature') && !message.includes('no updater signature')

for (const [file, channel] of [['latest-release.json', release], ['latest-release-linux.json', linuxRelease]]) {
  if (channel?.available && channel.url && !publicDownload) {
    errors.push(`${file} offers a download while product-status.json closes the public download`)
  }
  if (channel && claimsUpdaterSignature(channel.message) !== channel.signed) {
    errors.push(`${file} reports signed=${channel.signed} while its message says otherwise`)
  }
}
if (!publicDownload && routes.some((route) => /free (?:to )?download/i.test(route.description))) {
  errors.push('route descriptions promise a free download while the public download is closed')
}

const checked = [...routes, notFoundRoute]
for (const route of checked) {
  const file = route.path === '/' ? resolve(outputRoot, 'index.html') : route.path === '/404' ? resolve(outputRoot, '404.html') : resolve(outputRoot, route.path.slice(1), 'index.html')
  let html
  try {
    html = await readFile(file, 'utf8')
  } catch {
    errors.push(`${route.path}: no built page`)
    continue
  }
  if (extensionState.status !== 'published' && html.includes('chromewebstore.google.com')) errors.push(`${route.path}: links the Chrome Web Store before the saved status says published`)
  if (extensionState.status === 'published' && route.path === '/releases' && !html.includes(extensionState.listingUrl)) errors.push('/releases: the saved status says published but the page has no store link')
  for (const claim of html.match(/\b\d+\s+(?:import|supported)\s+formats\b|\b(?:import|supported)\s+\d+\s+formats\b/gi) ?? []) {
    if (claim.match(/\d+/)[0] !== String(IMPORT_FORMAT_COUNT)) errors.push(`${route.path}: format claim "${claim}" disagrees with IMPORT_FORMAT_COUNT`)
  }
  if (route.path === '/' && isDownloadable(release) && !html.includes(`"softwareVersion":"${release.version}"`)) {
    errors.push(`${route.path}: structured data version disagrees with latest-release.json`)
  }
  if (route.path === '/' && !isDownloadable(release) && html.includes('"softwareVersion"')) {
    errors.push(`${route.path}: structured data names a version that latest-release.json does not publish`)
  }

  if (route.path === '/releases') {
    const expected = ['id="check-a-download"', `href="${verifierScriptPath}"`, verifierScriptSha256, releaseIssuer, cosignWindowsUrl]
    if (isDownloadable(release) && release.version) expected.push(releaseSigner('windows', release.version))
    if (isDownloadable(linuxRelease) && linuxRelease.version) expected.push(releaseSigner('linux', linuxRelease.version))
    for (const text of expected) if (!html.includes(text)) errors.push(`/releases: the download check is missing ${text}`)

    const shown = html.replace(/<!--[^]*?-->|<[^>]+>/g, '').replaceAll('&lt;', '<').replaceAll('&amp;', '&')
    for (const [version, groups] of Object.entries(releaseNotes)) {
      const lines = groups.flatMap((group) => [group.heading ?? '', ...group.blocks.flatMap((block) => (block.kind === 'list' ? block.items : [block.text]))])
      for (const line of lines) {
        if (!shown.includes(noteParts(line).map((part) => part.text).join(''))) errors.push(`/releases: the notes for ${version} are missing "${line}"`)
      }
    }
  }

  if (publicDownload && /invite-only/i.test(html)) errors.push(`${route.path}: invite-only claim while the public download is open`)
  if (publicDownload && html.includes('Private beta')) errors.push(`${route.path}: private beta claim while the public download is open`)
  if (!publicDownload && (html.includes('Public beta') || html.includes('Public download available'))) {
    errors.push(`${route.path}: public availability claim while the download is closed`)
  }
}

try {
  const served = await readFile(resolve(outputRoot, verifierScriptPath.slice(1)))
  if (createHash('sha256').update(served).digest('hex') !== verifierScriptSha256) errors.push(`${verifierScriptPath} in the build does not match the SHA-256 the releases page shows`)
} catch {
  errors.push(`${verifierScriptPath} is missing from the build output`)
}

let security = ''
try {
  security = await readFile(resolve(outputRoot, '.well-known', 'security.txt'), 'utf8')
} catch {
  errors.push('security.txt is missing from the build output')
}
if (security) {
  if (/__SESAME_/.test(security)) errors.push('security.txt still carries an unresolved placeholder')
  if (!/^Contact:\s*mailto:\S+@\S+$/m.test(security)) errors.push('security.txt must name an email contact')
  const expires = security.match(/^Expires:\s*(.+)$/m)?.[1]
  if (!expires || Number.isNaN(Date.parse(expires)) || Date.parse(expires) <= Date.now()) {
    errors.push('security.txt Expires must be a future timestamp')
  }
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`Product facts checked: ${checked.length} routes against the canonical status.`)
