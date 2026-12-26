import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const tokens = readFileSync(join(root, 'design', 'tokens.css'), 'utf8')

const DESKTOP_TOKENS_COMMIT = '3fb7e10b0a109851eb0b5fa6d7926889fa58332a'
const DESKTOP_TOKENS_SHA256 = 'ce22fdf2e3845482c3dc672a29af66dabc4a1a363616ba22e62ae522a0e1f752'
const tokensDigest = createHash('sha256').update(tokens, 'utf8').digest('hex')
assert.equal(
  tokensDigest,
  DESKTOP_TOKENS_SHA256,
  `design/tokens.css no longer matches src-lattice/ui/design/tokens.css in the desktop repository at ${DESKTOP_TOKENS_COMMIT}: expected sha256 ${DESKTOP_TOKENS_SHA256}, found ${tokensDigest}`,
)

const darkPath = join(root, 'src', 'dark-tokens.css')
const darkRules = tokens.match(/:root\[data-theme="dark"\] \{\n([\s\S]*?)\n\}/)
assert.ok(darkRules, 'design/tokens.css has no dark palette')
const darkTokens = [
  '/* GENERATED FILE. Do not edit. Written from design/tokens.css by npm run design:tokens:sync. */',
  '',
  '@media (prefers-color-scheme: dark) {',
  '  :root:not([data-theme="light"]) {',
  ...darkRules[1].split('\n').map((line) => (line ? `  ${line}` : line)),
  '  }',
  '}',
  '',
].join('\n')
if (process.argv.includes('--write')) writeFileSync(darkPath, darkTokens)
assert.equal(readFileSync(darkPath, 'utf8'), darkTokens, 'src/dark-tokens.css is out of date. Run npm run design:tokens:sync.')

const files = readdirSync(join(root, 'src'), { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.(?:css|svelte|ts)$/.test(entry.name))
  .map((entry) => ({ path: join(entry.parentPath, entry.name), text: readFileSync(join(entry.parentPath, entry.name), 'utf8') }))
const sources = files.map((file) => file.text).join('\n')
const main = readFileSync(join(root, 'src', 'main.ts'), 'utf8')

const defined = new Set(
  [...`${tokens}\n${sources}`.matchAll(/--([a-z0-9-]+)\s*:/g)].map((match) => match[1]),
)
const usages = [...sources.matchAll(/var\(--([a-z0-9-]+)([^)]*)\)/g)]
const used = new Set(usages.map((match) => match[1]))
const required = new Set(usages.filter((match) => !match[2].includes(',')).map((match) => match[1]))
const missing = [...required].filter((name) => !defined.has(name)).sort()

assert.deepEqual(missing, [], `undefined website design tokens: ${missing.join(', ')}`)
assert.match(main, /import ['"]\.\.\/design\/tokens\.css['"]/)
assert.match(main, /tokens\.css['"]\nimport ['"]\.\/dark-tokens\.css['"]\nimport ['"]\.\/site\.css['"]/)
assert.doesNotMatch(main, /\.\.\/\.\.\/design/)

const site = readFileSync(join(root, 'src', 'Site.svelte'), 'utf8')
assert.doesNotMatch(site, />\s*sesame\s*</, 'Site.svelte renders the wordmark lowercase; design/tokens.css says Sesame')

for (const retired of ['--border-input-focus', '--focus-glow', '--field-border-focus']) {
  assert.ok(
    !tokens.includes(`${retired}:`),
    `${retired} is declared again. Focus is --well-focus alone; hover is --field-bg-hover.`,
  )
}
assert.match(tokens, /--well-focus:/)
assert.match(tokens, /--field-bg-hover:/)

const whiteOnTheme = []
for (const file of files) {
  for (const line of file.text.split('\n')) {
    if (!/color:\s*(#fff\b|#ffffff\b|white\b)/i.test(line)) continue
    if (!/background(-color)?:\s*var\(--/.test(line)) continue
    whiteOnTheme.push(`${file.path.slice(root.length + 1)}: ${line.trim().slice(0, 90)}`)
  }
}
assert.deepEqual(whiteOnTheme, [], `hardcoded white over a themed background:\n  ${whiteOnTheme.join('\n  ')}`)

const siteCss = readFileSync(join(root, 'src', 'site.css'), 'utf8')
const lines = siteCss.split('\n')
const fieldFocus = []
for (const line of lines) {
  if (!/:focus/.test(line)) continue
  if (!/\b(input|textarea|select|search-box)\b/.test(line)) continue
  for (const [pattern, name] of [
    [/border-color:\s*var\(--border-input-focus\)/, 'border-color: var(--border-input-focus)'],
    [/border-color:\s*var\(--accent-link\)/, 'border-color: var(--accent-link)'],
    [/box-shadow:\s*var\(--focus-glow\)/, 'box-shadow: var(--focus-glow)'],
    [/outline:\s*\d+px solid/, 'a solid outline'],
  ]) {
    if (pattern.test(line)) fieldFocus.push(`${name} in ${line.trim().slice(0, 90)}`)
  }
}
assert.deepEqual(fieldFocus, [], `these field focus rules bypass the shared treatment:\n  ${fieldFocus.join('\n  ')}`)

const selected = []
for (const line of lines) {
  if (!/\.(active|selected)\b[^{]*\{/.test(line)) continue
  if (!/background|box-shadow/.test(line)) continue
  if (line.includes('--chosen')) continue
  if (/:hover|:focus|:active\b/.test(line)) continue
  if (/^\s*\.(sidebar|lock-button)/.test(line)) continue
  if (/::after|::before/.test(line)) continue
  if (/:not\(\.(active|selected)\)/.test(line)) continue
  if (/switch|toggle-check|favourite|active-filter/.test(line)) continue
  selected.push(line.trim().slice(0, 96))
}
assert.deepEqual(selected, [], `these active states do not use --chosen:\n  ${selected.join('\n  ')}`)

const unsilenced = []
for (const [index, line] of lines.entries()) {
  if (!/box-shadow:[^;]*var\(--well-focus\)/.test(line)) continue
  const wrapper = line.match(/^(\S+?)(:focus-within|:has\(input:focus)/)
  if (!wrapper) continue
  const base = wrapper[1]
  const silenced = lines.some(
    (candidate) =>
      candidate !== line &&
      candidate.includes(base) &&
      /:focus(-visible)?\b/.test(candidate) &&
      /box-shadow: none/.test(candidate),
  )
  if (!silenced) unsilenced.push(`site.css:${index + 1} rings ${base} without silencing the input inside it`)
}
assert.deepEqual(unsilenced, [], `a field would draw two concentric halos:\n  ${unsilenced.join('\n  ')}`)

console.log(`Website design contract: ${used.size} used tokens resolve inside the repository.`)
