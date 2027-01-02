import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { createServer } from 'vite'

import { supportGroups } from '../src/lib/support-guides.ts'

const guides = supportGroups.flatMap(group => group.guides)
const read = (...parts) => readFile(new URL(`../src/${parts.join('/')}`, import.meta.url), 'utf8')

test('manual scrolling interrupts a glide without scheduling a second movement', async t => {
  const { landingFlow } = await import('../src/lib/landing-flow.ts')
  const browser = new EventTarget()
  browser.setTimeout = t.mock.fn()
  const cancel = t.mock.fn()
  const globals = { window: browser, matchMedia: () => new EventTarget(), cancelAnimationFrame: cancel, scrollY: 0 }
  const saved = new Map(Object.keys(globals).map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]))
  Object.assign(globalThis, globals)
  t.after(() => {
    for (const [key, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor)
      else delete globalThis[key]
    }
  })
  const destroy = landingFlow(() => 300)
  const handled = new Event('keydown', { cancelable: true })
  handled.preventDefault()
  browser.dispatchEvent(handled)
  assert.equal(cancel.mock.callCount(), 0)
  browser.dispatchEvent(Object.assign(new Event('wheel'), { deltaY: 120, deltaX: 0 }))
  globalThis.scrollY = 120
  browser.dispatchEvent(new Event('scroll'))
  browser.dispatchEvent(Object.assign(new Event('touchstart'), { touches: [{}] }))
  globalThis.scrollY = 240
  browser.dispatchEvent(new Event('scroll'))
  browser.dispatchEvent(Object.assign(new Event('touchend'), { touches: [] }))
  assert.equal(cancel.mock.callCount(), 2)
  assert.equal(browser.setTimeout.mock.callCount(), 0)
  destroy()
  const count = cancel.mock.callCount()
  browser.dispatchEvent(new Event('wheel'))
  assert.equal(cancel.mock.callCount(), count)
})

test('the desktop tour has named controls and only the active step can receive focus while pinned', async () => {
  const tour = await read('ProductTour.svelte')
  assert.match(tour, /<button[\s\S]*aria-current=/)
  assert.match(tour, /inert=\{pinned && index !== active\}/)
  assert.match(tour, /prefers-reduced-motion/)
  assert.doesNotMatch(tour, /preventDefault|onwheel|ontouchmove|scroll-snap-stop/)
})

for (const [page, section] of [
  ['HomePage', /<strong>Account<\/strong>([\s\S]*?)<\/li>/],
  ['SecurityPage', /<h3>A server is broken into<\/h3>([\s\S]*?)<\/section>/],
]) {
  test(page + ' covers both account identifiers and optional recovery email', async () => {
    const source = await read('pages', page + '.svelte')
    const account = source.match(section)?.[1] ?? ''
    assert.match(account, /account service stores your username or sign-in email/)
    assert.match(account, /password hash/)
    assert.match(account, /any recovery email you add/)
  })
}

test('the privacy page does not promise that Sesame never receives a synced vault or that no mail service sees email', async () => {
  const privacy = await read('pages', 'PrivacyPage.svelte')
  assert.doesNotMatch(privacy, /Sesame never receives it/)
  assert.doesNotMatch(privacy, /no outside mail service sees/)
  assert.match(privacy, /hosted Sync is not available yet/)
})

test('the privacy page has a Delete your data section right after Your rights, for the link store listings use', async () => {
  const privacy = await read('pages', 'PrivacyPage.svelte')
  const rights = privacy.indexOf('<div id="rights">')
  const remove = privacy.indexOf('<div id="delete">')
  const contact = privacy.indexOf('<div id="contact">')
  assert.ok(rights > 0 && rights < remove && remove < contact)
  const section = privacy.slice(remove, contact)
  assert.match(section, /<h2>Delete your data<\/h2>/)
  assert.match(section, /choose Remove next to the device/)
  assert.match(section, /choose Delete account on the Overview page, type DELETE and confirm with your password, or with your passkey if you have no password/)
  assert.match(section, /the synced vault with every linked device/)
  assert.match(section, /<a href=\{`mailto:\$\{privacyEmail\}`\}>\{privacyEmail\}<\/a>/)
  assert.match(privacy, /<a href="#rights">Your rights<\/a>\n\s*<a href="#delete">Delete your data<\/a>/)
})

test('the releases page labels a platform whose version differs and keeps a Linux download without package artifacts', async () => {
  const releases = await read('pages', 'ReleasesPage.svelte')
  assert.match(releases, /group\.version !== latest\?\.version/)
  assert.match(releases, /else if \(linux && isDownloadable\(linux\) && linux\.url\)/)
})

