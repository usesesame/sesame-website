import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

import { supportGroups } from '../src/lib/support-guides.ts'

const guides = supportGroups.flatMap(group => group.guides)
const read = (...parts) => readFile(new URL(`../src/${parts.join('/')}`, import.meta.url), 'utf8')

test('a keydown that a control already handled does not cancel a glide', async () => {
  const glide = await read('lib', 'glide.ts')
  assert.match(glide, /if \(!event\.defaultPrevented\) stopGlide\(\)/)
  assert.doesNotMatch(glide, /addEventListener\('keydown', stopGlide\)/)
})

test('a keyboard section jump moves focus to the section', async () => {
  const home = await read('pages', 'HomePage.svelte')
  assert.match(home, /event\.detail === 0[\s\S]{0,120}target\.focus\(\{ preventScroll: true \}\)/)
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
  assert.match(section, /choose Remove device/)
  assert.match(section, /choose Delete account on the Overview page, enter your password and type DELETE/)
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
  assert.match(code('approval-delay'), /APPROVAL_SETTLE_MS = 750\b/)
  assert.match(code('approval-settle'), /APPROVAL_SETTLE_MS/)
  assert.match(principles, /first 5 characters/)
  assert.match(code('breach-prefix'), /SHA1_PREFIX_CHARS: usize = 5;/)
  assert.match(code('breach-range'), /split_at\(SHA1_PREFIX_CHARS\)/)
  assert.match(principles, /after 30 seconds unless you choose 10 or 60/)
  assert.match(code('clipboard-clear'), /clipboardClearOptions = \[10, 30, 60\]/)
  assert.match(code('clipboard-clear'), /DEFAULT_CLIPBOARD_CLEAR_SECONDS = 30\b/)
  assert.doesNotMatch(code('search-fields').split('TaggedItem::Identity')[0], /password/i)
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

test('the pricing page shows cents in the yearly price and the saving', async () => {
  const pricing = await read('pages', 'PricingPage.svelte')
  assert.match(pricing, /or \{euros\(Number\(plan\.annualPrice\)\)\} a year/)
  assert.match(pricing, /which saves \{euros\(annualSaving\(plan\)\)\}/)
  assert.doesNotMatch(pricing, /toFixed\(0\)/)
})

test('the pricing page offers a download only while downloads are open and says payments are closed beside the Sync action', async () => {
  const pricing = await read('pages', 'PricingPage.svelte')
  assert.match(pricing, /\{#if facts\.publicDownload\}\s*<a class="button button-xl" href="\/releases">Download for Windows and Linux<\/a>/)
  assert.match(pricing, /Tell us you want Sync<\/a>\s*<p>You cannot pay for Sync yet, and telling us does not start a subscription\.<\/p>/)
})

test('the privacy page covers the Android app in its scope, its contents and its own section', async () => {
  const privacy = await read('pages', 'PrivacyPage.svelte')
  assert.match(privacy, /Applies to \{siteHost\}, the Sesame website account, the Sesame browser extension, and the Sesame Android app/)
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

test('the update guide points to About Sesame, where desktop 0.7.0 keeps Install and restart and Check now', async () => {
  const guides = await read('lib', 'support-guides.ts')
  assert.doesNotMatch(guides, /under Desktop updates/)
  assert.match(guides, /open Settings and choose About Sesame\. Choose Install and restart when an update is ready, or Check now to look for one/)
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
  assert.match(structured, /sameAs: \[sourceOrg, discordUrl\]/)
})

test('links to the private account portal carry rel=nofollow so crawlers do not index noindex portal routes', async () => {
  const site = await read('Site.svelte')
  assert.match(site, /href=\{signInUrl\} rel="nofollow"/)
  assert.match(site, /href=\{accountHomeUrl\} rel="nofollow"/)
  const support = await read('pages', 'SupportPage.svelte')
  assert.match(support, /href=\{requestUrl\} rel="nofollow"/)
  const pricing = await read('pages', 'PricingPage.svelte')
  assert.match(pricing, /href=\{syncInterestUrl\} rel="nofollow"/)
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
  assert.match(css, /\.hero-window \{[^}]*border: 0;/)
  assert.match(css, /\.plate-figure picture \{[^}]*border: 0;/)
  assert.match(css, /\.import-shot picture \{[^}]*border: 0;/)
  assert.doesNotMatch(css, /\.short-version \{[^}]*border-block:/)
  assert.doesNotMatch(css, /\.hardening-facts \{[^}]*border-bottom:/)
  assert.doesNotMatch(css, /\.document-copy ul\.plain-rows \{[^}]*border-bottom:/)
})

test('the sample keeps duplicate accounts distinct and searches all words in any order', async () => {
  const { sampleLogins, matchingLogins } = await import('../src/lib/sample-vault.ts')
  const accounts = matchingLogins(sampleLogins, 'Google', 'All items')
  assert.deepEqual(accounts.map(login => login.username), ['alex@home.test', 'alex@studio.test'])
  assert.deepEqual(matchingLogins(sampleLogins, '  STUDIO.test   google.com ', 'All items'), [accounts[1]])
  assert.deepEqual(matchingLogins(sampleLogins, 'Google studio', 'Personal'), [])
  assert.deepEqual(matchingLogins(sampleLogins, 'home.test', 'Work'), [])
  assert.deepEqual(matchingLogins(sampleLogins, 'work google', 'All items'), [accounts[1]])
  assert.deepEqual(matchingLogins(sampleLogins, '<script>', 'All items'), [])
})

test('the sample applies favourites to the current results without reordering or changing the originals', async () => {
  const { sampleLogins, matchingLogins } = await import('../src/lib/sample-vault.ts')
  const starred = matchingLogins(sampleLogins, '', 'Favourites')
  assert.deepEqual(starred.map(login => login.name), ['Figma', 'Google', 'GitHub'])
  const changed = sampleLogins.map(login => login === starred[1] ? { ...login, favourite: false } : login)
  assert.deepEqual(matchingLogins(changed, 'Google', 'Favourites'), [])
  assert.deepEqual(matchingLogins(sampleLogins, 'Google', 'Favourites'), [starred[1]])
  assert.deepEqual(matchingLogins(changed, ' ', 'All items'), changed)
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

test('desktop metadata uses the app screenshot even when the social card shows the website sample', async () => {
  const metadata = await read('lib', 'structured-data.ts')
  assert.match(metadata, /screenshot: `\$\{origin\}\/screenshots\/vault-window\.png`/)
  const screenshot = await readFile(new URL('../public/screenshots/vault-window.png', import.meta.url))
  assert.equal(screenshot.readUInt32BE(0), 0x89504e47)
})

test('desktop upgrades explain pairing, including mismatched codes and revocation', async () => {
  const pairing = guides.find(guide => guide.key === 'pair-browser')
  assert.ok(pairing)
  const steps = pairing.steps.join(' ')
  assert.match(steps, /Pair browser.*Within two minutes,.*Pair with desktop.*[Cc]ancel.*Codes match/)
  assert.match(pairing.note, /Disconnect all/)
  const releases = await read('pages', 'ReleasesPage.svelte')
  assert.match(releases, /0\.7\.5 or later[\s\S]*\/support#pair-browser">Pair each browser profile once[\s\S]*<h2>Downloads/)
  assert.match(await read('pages', 'PrivacyPage.svelte'), /pairing keys/)
})

test('the product tour has a light and dark capture of each desktop view', async () => {
  const home = await read('pages', 'HomePage.svelte')
  for (const name of ['vault-window', 'shot-security', 'shot-activity', 'shot-backups', 'import-card']) {
    assert.ok(home.includes(name), name)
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
  assert.equal(pairedExtensionUrl, 'https://github.com/usesesame/sesame-browser-extension/releases/tag/v0.5.3')
  const install = guides.find(guide => guide.key === 'install-extension')
  assert.ok(install)
  assert.equal(install.next, 'pair-browser')
  assert.match(install.summary, /Chrome Web Store if it lists 0\.5\.3\./)
  const browser = supportGroups.find(group => group.key === 'browser')
  for (const guide of browser.guides) {
    const text = [guide.title, guide.summary, ...guide.steps, guide.note].join(' ')
    for (const [, version] of text.matchAll(/\bv?(\d+\.\d+\.\d+)\b/gi)) {
      assert.ok(['0.5.3', '0.8.1'].includes(version), `${guide.key} mentions ${version}`)
    }
  }
  assert.match(install.steps.join(' '), /sesame-extension-0\.5\.3-chromium\.zip.*Developer mode.*Load unpacked/)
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