test('no page markup carries an inline style, because the site policy allows styles from its own origin only', async () => {
  const { readdir } = await import('node:fs/promises')
  const walk = async (dir) => (await readdir(new URL(`../src/${dir}`, import.meta.url), { withFileTypes: true })).flatMap((entry) => entry.isDirectory() ? [] : [`${dir}/${entry.name}`])
  const files = [...(await walk('.')), ...(await walk('pages'))].filter((file) => file.endsWith('.svelte'))
  assert.ok(files.length > 5)
  for (const file of files) {
    const source = await read(...file.split('/'))
    assert.doesNotMatch(source, /\sstyle=[{"']/, `${file} sets an inline style attribute`)
  }
})

test('every saved source excerpt is pinned to one commit and holds the lines it names', async () => {
  const saved = JSON.parse(await read('lib', 'source-excerpts.json'))
  assert.match(saved.commit, /^[0-9a-f]{40}$/)
  assert.match(saved.repository, /^usesesame\/[a-z-]+$/)
  const keys = new Set()
  for (const excerpt of saved.excerpts) {
    assert.ok(!keys.has(excerpt.key), `${excerpt.key} is saved twice`)
    keys.add(excerpt.key)
    assert.equal(excerpt.lines.length, excerpt.end - excerpt.start + 1, `${excerpt.key} does not hold lines ${excerpt.start} to ${excerpt.end}`)
    assert.ok(excerpt.lines.some((line) => line.trim() !== ''), `${excerpt.key} is empty`)
    assert.match(excerpt.path, /^src-(?:lattice|tauri\/sesame-[a-z]+)\/.*\.rs$/, `${excerpt.key} shows code the desktop app does not run`)
    for (const line of excerpt.marked) assert.ok(line >= excerpt.start && line <= excerpt.end, `${excerpt.key} marks line ${line} outside its range`)
  }
  const principles = await read('lib', 'principles.ts')
  const named = [...principles.matchAll(/sourceExcerpt\('([a-z-]+)'\)/g)].map((match) => match[1])
  assert.ok(named.length >= 5)
  for (const key of named) assert.ok(keys.has(key), `principles.ts names the excerpt ${key}, which is not saved`)
})

test('each number a rule states is in the source lines shown beside it', async () => {
  const saved = JSON.parse(await read('lib', 'source-excerpts.json'))
  const principles = await read('lib', 'principles.ts')
  const code = (key) => saved.excerpts.find((excerpt) => excerpt.key === key).lines.join('\n')
  assert.match(principles, /128 MiB of memory and 3 passes/)
  assert.match(code('kdf-memory'), /MASTER_PASSWORD_KDF_MEMORY_KIB: u32 = 131_072;/)
  assert.match(code('kdf-passes'), /MIN_KDF_ITERATIONS: u32 = 3;/)
  assert.match(code('key-derivation'), /kdf_params_with_memory\(MASTER_PASSWORD_KDF_MEMORY_KIB\)/)
  assert.match(code('key-derivation'), /iterations: MIN_KDF_ITERATIONS,/)
  assert.match(code('key-derivation'), /algorithm: "argon2id"/)
  assert.match(principles, /first 750 milliseconds/)
  assert.match(code('approval-delay'), /fn arm[\s\S]*from_millis\(750\)[\s\S]*fn ready[\s\S]*Instant::now\(\) >= t/)
  assert.match(code('approval-settle'), /fn can_answer[\s\S]*self\.ready\(\)/)
  assert.match(principles, /first 5 characters/)
  assert.match(code('breach-prefix'), /SHA1_PREFIX_CHARS: usize = 5;/)
  assert.match(code('breach-range'), /split_at\(SHA1_PREFIX_CHARS\)/)
  assert.match(principles, /after 30 seconds unless you choose 10 or 60/)
  assert.match(code('clipboard-options'), /\[10u32, 30, 60\]/)
  assert.match(code('clipboard-default'), /clipboard_clear_seconds: 30,/)
  assert.match(code('clipboard-clear'), /copy_secret\(&secret, Some\(clear_after\)\)/)
  assert.doesNotMatch(code('search-fields').split('TaggedItem::Identity')[0], /password/i)
})

test('an excerpt loses only the indentation all its lines share', async () => {
  const { outdent } = await import('../src/lib/outdent.ts')
  assert.deepEqual(outdent(['        if ready {', '', '            open()', '        }']), ['if ready {', '', '    open()', '}'])
  assert.deepEqual(outdent(['const A = 1', '  const B = 2']), ['const A = 1', '  const B = 2'])
  assert.deepEqual(outdent(['', '  ']), ['', '  '])
})

test('no page names a control that only the old desktop app had', async () => {
  const gone = [/Disconnect all/, /Remove device/, /Security settings/, /Change vault key/, /Test a backup/, /Export backup/, /Install and restart/, /Recheck desktop setup/, /Use recovery kit instead/, /GDK_BACKEND/, /\bGLib\b/, /recovery drill/i]
  const texts = await Promise.all([['ProductTour.svelte'], ['lib', 'support-guides.ts'], ['pages', 'HomePage.svelte'], ['pages', 'SecurityPage.svelte'], ['pages', 'PrivacyPage.svelte'], ['pages', 'ReleasesPage.svelte']].map(async parts => [parts.at(-1), await read(...parts)]))
  for (const [name, text] of texts) for (const control of gone) assert.doesNotMatch(text, control, name)
})

test('every support guide has its own address, a summary and at least two steps', () => {
  assert.ok(guides.length >= 10)
  assert.equal(new Set(guides.map(guide => guide.key)).size, guides.length)
  for (const guide of guides) {
    assert.match(guide.key, /^[a-z-]+$/)
    assert.ok(guide.summary.length >= 20, guide.key)
    assert.ok(guide.steps.filter(step => step.trim()).length >= 2, guide.key)
  }
})

test('the support page keeps the warning about private details and the two other routes for a report', async () => {
  const support = await read('pages', 'SupportPage.svelte')
  assert.match(support, /Never send passwords, security codes, vault files, exports, recovery kits, or keys\./)
  assert.match(support, /href=\{securityPolicyUrl\}/)
  assert.match(support, /use made-up data/)
})

test('plans sent by the server keep the wording written for the site', async () => {
  const state = await read('lib', 'product-state.svelte.ts')
  assert.match(state, /productState\.plans = value\.map\(withSiteWording\)/)
  const facts = await read('lib', 'product-facts.ts')
  assert.match(facts, /return \{ \.\.\.plan, description, includes: features\.map\(\(feature\) => feature\.label\) \}/)
  assert.doesNotMatch(facts, /security review/)
  assert.match(facts, /planDescriptions\.get\(plan\.id\)/)
  assert.match(facts, /planFeatures\.get\(plan\.id\)/)
})

test('pricing omits the publishing note and buttons change colour without lifting', async () => {
  const page = await read('pages', 'PricingPage.svelte')
  const css = await read('site.css')
  assert.doesNotMatch(page, /pricing-note|publish the tax, refund/i)
  assert.doesNotMatch(css, /\.pricing-note/)
  assert.doesNotMatch(css, /\.button:(?:hover|active)\s*\{[^}]*(?:translate:|transform:|box-shadow: var\(--shadow-raised\))/)
})

test('pricing draws the original underline once and leaves the full stroke visible with reduced motion', async () => {
  const page = await read('pages', 'PricingPage.svelte')
  const css = await read('site.css')
  assert.match(page, /free<svg class="free-underline"[^>]+aria-hidden="true".*pathLength="1"/)
  assert.doesNotMatch(page, /PlanDrawing/)
  assert.match(css, /@media \(prefers-reduced-motion: no-preference\)\s*\{\s*\.free-underline path \{[^}]*animation: free-underline-draw [^}]*\}/)
  assert.match(css, /@keyframes free-underline-draw .*stroke-dashoffset: 1;.*stroke-dashoffset: 0;/)
})

test('pricing names each plan and puts the action before its feature list', async () => {
  const page = await read('pages', 'PricingPage.svelte')
  assert.match(page, /<h2 class="price-name">\{plan\.name\}/)
  assert.match(page, /class="price-figure"[\s\S]+class="price-action"[\s\S]+class="price-includes"/)
  assert.match(page, /initiallyOpen=\{entry\.initiallyOpen\}/)
  assert.match(await read('lib', 'product-facts.ts'), /initiallyOpen: true,\s*question: 'What happens if Sesame shuts down/)
  assert.doesNotMatch(page, /compact\.current|new MediaQuery/)
  assert.match(page, /<details class="guide plan-features">[\s\S]+<summary>[\s\S]+\{@render features\(\)\}/)
  assert.match(page, /<\/details>\s*\{@render features\(\)\}/)
  const css = await read('site.css')
  assert.match(css, /\.price-plate > \.price-includes \{ display: none; \}/)
  assert.match(css, /\.price-plate > \.plan-features \{ display: block;/)
})

test('the pricing page shows cents in the yearly price and the saving', async () => {
  const pricing = await read('pages', 'PricingPage.svelte')
  assert.match(pricing, /or \{euros\(Number\(plan\.annualPrice\)\)\} a year/)
  assert.match(pricing, /which saves \{euros\(annualSaving\(plan\)\)\}/)
  assert.doesNotMatch(pricing, /toFixed\(0\)/)
})

test('the pricing page offers a download only while downloads are open', async () => {
  const pricing = await read('pages', 'PricingPage.svelte')
  assert.match(pricing, /\{#if facts\.publicDownload\}\s*<a class="button button-xl" href="\/releases">Download for Windows and Linux<\/a>/)
})

test('the privacy page covers the Android app in its scope, its contents and its own section', async () => {
  const privacy = await read('pages', 'PrivacyPage.svelte')
  assert.match(privacy, /Applies to \{siteHost\}, the Sesame website account, hosted Sync, Sesame Mail, the Sesame browser extension, and the Sesame Android app/)
  assert.match(privacy, /<a href="#extension">Browser extension<\/a>\n\s*<a href="#android">Android app<\/a>/)
  const extension = privacy.indexOf('<div id="extension">')
  const android = privacy.indexOf('<div id="android">')
  const basis = privacy.indexOf('<div id="basis">')
  assert.ok(extension > 0 && extension < android && android < basis)
  const section = privacy.slice(android, basis)
  assert.match(section, /<h2>The Android app<\/h2>/)
  assert.match(section, /needs no account/)
  assert.match(section, /Android backup and device transfer leave it out/)
  assert.match(section, /only for Sync and PC link, and only after you set them up/)
  assert.match(section, /hosted Sync is not available yet/)
  assert.match(section, /Sesame does not keep or send that form/)
  assert.match(section, /no analytics, crash reporting, or advertising/)
})

test('the Windows check changes the script policy and the path only for its own window', async () => {
  const releases = await read('pages', 'ReleasesPage.svelte')
  assert.match(releases, /Unblock-File \.\\verify-sesame-release\.ps1\nSet-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned -Force\n\.\\verify-sesame-release\.ps1 /)
  assert.match(releases, /\$tools = New-Item -ItemType Directory -Path "\$env:TEMP\\sesame-cosign-\$\(Get-Random\)"\ncurl\.exe -L -o "\$tools\\cosign\.exe" \{cosignWindowsUrl\}\n/)
  assert.match(releases, /\$env:Path = "\$tools;\$env:Path"/)
  assert.doesNotMatch(releases, /\$env:Path = "\$PWD/, 'the release folder holds unverified files, so it must never go on the path')
})

test('the Windows check downloads the Cosign build the script pins', async () => {
  const releases = await read('pages', 'ReleasesPage.svelte')
  const verifierImport = releases.match(/import \{([^}]*)\} from '\.\.\/lib\/release-verifier'/)?.[1].split(',').map((name) => name.trim()) ?? []
  assert.ok(verifierImport.includes('cosignVersion') && verifierImport.includes('cosignWindowsUrl'))
  assert.match(releases, /Download Cosign \{cosignVersion\} into its own empty folder/)
  assert.doesNotMatch(releases, /winget/i, 'winget installs the current Cosign, which the script refuses')
  assert.doesNotMatch(releases, /cosign\/releases\/latest/)
  assert.ok(releases.indexOf('{cosignWindowsUrl}') < releases.indexOf('.\\verify-sesame-release.ps1 -Installer'), 'Cosign is on the path before the script runs')
})

test('the Linux check names the file the download list offers', async () => {
  const releases = await read('pages', 'ReleasesPage.svelte')
  assert.match(releases, /const linuxPackage = \$derived\(linux && isDownloadable\(linux\) && linux\.artifacts\?\.length \? orderLinuxArtifacts\(linux\.artifacts\)\[0\]\.name : linux && isDownloadable\(linux\) && linux\.url \? fileName\(linux\.url\) : /)
})

test('the release check heading clears the two row header on narrow screens', async () => {
  const css = await readFile(new URL('../src/site.css', import.meta.url), 'utf8')
  const verify = css.indexOf('.release-verify { margin-top')
  assert.ok(verify > 0)
  assert.match(css.slice(verify), /^[^\n]+\n@media \(max-width: 860px\) \{\n {2}\.release-verify \{ scroll-margin-top: 136px; \}\n\}/)
})

test('the update guide names the buttons in About Sesame', async () => {
  const guides = await read('lib', 'support-guides.ts')
  assert.doesNotMatch(guides, /under Desktop updates/)
  assert.match(guides, /open Settings and choose About Sesame\. Choose Install update when one is ready, or Check for updates to look for one/)
})

test('the privacy page says the desktop app asks GitHub for new versions and how to turn that off', async () => {
  const privacy = await read('pages', 'PrivacyPage.svelte')
  const data = privacy.slice(privacy.indexOf('<div id="data">'), privacy.indexOf('<div id="extension">'))
  assert.match(data, /asks GitHub whether a new version exists when it starts, once a day, and once an hour after a check that could not get through/)
  assert.match(data, /While Sync is on, Sesame also reads the same update information from GitHub before it syncs/)
  assert.match(data, /that switch does not stop it/)
  assert.match(data, /A desktop linked to a Sesame account asks the account service whether the link still works and whether Sync is open, and for the account email and the Sync plan/)
  assert.match(data, /carries no account or vault details/)
  assert.match(data, /turn it off in Settings under About Sesame/)
})

test('the security page does not say a new recovery kit always gives the vault a new key', async () => {
  const security = await read('pages', 'SecurityPage.svelte')
  assert.doesNotMatch(security, /rotates the vault key/)
  assert.match(security, /With Sync off, replacing a recovery kit gives the vault a new key/)
  assert.match(security, /With Sync on, every device shares one key and the vault keeps it, so someone with the old kit and a copy of the vault saved before the change can still read what you save afterwards/)
})

test('the Discord server link appears in the header, footer, support page, and organization metadata without third-party embeds', async () => {
  const links = await read('lib', 'source-links.ts')
  assert.match(links, /export const discordUrl = 'https:\/\/discord\.gg\/qYvvsbfk7U'/)

  const site = await read('Site.svelte')
  assert.match(site, /class="header-social-link" href=\{discordUrl\} target="_blank" rel="noopener noreferrer"/)
  assert.match(site, /class="button button-sm button-soft footer-community-link" href=\{discordUrl\} target="_blank" rel="noopener noreferrer"/)
  assert.match(site, /<a href=\{discordUrl\} target="_blank" rel="noopener noreferrer">Discord<\/a>/)
  assert.doesNotMatch(site, /discord\.com\/widget|<iframe/i)

  const support = await read('pages', 'SupportPage.svelte')
  assert.match(support, /href=\{discordUrl\} target="_blank" rel="noopener noreferrer"/)
  assert.match(support, /Keep passwords, vault files, recovery kits, and security bugs out of chat\./)

  const structured = await read('lib', 'structured-data.ts')
  assert.match(structured, /sameAs: \[sourceOrg, discordUrl, xUrl\]/)
})

test('the X account link appears in the header, footer, and organization metadata without third-party embeds', async () => {
  const links = await read('lib', 'source-links.ts')
  assert.match(links, /export const xUrl = 'https:\/\/x\.com\/usesesame'/)

  const site = await read('Site.svelte')
  assert.match(site, /class="header-social-link" href=\{xUrl\} target="_blank" rel="noopener noreferrer"/)
  assert.match(site, /class="button button-sm button-soft footer-community-link" href=\{xUrl\} target="_blank" rel="noopener noreferrer"/)
  assert.doesNotMatch(site, /platform\.(twitter|x)\.com|twitter-timeline/i)

  const structured = await read('lib', 'structured-data.ts')
  assert.match(structured, /sameAs: \[sourceOrg, discordUrl, xUrl\]/)
})

test('links to the private account portal carry rel=nofollow so crawlers do not index noindex portal routes', async () => {
  const site = await read('Site.svelte')
  assert.match(site, /href=\{signInUrl\} rel="nofollow"/)
  assert.match(site, /href=\{accountHomeUrl\} rel="nofollow"/)
  const support = await read('pages', 'SupportPage.svelte')
  assert.match(support, /href=\{requestUrl\} rel="nofollow"/)
  const pricing = await read('pages', 'PricingPage.svelte')
  assert.match(pricing, /href=\{syncInterestUrl\} rel="nofollow"/)
  assert.match(pricing, /href=\{registerUrl\} rel="nofollow"/)
})

test('the footer names Account and Mail in the same order as the account menus', async () => {
  const site = await read('Site.svelte')
  assert.match(site, /\{#if accountHomeUrl\}<a href=\{accountHomeUrl\} rel="nofollow">Account<\/a>\{\/if\}\s*\{#if mailOrigin\}<a href=\{mailOrigin\} rel="nofollow">Mail<\/a>\{\/if\}/)
})

test('the site stylesheet never repaints a button yellow', async () => {
  const css = await read('site.css')
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, selector]) => /\.button\b/.test(selector))
  assert.ok(rules.length > 5)
  for (const [, selector, body] of rules) assert.doesNotMatch(body, /--gold/, selector.trim())
  assert.match(css, /\n\.button \{[^}]*background: var\(--accent\);/)
})

test('secondary buttons take their fill from the page ink, and stay solid over the dimmed screenshot viewer', async () => {
  const css = await read('site.css')
  const preview = await read('ProductPreview.svelte')
  for (const name of ['--site-soft', '--site-soft-hover', '--site-soft-active']) {
    assert.match(css, new RegExp(`${name}: color-mix\\(in srgb, var\\(--site-ink\\) \\d+%, transparent\\);`))
    assert.match(preview, new RegExp(`${name}: color-mix\\(in srgb, var\\(--site-ink\\) \\d+%, var\\(--vault-panel\\)\\);`))
  }
  assert.match(css, /\n\.button\.button-soft \{[^}]*background: var\(--site-soft\);/)
  assert.match(css, /\n\.mobile-menu summary \{[^}]*background: var\(--site-soft\);/)
  assert.doesNotMatch(css, /var\(--button-secondary-(?:hover-)?bg\)/)
})

async function loadRuntimeConfig(changes) {
  const env = {
    VITE_SESAME_SITE_ORIGIN: 'https://website.test.invalid',
    VITE_SESAME_PRIVACY_EMAIL: 'privacy@website.test.invalid',
    VITE_SESAME_OPERATOR_ADDRESS: 'Example Street 1, 00000 Example City',
    ...changes,
  }
  const server = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)),
    configFile: false,
    envFile: false,
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, ws: false, watch: null },
    define: Object.fromEntries(Object.entries(env).map(([name, value]) => [`import.meta.env.${name}`, JSON.stringify(value)])),
  })
  try {
    return await server.ssrLoadModule('/src/lib/runtime-config.ts')
  } finally {
    await server.close()
  }
}

test('a malformed Mail address stops the build and an empty one leaves the link out', async () => {
  const load = async (mail) => (await loadRuntimeConfig({ VITE_SESAME_MAIL_URL: mail })).mailOrigin
  assert.equal(await load('https://mail.test.invalid'), 'https://mail.test.invalid')
  assert.equal(await load(''), '')
  for (const value of ['mail.test.invalid', 'http://mail.test.invalid', 'https://mail.test.invalid/inbox', 'javascript:alert(1)']) {
    await assert.rejects(load(value), /VITE_SESAME_MAIL_URL must be an/, value)
  }
})

test('the site advertises and links the first-party releases Atom feed', async () => {
  const links = await read('lib', 'source-links.ts')
  assert.match(links, /export const releaseFeedPath = '\/releases\.xml'/)

  const site = await read('Site.svelte')
  assert.match(site, /rel="alternate" type="application\/atom\+xml" title="Sesame releases"/)
  assert.match(site, /<a href=\{releaseFeedPath\}>Release feed<\/a>/)

  const releases = await read('pages', 'ReleasesPage.svelte')
  assert.match(releases, /href=\{releaseFeedPath\}/)
})

test('product screenshot frames use shadow separation with no hairline borders, and security lists do not add double bottom dividers', async () => {
  const css = await read('site.css')
  assert.match(css, /\.plate-figure picture \{[^}]*border: 0;/)
  assert.doesNotMatch(css, /\.short-version \{[^}]*border-block:/)
  assert.doesNotMatch(css, /\.hardening-facts \{[^}]*border-bottom:/)
  assert.doesNotMatch(css, /\.document-copy ul\.plain-rows \{[^}]*border-bottom:/)
})

test('the tour moves in reversible steps and ignores jitter near the changeover', async () => {
  const { tourStep } = await import('../src/lib/tour-step.ts')
  const walk = (offsets, previous = 0) => offsets.map(offset => previous = tourStep(offset, 400, 4, previous))
  assert.deepEqual(walk([-5, 0, 170, 230, 400, 800, 1200, 3000]), [0, 0, 0, 1, 1, 2, 3, 3])
  assert.deepEqual(walk([400, 206, 194, 172, 201, 230, 1200, 0]), [1, 1, 1, 0, 0, 1, 3, 0])
  assert.equal(tourStep(20, 0, 4, 3), 0)
})

test('the homepage replaces the interactive sample with the desktop tour', async () => {
  const home = await read('pages', 'HomePage.svelte')
  assert.doesNotMatch(home, /sample[- ]?(?:vault|search)|visitSample/i)
  assert.match(home, /<ProductTour/)
  assert.match(home, /href="\/releases">Download for Windows and Linux/)
  assert.doesNotMatch(await read('site.css'), /sample-vault|hero-window/)
})

test('the website offers a keyhole at browser and home screen sizes', async () => {
  const icon = await readFile(new URL('../public/favicon.ico', import.meta.url))
  const touch = await readFile(new URL('../public/apple-touch-icon.png', import.meta.url))
  assert.equal(icon.readUInt16LE(2), 1)
  const sizes = Array.from({ length: icon.readUInt16LE(4) }, (_, index) => {
    const entry = 6 + index * 16
    const png = icon.readUInt32LE(entry + 12)
    assert.equal(icon.readUInt32BE(png + 16), icon[entry])
    assert.equal(icon.readUInt32BE(png + 20), icon[entry + 1])
    return icon[entry]
  })
  assert.deepEqual(sizes, [16, 24, 32, 48, 64])
  assert.equal(touch.readUInt32BE(16), 180)
  assert.equal(touch.readUInt32BE(20), 180)
})

test('desktop metadata and social previews use the app screenshot', async () => {
  const site = await read('Site.svelte')
  assert.doesNotMatch(site, /sample vault|social-card.png/)
  assert.match(site, /og:image".*vault-window.png/)
  const metadata = await read('lib', 'structured-data.ts')
  assert.match(metadata, /screenshot: `\$\{origin\}\/screenshots\/vault-window\.png`/)
  const screenshot = await readFile(new URL('../public/screenshots/vault-window.png', import.meta.url))
  assert.equal(screenshot.readUInt32BE(0), 0x89504e47)
})

test('desktop upgrades explain pairing, including mismatched codes and revocation', async () => {
  const pairing = guides.find(guide => guide.key === 'pair-browser')
  assert.ok(pairing)
  const steps = pairing.steps.join(' ')
  assert.match(steps, /Settings, choose Browser, then Pair\..*Within two minutes,.*Pair with desktop.*[Cc]ancel.*Codes match/)
  assert.match(pairing.note, /Disconnect every browser/)
  const releases = await read('pages', 'ReleasesPage.svelte')
  assert.match(releases, /0\.7\.5 or later[\s\S]*\/support#pair-browser">Pair each browser profile once[\s\S]*<h2>Downloads/)
  assert.match(await read('pages', 'PrivacyPage.svelte'), /pairing keys/)
})

test('the product tour has a light and dark capture of each desktop view', async () => {
  const tour = await read('ProductTour.svelte')
  for (const name of ['vault-window', 'shot-security', 'shot-activity', 'shot-backups']) {
    assert.ok(tour.includes(name), name)
    for (const theme of ['', '-dark']) {
      const file = new URL(`../public/screenshots/${name}${theme}.png`, import.meta.url)
      const png = await readFile(file)
      assert.equal(png.readUInt32BE(0), 0x89504e47)
      const avif = await readFile(new URL(file.href.replace(/\.png$/, '.avif')))
      assert.equal(avif.toString('ascii', 4, 12), 'ftypavif')
    }
  }
})

test('browser setup covers the published package and a locked or closed desktop', async () => {
  const { pairedExtensionUrl } = await import('../src/lib/source-links.ts')
  assert.equal(pairedExtensionUrl, 'https://github.com/usesesame/sesame-browser-extension/releases/tag/v0.7.0')
  const install = guides.find(guide => guide.key === 'install-extension')
  assert.ok(install)
  assert.equal(install.next, 'pair-browser')
  assert.match(install.summary, /Chrome Web Store if it lists 0\.7\.0\./)
  const browser = supportGroups.find(group => group.key === 'browser')
  for (const guide of browser.guides) {
    const text = [guide.title, guide.summary, ...guide.steps, guide.note].join(' ')
    for (const [, version] of text.matchAll(/\bv?(\d+\.\d+\.\d+)\b/gi)) {
      assert.ok(['0.7.0', '0.10.0'].includes(version), `${guide.key} mentions ${version}`)
    }
  }
  assert.match(install.steps.join(' '), /sesame-extension-0\.7\.0-chromium\.zip.*Developer mode.*Load unpacked/)
  assert.match(install.note, /close the browser.*same folder.*same profile/i)
  assert.match(install.note, /The store updates automatically\./)
  assert.match(install.note, /On the extensions page, choose Reload next to Sesame\./)
  const pairing = guides.find(guide => guide.key === 'pair-browser')
  assert.equal(pairing.next, 'login-button')
  const button = guides.find(guide => guide.key === pairing.next)
  assert.equal(button.summary, 'The button is optional. You can fill from the toolbar without website access.')
  assert.match(button.steps.join(' '), /Show Sesame on websites.*all HTTPS sites.*Resume/)
  const fill = guides.find(guide => guide.key === 'nothing-fills')
  assert.match(fill.note, /Alt\+Shift\+L.*leaving the page cancels.*Back.*fill again/i)
  assert.match(fill.steps.join(' '), /Open Sesame and fill login.*Unlock and fill login.*Unlock within a minute\..*check the site.*approve/i)
})

test('recovery distinguishes unlocking this computer from resetting the master password', async () => {
  const guide = guides.find(guide => guide.key === 'forgot-master-password')
  const steps = guide.steps.join(' ')
  assert.match(steps, /Forgot your password\?.*Use master password.*newest recovery kit.*Unlock/)
  assert.match(steps, /Settings.*Lock and password.*Change.*Master password.*current password blank.*kit again.*new master password.*new recovery kit/)
  const security = await read('pages', 'SecurityPage.svelte')
  assert.match(guide.note, /We cannot reset your master password for you\./)
  assert.match(security, /We cannot open it or reset your master password for you\./)
  const scenario = security.split('You forget your master password')[1].split('</details>')[0]
  for (const note of [guide.note, scenario]) {
    assert.match(note, /PIN or Windows Hello.*computer where you set/)
    assert.doesNotMatch(note, /nobody can open/i)
  }
  assert.match(security, /Earlier backups.*password or recovery kit.*when you saved them/)
  assert.doesNotMatch(security, /open any copy/)
})

test('support guides use the shared anchor clearance below the two row header', async () => {
  const css = await read('site.css')
  assert.match(css, /@media \(max-width: 66rem\)\s*\{\s*\[id\]\s*\{\s*scroll-margin-top: 136px/)
  assert.doesNotMatch(css, /\.guide\s*\{[^}]*scroll-margin-top/)
})

test('both systems offer the same release, and every download names it', async () => {
  const files = [await read('lib', 'latest-release.json'), await read('lib', 'latest-release-linux.json')].map(text => JSON.parse(text))
  const { version } = files[0]
  const artifacts = files.flatMap(file => file.artifacts)
  assert.equal(artifacts.length, 4)
  assert.equal(new Set(artifacts.map(artifact => artifact.sha256)).size, 4)
  for (const file of files) {
    assert.equal(file.version, version, file.platform)
    assert.ok(file.releaseNotesUrl.endsWith(`/v${version}`), file.platform)
    assert.ok(file.artifacts.some(artifact => artifact.url === file.url && artifact.sha256 === file.sha256), file.platform)
  }
  for (const { name, url } of artifacts) {
    assert.match(name, new RegExp(`^Sesame[-_]${version.replaceAll('.', '\\.')}[-_]`))
    assert.ok(url.endsWith(`/v${version}/${name}`), name)
  }
})

test('the changelog lists the current desktop release first and describes every version', async () => {
  const versions = JSON.parse(await read('lib', 'release-history.json'))
  const latest = JSON.parse(await read('lib', 'latest-release.json'))
  assert.equal(versions[0].version, latest.version)
  const published = [
    '0.9.0', '0.8.2', '0.8.1', '0.8.0', '0.7.1', '0.7.0', '0.6.0', '0.5.3', '0.5.2', '0.5.1', '0.4.3', '0.4.1',
    '0.3.0', '0.2.5', '0.2.4', '0.2.3', '0.2.2', '0.2.1', '0.2.0', '0.1.1', '0.1.0',
  ]
  assert.deepEqual(versions.slice(-published.length).map(entry => entry.version), published)
  const { compareReleaseVersions } = await import('../src/lib/release-summary.ts')
  for (const [index, entry] of versions.entries()) {
    assert.match(entry.version, /^\d+\.\d+\.\d+$/)
    assert.match(entry.publishedAt, /^\d{4}-\d{2}-\d{2}$/)
    if (index) {
      const previous = versions[index - 1]
      assert.ok(previous.publishedAt >= entry.publishedAt)
      assert.equal(compareReleaseVersions(previous.version, entry.version), 1, entry.version)
    }
    assert.ok(entry.title?.trim(), entry.version)
    assert.ok(entry.changes.length && entry.changes.every(line => /[.!]$/.test(line.trim())), entry.version)
  }
  for (const page of ['HomePage', 'ReleasesPage']) {
    assert.match(await read('pages', page + '.svelte'), /<Changelog\b/)
  }
})

test('the landing page keeps the source links without the commit caption', async () => {
  const home = await read('pages', 'HomePage.svelte')
  assert.match(home, /The Android app is coming to an android near you!/)
  assert.match(await read('pages', 'SupportPage.svelte'), /The Android app is coming to an android near you!/)
  assert.doesNotMatch(home, /Delete the file once|Sesame imports only logins|Exports can contain readable passwords/)
  const instructions = guides.find(guide => guide.key === 'import-missing').steps.join(' ')
  assert.match(instructions, /Bitwarden.*JSON instead of CSV.*Delete the export file/)
  assert.match(home, /<SourceExcerpt /)
  assert.doesNotMatch(home, /Read the exact lines|import-card|closed testing/)
  assert.match(home, /href="\/releases#changelog"/)
})

test('the import guide matches desktop formats and serves every logo locally without file controls', async () => {
  const { importGroups } = await import('../src/lib/import-sources.ts')
  const sources = importGroups.flatMap(group => group.sources)
  assert.deepEqual(importGroups.map(group => group.sources.length), [8, 6, 3])
  assert.equal(new Set(sources.map(source => source.name)).size, sources.length)
  for (const source of sources) {
    const expected = { Bitwarden: 'JSON or CSV', Aegis: 'JSON', '2FAS': 'JSON', 'otpauth links': 'Text' }[source.name] ?? 'CSV'
    assert.equal(source.format, expected, source.name)
    if (source.format === 'Text') continue
    assert.match(source.logo, /^[a-z0-9]+\.(?:png|svg|ico|jpg)$/)
    assert.ok((await readFile(new URL('../public/imports/' + source.logo, import.meta.url))).length)
  }
  const preview = await read('ImportGuide.svelte')
  assert.doesNotMatch(preview, /<input|<form|FileReader|fetch\(/)
  assert.doesNotMatch(preview, /scrollIntoView|https?:\/\//)
  assert.match(preview, /<dl>/)
  assert.match(preview, /aria-pressed=/)
  assert.match(preview, /View as list/)
  assert.match(preview, /role="toolbar"/)
  assert.match(preview, /onkeydown=\{browse\}/)
  assert.doesNotMatch(preview, /<img[^>]+(?:onerror|onload|use:)/)
  const emblem = await readFile(new URL('../public/imports/sesame.webp', import.meta.url))
  assert.equal(emblem.toString('ascii', 8, 12), 'WEBP')
  assert.match(preview, /onfocus=/)
  assert.match(preview, /aria-label=.*source.format/)
  assert.match(preview, /\{source\.name\}/)
  assert.match(preview, /\{source\.format\}/)
})

test('the hero loads the local lock and keeps decorative motion out of the page', async () => {
  const home = await read('pages', 'HomePage.svelte')
  const hero = home.slice(home.indexOf('<section id="intro"'), home.indexOf('<ProductTour'))
  assert.match(await read('VaultLock.svelte'), /src="\/sesame-lock.webp"/)
  const lock = await readFile(new URL('../public/sesame-lock.webp', import.meta.url))
  assert.equal(lock.toString('ascii', 8, 12), 'WEBP')
  assert.doesNotMatch(hero, /<svg|valley\.webp/)
  assert.doesNotMatch(hero, /free-underline/)
  assert.doesNotMatch(await read('site.css'), /\[data-build|@keyframes rise|@keyframes line-in/)
})

test('the recovery warning and steps share one expanding region', async () => {
  const support = await read('pages', 'SupportPage.svelte')
  assert.match(support, /<div class="guide-answer">[\s\S]*?class="guide-steps"[\s\S]*?class="guide-note"[\s\S]*?<\/div>\s*<\/details>/)
  const css = await read('site.css')
  assert.match(css, /\.guide-answer \{[^}]*padding-bottom:/)
  assert.doesNotMatch(css, /\.guide > :last-child|\.guide\[open\] > :not\(summary\)/)
})

test('scrolling opens the lock without requiring a pointer gesture', async () => {
  const home = await read('pages', 'HomePage.svelte')
  assert.match(home, /<VaultLock\b/)
  assert.doesNotMatch(home, /See how it works|setSample|Unlock the sample vault/)
  const control = await read('VaultLock.svelte')
  assert.doesNotMatch(control, /onpointer|<button|Drag /)
  assert.match(home, /prefers-reduced-motion: reduce/)
  assert.match(home, /addEventListener\('scroll'/)
  for (const asset of ['sesame-turn.webp', 'sesame-open.webp']) {
    assert.ok(control.includes(asset))
    const frames = await readFile(new URL('../public/' + asset, import.meta.url))
    assert.equal(frames.toString('ascii', 8, 12), 'WEBP')
  }
})

test('the scroll position drives the lock in either direction without overshooting', async () => {
  const { scrollFrame, lockFrame } = await import('../src/lib/lock-frames.ts')
  assert.deepEqual([-50, 0, 100, 230, 460, 580, 230, 100, 0].map(y => scrollFrame(y, 460)),
    [0, 0, 10, 23, 46, 46, 23, 10, 0])
  assert.equal(scrollFrame(90, 0), 0)
  assert.deepEqual(lockFrame(0), { cylinder: null, shackle: null })
  assert.equal(lockFrame(16).shackle, null)
  assert.ok(lockFrame(17).shackle)
  assert.equal(lockFrame(23).cylinder, lockFrame(46).cylinder)
  assert.deepEqual(lockFrame(46), { cylinder: '100% 100%', shackle: '100% 100%' })
  const poses = Array.from({ length: 47 }, (_, i) => lockFrame(i))
  assert.equal(new Set(poses.map(pose => JSON.stringify(pose))).size, 47)
})

test('the lock follows a large wheel step, reverses and settles without overshooting', async () => {
  const { approachFrame } = await import('../src/lib/lock-frames.ts')
  const step = approachFrame(0, 18, 16)
  assert.ok(step > 0 && step < 18)
  assert.ok(approachFrame(step, 0, 16) < step)
  assert.equal(approachFrame(0, 1, 16), 1)
  assert.equal(approachFrame(46, 0, 1000), 0)
  let frame = 0
  for (let i = 0; i < 10; i++) frame = approachFrame(frame, 46, 16)
  assert.equal(frame, 46)
})

test('the landing page animates selection without delaying controls or requiring motion', async () => {
  const home = await read('pages', 'HomePage.svelte')
  assert.match(home, /use:followSelection/)
  const css = await read('site.css')
  const motion = css.slice(css.indexOf('@media (prefers-reduced-motion: no-preference)'), css.lastIndexOf('@media (prefers-reduced-motion: reduce)'))
  assert.match(motion, /animation-timeline: view/)
  assert.doesNotMatch(motion, /infinite|\.import-guide img/)
})

test('desktop previews have a link fallback and a keyboard-dismissable full image', async () => {
  const preview = await read('ProductPreview.svelte')
  assert.match(preview, /href=\{.*screenshots/)
  assert.match(preview, /aria-haspopup="dialog"/)
  assert.match(preview, /showModal\(\)/)
  assert.match(preview, /prefersReducedMotion\.current/)
  assert.match(preview, /oncancel=/)
})

test('reduced motion skips the extra frames', async () => {
  const lock = await read('VaultLock.svelte')
  assert.ok(lock.indexOf('if (prefersReducedMotion.current') >= 0)
  assert.ok(lock.indexOf('if (prefersReducedMotion.current') < lock.indexOf('new Image()'))
})

test('landing chapters center short content and keep tall content readable in both directions', async () => {
  const { chapterStops } = await import('../src/lib/landing-flow.ts')
  assert.deepEqual(chapterStops(1200, 400, 0), [])
  assert.deepEqual(chapterStops(1200, 400, 800), [1000])
  const stops = chapterStops(1200, 2200, 800)
  assert.equal(stops[0], 1200)
  assert.equal(stops.at(-1), 2600)
  assert.ok(stops.every((y, i) => !i || (y > stops[i - 1] && y - stops[i - 1] < 800)))
  assert.deepEqual(chapterStops(1200, 825, 800), [1200])
  assert.deepEqual(chapterStops(1200, 890, 800), [1200, 1290])
})

test('keyboard paging selects the next landing step in either direction', async () => {
  const { nextStop } = await import('../src/lib/landing-flow.ts')
  const stops = [0, 700, 1100, 1500, 2200]
  assert.equal(nextStop(stops, 540, 1), 700)
  assert.equal(nextStop(stops, 701, 1), 1100)
  assert.equal(nextStop(stops, 901, -1), 700)
  assert.equal(nextStop(stops, 899, -1), 700)
  assert.equal(nextStop(stops, 1100, 1), 1500)
  assert.equal(nextStop(stops, 1100, -1), 700)
  assert.equal(nextStop(stops, 0, -1), undefined)
  assert.equal(nextStop(stops, 2200, 1), undefined)
})

test('security keeps published anchors and gives readers the audit caveat before technical evidence', async () => {
  const page = await read('pages', 'SecurityPage.svelte')
  for (const id of ['short', 'parts', 'code', 'what-if', 'limits', 'details', 'unfinished', 'report']) {
    assert.equal(page.split('id="' + id + '"').length, 2, id)
  }
  assert.match(page.slice(0, page.indexOf('</h1>') + 700), /independent (security )?audit/)
  assert.ok(page.indexOf('id="what-if"') < page.indexOf('id="code"'))
  assert.match(page.slice(page.indexOf('id="report"')), /href=\{securityPolicyUrl\}/)
})

test('security keeps each claim and its source together in a native disclosure', async () => {
  const page = await read('pages', 'SecurityPage.svelte')
  const loop = page.match(/\{#each principles as principle[\s\S]+?<\/details>/)?.[0] ?? ''
  assert.match(loop, /<details[\s\S]+<summary>[\s\S]+principle.title[\s\S]+<\/summary>/)
  assert.match(loop, /principle.excerpts as excerpt[\s\S]+<SourceExcerpt/)
  assert.doesNotMatch(page, /excerptCommitUrl|exact lines from commit/)
})

test('support search includes short answers without a second FAQ', async () => {
  const support = await read('pages', 'SupportPage.svelte')
  assert.doesNotMatch(support, /Common questions|support-faq|<FaqItem/)
  const { searchSupport } = await import('../src/lib/support-guides.ts')
  const references = {
    install: [{ text: 'The Android app is coming to an android near you!', href: '/roadmap', label: 'Mobile plans' }],
  }
  const android = searchSupport('  ANDROID mobile  ', references)
  assert.equal(android.length, 1)
  assert.deepEqual(android[0].references, references.install)
  assert.equal(android[0].guides.length, 0)
  const either = searchSupport('Is there a mobile app or browser extension?', references)
  assert.deepEqual(either.find(group => group.key === 'install').references, references.install)
  assert.ok(either.find(group => group.key === 'browser').guides.length > 0)
  assert.equal(searchSupport('  ', references).flatMap(group => group.guides).length, guides.length)
  assert.deepEqual(searchSupport('unmatchedword', references), [])
  assert.equal(searchSupport('master password stopped working', references)[0].guides[0].key, 'pin-or-hello')
})

test('support FAQ metadata comes from visible guide questions', async () => {
  const graph = (await read('lib', 'structured-data.ts')).split('export function supportFaqPage')[1]
  assert.match(graph, /supportGroups/)
  assert.doesNotMatch(graph, /Can I download Sesame now|What can I import/)
  assert.ok(guides.filter(guide => guide.title.endsWith('?')).length >= 3)
})

test('accordions start promptly and still respect reduced motion', async () => {
  const css = await read('site.css')
  for (const property of ['transform', 'grid-template-rows', 'block-size']) {
    assert.ok(css.includes(property + ' var(--t-fast) var(--ease-out)'), property)
  }
  assert.match(css, /prefers-reduced-motion: reduce[^}]*\.faq-answer, \.guide::details-content \{ transition-property: none;/)
})

test('changing pages does not fade with reduced motion', async () => {
  const css = await read('site.css')
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*@view-transition \{ navigation: none; \}/)
})

test('support shows links by default and answers only for matching searches', async () => {
  const { searchSupport } = await import('../src/lib/support-guides.ts')
  const reference = { label: 'Vault security', href: '/security', text: 'Your vault is on your computer.', keywords: 'independent audit' }
  const references = { unlock: [reference] }
  for (const query of ['', '  ']) {
    assert.deepEqual(searchSupport(query, references)[0].references, [{ label: reference.label, href: reference.href }])
  }
  assert.equal(searchSupport('Has Sesame had an independent audit?', references)[0].references[0].text, reference.text)
  assert.equal(searchSupport('computer', references)[0].references[0].href, reference.href)
  const support = await read('pages', 'SupportPage.svelte')
  assert.doesNotMatch(support, /has not had an independent|specific issue/)
  assert.match(support, /<div class="guide-answer">\s*<p class="guide-summary">/)
})

test('the changelog cutoff excludes the chosen version and preserves all releases on reset', async () => {
  const { releasesSince } = await import('../src/lib/release-summary.ts')
  const history = JSON.parse(await read('lib', 'release-history.json'))
  const original = structuredClone(history)
  assert.deepEqual(releasesSince(history, history[0].version), [])
  assert.deepEqual(releasesSince(history, history[2].version), original.slice(0, 2))
  assert.deepEqual(releasesSince(history, history.at(-1).version), original.slice(0, -1))
  assert.deepEqual(releasesSince(history, 'unknown'), original)
  assert.deepEqual(releasesSince(history, ''), original)
  assert.deepEqual(releasesSince([], ''), [])
})

test('the full notes cover every version and use only formatting the page can show', async () => {
  const history = JSON.parse(await read('lib', 'release-history.json'))
  const notes = JSON.parse(await read('lib', 'release-notes.json'))
  assert.deepEqual(Object.keys(notes), history.map(entry => entry.version))
  const { noteParts } = await import('../src/lib/release-notes.ts')
  for (const [version, groups] of Object.entries(notes)) {
    const texts = groups.flatMap(group => group.blocks).flatMap(block => block.kind === 'list' ? block.items : [block.text])
    assert.ok(texts.length, version)
    for (const text of texts) {
      assert.ok(noteParts(text).every(part => part.kind === 'code' || !/\*\*|`|\]\(/.test(part.text)), `${version}: ${text}`)
    }
  }
})

test('only the releases page downloads the full notes', async () => {
  const main = await read('main.ts')
  assert.match(main, /^if \(.*key === 'releases'\) await loadReleaseNotes\(\)\nif \(target\.hasChildNodes\(\)\) hydrate\(/m)
  assert.doesNotMatch(await read('Changelog.svelte') + main, /release-notes\.json/)
})

test('release notes keep bold text, code and secure links and leave anything else as text', async () => {
  const { noteParts } = await import('../src/lib/release-notes.ts')
  assert.deepEqual(noteParts('**New!** Read `FORMAT.md` or [ask us](https://example.com/issues).'), [
    { kind: 'strong', text: 'New!' },
    { kind: 'text', text: ' Read ' },
    { kind: 'code', text: 'FORMAT.md' },
    { kind: 'text', text: ' or ' },
    { kind: 'link', text: 'ask us', href: 'https://example.com/issues' },
    { kind: 'text', text: '.' },
  ])
  for (const text of ['[run](javascript:alert(1))', '[open](http://example.com)', '<b>plain</b>', '2 * 3 ** 4']) {
    assert.deepEqual(noteParts(text), [{ kind: 'text', text }])
  }
  assert.deepEqual(noteParts(''), [])
})

test('the changelog reader keeps every line and refuses what it cannot show', async () => {
  const { parseChangelog } = await import('./parse-changelog.mjs')
  const changelog = [
    '# Changelog', '', 'About this file.', '',
    '## 2.0.0', '', '**A title**', '', 'An intro on', 'two lines.', '', '### Setup', '', '1. First step', '   goes on.', '2. Second step.', '',
    '## 1.1.0', '', '- One change', '  goes on.', '- Another.', '', 'A closing line.', '',
    '## 1.0.1', '', 'Never published.', '', '### Sync', '', '- Faster.', '',
    '## 1.0.0', '', '- First.', '',
  ].join('\n')
  assert.deepEqual(parseChangelog(changelog, ['2.0.0', '1.1.0', '1.0.0']), {
    '2.0.0': [
      { blocks: [{ kind: 'text', text: 'An intro on two lines.' }] },
      { heading: 'Setup', blocks: [{ kind: 'list', ordered: true, items: ['First step goes on.', 'Second step.'] }] },
    ],
    '1.1.0': [
      { blocks: [{ kind: 'list', ordered: false, items: ['One change goes on.', 'Another.'] }, { kind: 'text', text: 'A closing line.' }] },
      { heading: '1.0.1', blocks: [{ kind: 'text', text: 'Never published.' }] },
      { heading: 'Sync in 1.0.1', blocks: [{ kind: 'list', ordered: false, items: ['Faster.'] }] },
    ],
    '1.0.0': [{ blocks: [{ kind: 'list', ordered: false, items: ['First.'] }] }],
  })
  assert.throws(() => parseChangelog(changelog, ['3.0.0']), /no section for 3\.0\.0/)
  for (const body of ['', '\n**Only a title**\n', '\n### Fixed\n', '\n### Fixed\n\n### Added\n\n- One.\n']) {
    assert.throws(() => parseChangelog(`## 1.0.0\n${body}`, ['1.0.0']), /empty section in 1\.0\.0/, body)
  }
  assert.throws(() => parseChangelog('## 1.1.0\n\n- One.\n\n## 1.0.1\n\n### Fixed\n', ['1.1.0']), /empty section in 1\.0\.1/)
  for (const line of ['#### Deeper', '| a | b |', '```', '~~~text', '  ```js', '- ~~~', '- ```js', '1. ```', '-', '-   ', '2.', '<img src=x>', '![a](https://example.com/a.png)', '> quote', '* star']) {
    assert.throws(() => parseChangelog(`## 1.0.0\n\n${line}\n`, ['1.0.0']), /cannot show/, line)
  }
  assert.throws(() => parseChangelog('## 1.0.0\n\n- one\n  - nested\n', ['1.0.0']), /cannot show/)
})

test('homepage headlines link to the matching entry in the full changelog', async () => {
  const log = await read('Changelog.svelte')
  assert.ok(log.includes('/releases#version-${entry.version}'))
  assert.ok(log.includes('id={`version-${entry.version}`}'))
  assert.match(log, /releasesSince\(history,/)
})

test('the hero introduces both words, the lock, copy, action and note once with motion enabled', async () => {
  const css = await read('site.css')
  const entrance = css.split('@media (prefers-reduced-motion: no-preference) {').find(block => block.includes('@keyframes lock-settle'))
  assert.ok(entrance)
  for (const selector of ['.hero h1 > span:first-child', '.hero h1 > span:last-child', '.hero h1 > .mechanism', '.hero .intro', '.hero .hero-actions', '.hero .hero-caveat']) {
    const rule = entrance.split(selector + ' {')[1]?.split('}')[0]
    assert.match(rule, /animation:/, selector)
    assert.doesNotMatch(rule, /infinite|box-shadow|pointer-events/)
  }
  assert.match(entrance, /\.hero \.invitation:focus-within/)
})

test('the lock entrance advances through its own sheet then hands back the closed pose', async () => {
  const { entranceFrame } = await import('../src/lib/lock-frames.ts')
  assert.equal(entranceFrame(0), '0% 0%')
  assert.equal(entranceFrame(100), '0% 25%')
  assert.equal(entranceFrame(499), '100% 100%')
  for (const elapsed of [-1, 500, 3000, NaN, Infinity]) assert.equal(entranceFrame(elapsed), null)
  const frames = Array.from({length: 500}, (_, i) => entranceFrame(i))
  assert.equal(new Set(frames).size, 30)
  const sheet = await readFile(new URL('../public/sesame-arrival.webp', import.meta.url))
  assert.equal(sheet.toString('ascii', 8, 12), 'WEBP')
  assert.ok(sheet.length < 500_000)
})

test('the import orbit keeps evenly spaced sources on each track and distinguishes taps from drags', async () => {
  const { orbitAngle, dragAngle } = await import('../src/lib/import-orbit.ts')
  for (const count of [8, 9]) {
    const angles = Array.from({ length: count }, (_, index) => orbitAngle(index, count))
    assert.equal(new Set(angles).size, count)
    assert.equal(angles[1] - angles[0], 360 / count)
  }
  assert.equal(dragAngle(5, 400), 0)
  assert.equal(dragAngle(-4, 400), 0)
  assert.equal(dragAngle(80, 0), 0)
  assert.equal(dragAngle(200, 400), 90)
  assert.equal(dragAngle(-200, 400), -90)
})

test('links to desktop packages respond to keyboard focus and hover without shifting labels', async () => {
  const css = await read('site.css')
  assert.match(css, /\.platform-list > li > a:is\(:hover, :focus-visible\)::before/)
  assert.doesNotMatch(css, /platform-list[^{}]+strong [^{]*\{[^}]*translate:/)
  assert.match(await read('pages','HomePage.svelte'), /href="\/releases#windows"[\s\S]*href="\/releases#linux"/)
  assert.match(await read('pages','ReleasesPage.svelte'), /id=\{group.platform\}/)
})

test('the privacy page explains Mail, every period and every company, and drops the claims that were wrong', async () => {
  const privacy = await read('pages', 'PrivacyPage.svelte')
  const part = (id, next) => {
    const start = privacy.indexOf(`<div id="${id}">`)
    const end = privacy.indexOf(`<div id="${next}">`)
    assert.ok(start > 0 && start < end, `${id} comes before ${next}`)
    return privacy.slice(start, end)
  }
  assert.match(part('controller', 'data'), /runs Sesame and the website at \{siteHost\}, and is the data controller for your website account, hosted Sync and Sesame Mail/)
  const data = part('data', 'mail')
  assert.match(data, /username or email address, a recovery email if you add one/)
  assert.match(data, /name, app version, system and last use of each desktop/)
  assert.match(data, /A diagnostics report, only when you send one/)
  const mail = part('mail', 'extension')
  assert.match(mail, /the server can read it while sending it/)
  assert.match(mail, /Mail encrypts the copy in your Sent folder/)
  assert.match(mail, /We never receive the passphrase/)
  const retention = part('retention', 'companies')
  for (const period of [/90 days without use/, /deleted after 30 days, or after 7 days when no account sent them/, /deleted 90 days after they close/, /closes after 14 days, and any other closes after 60 days/, /stay for 180 days/, /Trash is emptied after 30 days/, /log<\/strong> is deleted after 90 days/, /14 newest/, /within 92 days/, /backup before each server update\. We delete those after 90 days, except the three newest and any we still need to undo an update\./]) {
    assert.match(retention, period)
  }
  const companies = part('companies', 'transfers')
  for (const name of ['Hetzner Online GmbH', 'Backblaze, Inc.', 'Cloudflare, Inc.', 'Spamhaus', 'SpamCop', 'Barracuda', 'Mailspike', 'Validity', 'SpamEatingMonkey', 'VirusFree', 'blocklist.de', 'DNSWL', 'SURBL', 'URIBL', 'MSBL']) {
    assert.ok(companies.includes(name), name)
  }
  assert.match(part('delete', 'contact'), /your messages, addresses and keys are deleted too, normally within a day/)
  for (const wrong of [/no others/, /no automatic expiry/, /until you ask us to delete it/, /forwards mail/, /doesn't delete messages stored in Sesame Mail/]) {
    assert.doesNotMatch(privacy, wrong)
  }
})

test('the terms and the privacy policy name who runs Sesame with a postal address, and a build without one stops', async () => {
  for (const page of ['TermsPage.svelte', 'PrivacyPage.svelte']) {
    const text = await read('pages', page)
    assert.match(text, /Domantas Rutkauskas runs [^\n]*The postal address is \{operatorAddress\}\./, page)
    assert.match(text, /\{privacyEmail\}<\/a>/, page)
  }
  assert.equal((await loadRuntimeConfig({})).operatorAddress, 'Example Street 1, 00000 Example City')
  for (const value of ['', '  ', 'Example Street 1\n00000 Example City']) {
    await assert.rejects(loadRuntimeConfig({ DEV: false, VITE_SESAME_OPERATOR_ADDRESS: value }), /VITE_SESAME_OPERATOR_ADDRESS must be/, value)
  }
})

test('the repository holds only the invented postal address', async () => {
  const invented = 'Example Street 1, 00000 Example City'
  for (const file of ['.env.example', '.github/workflows/ci.yml']) {
    const text = await readFile(new URL(`../${file}`, import.meta.url), 'utf8')
    const addresses = [...text.matchAll(/VITE_SESAME_OPERATOR_ADDRESS\s*[:=]\s*(.*)/g)].map(([, address]) => address.trim())
    assert.deepEqual(addresses, [invented], file)
  }
  assert.equal((await loadRuntimeConfig({ DEV: true, VITE_SESAME_OPERATOR_ADDRESS: '' })).operatorAddress, invented)
})

test('the terms and the privacy policy show the current version and its date', async () => {
  const legal = await read('lib', 'legal.ts')
  assert.match(legal, /LEGAL_VERSION = '2027-01-02'/)
  assert.match(legal, /LEGAL_UPDATED = '2 January 2027'/)
  for (const page of ['TermsPage.svelte', 'PrivacyPage.svelte']) {
    assert.equal((await read('pages', page)).match(/Version \{LEGAL_VERSION\} · Updated \{LEGAL_UPDATED\}/g)?.length, 2, page)
  }
})

test('the terms say how to report and complain, when an account is restricted, and which law and court apply', async () => {
  const terms = await read('pages', 'TermsPage.svelte')
  for (const id of ['operator', 'accept', 'beta', 'accounts', 'services', 'restrictions', 'complaints', 'licence', 'liability', 'changes', 'law']) {
    assert.ok(terms.includes(`href="#${id}"`) && terms.includes(`<div id="${id}">`), id)
  }
  for (const promise of [/at least 14 to create an account/, /with the reason and how to disagree/, /pause your outgoing mail when you send too much at once, when too many messages go to addresses that don't exist, or when people report your mail as spam/, /A person always decides before an account is suspended/, /at most 48 hours later/, /extend it by up to 30 days at a time/, /answers within 14 days, for free/, /You can go to court at any time/, /gross negligence/, /at least 30 days before it applies/, /Lithuanian law applies/, /only in the country where you live/]) {
    assert.match(terms, promise)
  }
  assert.doesNotMatch(terms, /every other restriction/)
  const complaints = terms.slice(terms.indexOf('<div id="complaints">'), terms.indexOf('<div id="licence">'))
  assert.match(complaints, /\{#if reportUrl\}with the <a href=\{reportUrl\}>report form<\/a> or by email to\{:else\}by email to\{\/if\} <a [^\n]*?>\{privacyEmail\}<\/a>\. A person reviews/)
  assert.match(complaints, /write to <a href="\/support">support<\/a> or <a [^\n]*?>\{privacyEmail\}<\/a> and say/)
})

test('the privacy policy says what hosted Sync stores and for how long, the age limit, and where to complain', async () => {
  const privacy = await read('pages', 'PrivacyPage.svelte')
  for (const fact of [/Up to two encrypted copies of your vault/, /<li>Each device's public keys, the time it was added, and its name in encrypted form\.<\/li>/, /A copy of the vault key for each device that still has to receive it, which only that device can open\. We keep it until the device confirms that it has the key, the key changes again, or the synced vault is deleted\./, /Only a device that is already in Sync can let a new one in/, /up to 10,000 change records/, /how many devices you have, when they sync and how large the encrypted vault is/, /A synced vault<\/strong> stays until you delete it, delete your account, or the last device leaves Sync/, /After a device is removed or leaves, or you change the vault key, the next upload deletes all older copies/, /When the last device leaves Sync, the whole synced vault is deleted/, /Mail addresses on Sesame's own domains<\/strong> are never given to someone else, so we keep a hash of each claimed name for good\./, /doesn't cover addresses on a domain you bring yourself/, /at least 14 to create an account/, /State Data Protection Inspectorate/]) {
    assert.match(privacy, fact)
  }
  assert.equal(privacy.match(/copy of the vault key/g).length, 1)
})

test('the privacy and cookie pages say what two-step sign-in stores, that the server can read the secret, and for how long', async () => {
  const privacy = await read('pages', 'PrivacyPage.svelte')
  const data = privacy.slice(privacy.indexOf('<div id="data">'), privacy.indexOf('<div id="mail">'))
  assert.match(data, /the secret you share with your authenticator app/)
  assert.match(data, /our server has the key/)
  assert.match(data, /A hash of your recovery code/)
  const retention = privacy.slice(privacy.indexOf('<div id="retention">'), privacy.indexOf('<div id="companies">'))
  assert.match(retention, /Two-step sign-in data<\/strong> is deleted when you turn it off/)
  assert.match(await read('pages', 'CookiesPage.svelte'), /<code>sesame_second_step<\/code>[^\n]*Up to 10 minutes/)
})
