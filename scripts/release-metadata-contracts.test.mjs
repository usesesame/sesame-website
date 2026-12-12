import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

import { isDownloadable, parseProductRelease } from '../src/lib/product-parse.ts'
import { cosignVersion, cosignWindowsSha256, cosignWindowsUrl, releaseIssuer, releaseSigner, verifierScriptPath, verifierScriptSha256 } from '../src/lib/release-verifier.ts'
import { compareReleaseVersions, refreshChannel, releaseSentence, summarizeRelease } from '../src/lib/release-summary.ts'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const read = (...parts) => readFileSync(join(root, ...parts), 'utf8')

const digest = (label) => createHash('sha256').update(label).digest('hex')
const now = new Date('2026-10-08T12:00:00Z')
const base = 'https://github.com/usesesame/example-app/releases'

const artifact = (overrides = {}) => ({
  name: 'Example_1.2.3_amd64.deb',
  format: 'deb',
  url: `${base}/download/v1.2.3/Example_1.2.3_amd64.deb`,
  sha256: digest('example deb'),
  signed: false,
  ...overrides,
})

const available = (overrides = {}) => ({
  channel: 'beta',
  platform: 'linux',
  available: true,
  version: '1.2.3',
  url: `${base}/download/v1.2.3/Example_1.2.3_amd64.AppImage`,
  sha256: digest('example appimage'),
  signed: false,
  message: 'This is a fictional build.',
  publishedAt: '2026-10-01T09:30:00.123456Z',
  releaseNotesUrl: `${base}/tag/v1.2.3`,
  artifacts: [artifact()],
  ...overrides,
})

const unavailable = (overrides = {}) => ({
  channel: 'beta',
  platform: 'linux',
  available: false,
  signed: false,
  message: 'No build has cleared the release gate.',
  ...overrides,
})

const without = (value, ...keys) => Object.fromEntries(Object.entries(value).filter(([key]) => !keys.includes(key)))
const parse = (value) => parseProductRelease(value, now)

test('a complete available release is accepted', () => {
  const release = parse(available())
  assert.ok(release)
  assert.equal(release.version, '1.2.3')
  assert.equal(isDownloadable(release), true)
})

test('an unavailable release with no files is accepted', () => {
  const release = parse(unavailable())
  assert.ok(release)
  assert.equal(isDownloadable(release), false)
})

for (const [label, publishedAt] of [
  ['text that is not a date', 'last Tuesday'],
  ['a date with no time', '2026-10-01'],
  ['a time with no zone', '2026-10-01T09:30:00'],
  ['a month that does not exist', '2026-13-01T09:30:00Z'],
  ['a day that does not exist', '2026-02-31T09:30:00Z'],
  ['an hour that does not exist', '2026-10-01T24:30:00Z'],
  ['a date more than a day in the future', '2026-12-01T09:30:00Z'],
  ['an empty string', ''],
]) {
  test(`a publication date that is ${label} is rejected`, () => {
    assert.equal(parse(available({ publishedAt })), null)
    assert.equal(parse(unavailable({ publishedAt })), null)
  })
}

test('a publication date with a zone offset is accepted', () => {
  assert.ok(parse(available({ publishedAt: '2026-10-01T11:30:00+02:00' })))
})

for (const [label, sha256] of [
  ['text that is not a digest', 'not-a-digest'],
  ['a digest that is too short', digest('short').slice(0, 63)],
  ['a digest that is too long', `${digest('long')}0`],
  ['a digest with upper case letters', digest('upper').toUpperCase()],
  ['a digest with non-hex letters', `g${digest('letters').slice(1)}`],
  ['an empty string', ''],
]) {
  test(`an artifact hash that is ${label} is rejected`, () => {
    assert.equal(parse(available({ artifacts: [artifact({ sha256 })] })), null)
  })
  test(`a release hash that is ${label} is rejected`, () => {
    assert.equal(parse(available({ sha256 })), null)
  })
}

test('an available release without a hash is rejected', () => {
  assert.equal(parse(available({ sha256: undefined })), null)
  assert.equal(parse(without(available(), 'sha256')), null)
})

test('an available release with only artifact hashes is rejected', () => {
  assert.equal(parse(without(available(), 'sha256')), null)
})

for (const field of ['version', 'url', 'publishedAt']) {
  test(`an available release without ${field} is rejected`, () => {
    assert.equal(parse(without(available(), field)), null)
  })
}

test('an available release with a blank version is rejected', () => {
  assert.equal(parse(available({ version: '   ' })), null)
})

test('an unavailable release that carries a hash is rejected', () => {
  assert.equal(parse(unavailable({ sha256: digest('example appimage') })), null)
})

test('an unavailable release that carries a download address or artifacts is rejected', () => {
  assert.equal(parse(unavailable({ url: `${base}/download/v1.2.3/Example.AppImage` })), null)
  assert.equal(parse(unavailable({ artifacts: [artifact()] })), null)
})

test('a release from a host other than GitHub is rejected', () => {
  assert.equal(parse(available({ url: 'https://downloads.example.invalid/Example.AppImage' })), null)
  assert.equal(parse(available({ releaseNotesUrl: 'https://downloads.example.invalid/notes' })), null)
  assert.equal(parse(available({ artifacts: [artifact({ url: 'https://downloads.example.invalid/Example.deb' })] })), null)
})

test('a release from another GitHub organisation or with embedded credentials is rejected', () => {
  assert.equal(parse(available({ url: 'https://github.com/someone-else/example-app/releases/download/v1/a.AppImage' })), null)
  assert.equal(parse(available({ url: 'https://user:pass@github.com/usesesame/example-app/releases/download/v1/a.AppImage' })), null)
  assert.equal(parse(available({ url: 'http://github.com/usesesame/example-app/releases/download/v1/a.AppImage' })), null)
})

test('two artifacts with the same name are rejected', () => {
  assert.equal(parse(available({ artifacts: [artifact(), artifact({ sha256: digest('other') })] })), null)
})

test('a non-object, an array and null are rejected', () => {
  for (const value of [null, undefined, 'release', 7, []]) assert.equal(parse(value), null)
})

test('the saved release files satisfy the release contract', () => {
  for (const file of ['latest-release.json', 'latest-release-linux.json']) {
    const release = parseProductRelease(JSON.parse(read('src', 'lib', file)))
    assert.ok(release, `${file} does not satisfy the release contract`)
  }
})

const channel = (release, live = false) => ({ release: release && parse(release), live })

test('a summary needs an available release with a version and a valid date', () => {
  assert.equal(summarizeRelease(channel(unavailable()), 'Linux'), null)
  assert.equal(summarizeRelease({ release: null, live: true }, 'Linux'), null)
  assert.equal(summarizeRelease({ release: { ...available(), publishedAt: 'last Tuesday' }, live: true }, 'Linux'), null)
  assert.equal(summarizeRelease({ release: { ...available(), sha256: undefined }, live: true }, 'Linux'), null)
  const summary = summarizeRelease(channel(available(), true), 'Linux')
  assert.equal(summary.version, '1.2.3')
  assert.equal(summary.publishedOn, '1 October 2026')
  assert.equal(summary.live, true)
})

test('a summary never throws on a release object that bypassed the parser', () => {
  for (const publishedAt of ['', 'last Tuesday', '2026-13-45T00:00:00Z']) {
    assert.doesNotThrow(() => summarizeRelease({ release: { ...available(), publishedAt }, live: true }, 'Linux'))
  }
})

test('the sentence names the version, the date and the platforms', () => {
  const windows = summarizeRelease(channel(available({ platform: 'windows' }), true), 'Windows')
  const linux = summarizeRelease(channel(available(), true), 'Linux')
  assert.equal(releaseSentence([windows, linux]), 'Sesame 1.2.3 for Windows and Linux, released 1 October 2026.')
})

test('the sentence keeps platforms with different versions apart', () => {
  const windows = summarizeRelease(channel(available({ platform: 'windows' }), true), 'Windows')
  const linux = summarizeRelease(channel(available({ version: '1.2.4', publishedAt: '2026-10-03T08:00:00Z' }), true), 'Linux')
  assert.equal(
    releaseSentence([windows, linux]),
    'Sesame 1.2.3 for Windows, released 1 October 2026; Sesame 1.2.4 for Linux, released 3 October 2026.',
  )
})

test('the sentence stays plain and accurate when using the saved release data', () => {
  const saved = summarizeRelease(channel(available(), false), 'Linux')
  assert.equal(
    releaseSentence([saved]),
    'Sesame 1.2.3 for Linux, released 1 October 2026.',
  )
})

test('the sentence is empty when no release can be backed', () => {
  assert.equal(releaseSentence([]), '')
})

test('a failed, invalid or throwing update keeps the saved release', async () => {
  const saved = channel(available(), false)
  assert.deepEqual(await refreshChannel(saved, async () => null), saved)
  assert.deepEqual(await refreshChannel(saved, async () => parse(available({ publishedAt: 'last Tuesday' }))), saved)
  assert.deepEqual(await refreshChannel(saved, async () => parse(unavailable({ sha256: digest('x') }))), saved)
  assert.deepEqual(await refreshChannel(saved, async () => { throw new Error('network') }), saved)
})

test('an update with a different address or hash for the same version keeps the saved files', async () => {
  const saved = channel(available(), false)
  for (const update of [
    available({ url: `${base}/download/v1.2.3/Other.AppImage` }),
    available({ sha256: digest('other appimage') }),
    available({ artifacts: [artifact({ sha256: digest('other deb') })] }),
  ]) {
    const next = await refreshChannel(saved, async () => parse(update))
    assert.deepEqual(next, saved)
  }
})

test('an update for the same version and hash only marks the saved release live', async () => {
  const saved = channel(available(), false)
  const next = await refreshChannel(saved, async () => parse(available({ message: 'Changed text.' })))
  assert.deepEqual(next, { ...saved, live: true })
})

test('an update naming a newer version is only a hint and keeps the saved files', async () => {
  const saved = channel(available(), false)
  const next = await refreshChannel(saved, async () => parse(available({ version: '1.2.4', url: `${base}/download/v1.2.4/Example.AppImage`, sha256: digest('newer') })))
  assert.deepEqual(next, { ...saved, newer: '1.2.4' })
})

test('an older, unparseable or withdrawn update keeps the saved release and shows no hint', async () => {
  const saved = channel(available(), false)
  for (const update of [
    available({ version: '1.2.2' }),
    available({ version: '1.2.4-beta.1' }),
    available({ version: '01.2.4' }),
    available({ version: 'v1.2.4' }),
    unavailable(),
  ]) {
    assert.deepEqual(await refreshChannel(saved, async () => parse(update)), saved)
  }
})

test('versions compare by number and refuse anything but three plain numbers', () => {
  assert.equal(compareReleaseVersions('0.10.0', '0.9.0'), 1)
  assert.equal(compareReleaseVersions('0.9.0', '0.10.0'), -1)
  assert.equal(compareReleaseVersions('1.2.3', '1.2.3'), 0)
  for (const value of ['1.2', '1.2.3.4', '1.2.3-rc.1', ' 1.2.3', '1.2.3 ', '01.2.3', '1.2.x', '']) {
    assert.equal(compareReleaseVersions(value, '1.2.3'), null, value)
  }
})

test('a newer version with no saved release is only a hint', async () => {
  const saved = channel(unavailable(), false)
  assert.deepEqual(await refreshChannel(saved, async () => parse(available())), { ...saved, newer: '1.2.3' })
})

test('the page state never takes a release or an extension listing from the API', () => {
  const state = read('src', 'lib', 'product-state.svelte.ts')
  assert.doesNotMatch(state, /productState\.(release|linuxRelease|extensions)\s*=/)
  for (const file of ['product.ts', 'product-state.svelte.ts']) {
    assert.doesNotMatch(read('src', 'lib', file), /v1\/extensions|getExtensions/)
  }
  for (const page of ['HomePage', 'ReleasesPage', 'RoadmapPage', 'SecurityPage', 'SupportPage']) {
    assert.doesNotMatch(read('src', 'pages', `${page}.svelte`), /loadExtensions|getExtensions/)
  }
})

test('the newer build hint links only to the fixed releases page', () => {
  const page = read('src', 'pages', 'ReleasesPage.svelte')
  const hints = [...page.matchAll(/<p class="release-newer">[\s\S]*?<\/p>/g)].map((match) => match[0])
  assert.ok(hints.length > 0)
  for (const hint of hints) {
    const links = [...hint.matchAll(/href=(\{`[^`]*`\}|"[^"]*"|\{[^}`]*\})/g)].map((match) => match[1])
    assert.deepEqual(links, ['{`${releasesUrl}/tag/v${newer}`}'])
  }
})

test('the home page loads the current release and builds its summary from the shared source', () => {
  const page = read('src', 'pages', 'HomePage.svelte')
  assert.match(page, /import \{[^}]*\bloadLatestRelease\b[^}]*\} from '\.\.\/lib\/product-state\.svelte'/)
  assert.match(page, /onMount\(\(\) => \{[^}]*void loadLatestRelease\(\)[^}]*\}\)/)
  assert.match(page, /summarizeRelease\(/)
  assert.doesNotMatch(page, /Intl\.DateTimeFormat/, 'the home page formats release dates on its own')
  assert.doesNotMatch(page, /new Date\(release/, 'the home page parses release dates on its own')
})

test('the releases page offers a download only for a downloadable release', () => {
  const page = read('src', 'pages', 'ReleasesPage.svelte')
  assert.match(page, /isDownloadable\(release\)/)
  assert.doesNotMatch(page, /\{#if release\?\.available && release\.url\}/)
})

test('the structured data names no version when the saved release cannot back one', () => {
  const source = read('src', 'lib', 'structured-data.ts')
  assert.doesNotMatch(source, /'0\.0\.0'/)
  assert.match(source, /isDownloadable\(release\)/)
})

test('the verification script on the site matches the hash the releases page shows', () => {
  const script = readFileSync(join(root, 'public', ...verifierScriptPath.slice(1).split('/')))
  assert.equal(createHash('sha256').update(script).digest('hex'), verifierScriptSha256)
})

test('the signer on the site is the one the verification script pins', () => {
  const script = read('public', ...verifierScriptPath.slice(1).split('/'))
  const windows = releaseSigner('windows', '$($manifest.version)')
  assert.ok(script.includes(`$expectedIdentity = "${windows}"`), windows)
  assert.ok(script.includes(`$manifest.sigstore.issuer -ne '${releaseIssuer}'`))
  assert.equal(releaseSigner('windows', '1.2.3'), 'https://github.com/usesesame/sesame-desktop/.github/workflows/release-early-access.yml@refs/tags/v1.2.3')
  assert.equal(releaseSigner('linux', '1.2.3'), 'https://github.com/usesesame/sesame-desktop/.github/workflows/release-linux-early-access.yml@refs/tags/v1.2.3')
  assert.equal(releaseIssuer, 'https://token.actions.githubusercontent.com')
})

test('the verification script runs only the Cosign build the site pins', () => {
  const script = read('public', ...verifierScriptPath.slice(1).split('/'))
  assert.match(cosignVersion, /^v\d+\.\d+\.\d+$/)
  assert.match(cosignWindowsSha256, /^[0-9a-f]{64}$/)
  assert.equal(cosignWindowsUrl, `https://github.com/sigstore/cosign/releases/download/${cosignVersion}/cosign-windows-amd64.exe`)
  assert.ok(script.includes(`$cosignVersion = '${cosignVersion}'`))
  assert.ok(script.includes(`$cosignSha256 = '${cosignWindowsSha256}'`))
  assert.ok(script.includes('$cosignUrl = "https://github.com/sigstore/cosign/releases/download/$cosignVersion/cosign-windows-amd64.exe"'))
  assert.ok(script.includes('$cosign = Get-Command cosign -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1'))
  assert.ok(script.includes('$cosignPath = $cosign.Source'))
  const lines = script.split(/\r?\n/)
  const hashed = lines.findIndex((line) => line === '$cosignDigest = (Get-FileHash -LiteralPath $cosignPath -Algorithm SHA256).Hash.ToLowerInvariant()')
  const refused = lines.findIndex((line) => line.startsWith('if ($cosignDigest -ne $cosignSha256) { throw '))
  const runs = lines.flatMap((line, index) => (/cosign/i.test(line) && /^\s*&/.test(line) ? [index] : []))
  assert.ok(hashed >= 0 && refused === hashed + 1, 'the script hashes Cosign and refuses a mismatch on the next line')
  assert.ok(lines[refused].includes('$cosignVersion') && lines[refused].includes('$cosignUrl'), 'the refusal names the pinned version and where to get it')
  const lookup = lines.findIndex((line) => line.startsWith('$cosign = Get-Command cosign '))
  const hashOnly = lines.findIndex((line) => line === 'if ($HashOnly) {')
  const hashOnlyExit = lines.findIndex((line, index) => index > hashOnly && line === '  exit 0')
  assert.ok(hashOnly >= 0 && hashOnlyExit > hashOnly && hashOnlyExit < lookup, '-HashOnly finishes before the script looks for Cosign')
  assert.equal(runs.length, 2)
  for (const index of runs) {
    assert.ok(index > refused, 'Cosign runs only after its hash is checked')
    assert.match(lines[index], /^& \$cosignPath verify-blob /)
  }
  assert.doesNotMatch(script, /\$cosign\.Source verify-blob|releases\/latest/)
})

test('the releases page shows the download check from the pinned signer', () => {
  const page = read('src', 'pages', 'ReleasesPage.svelte')
  assert.match(page, /id="check-a-download"/)
  assert.match(page, /--certificate-identity \{releaseSigner\('linux', linuxVersion\)\}/)
  assert.match(page, /--certificate-oidc-issuer \{releaseIssuer\}/)
  assert.match(page, /\{releaseSigner\('windows', windowsVersion\)\}/)
  assert.match(page, /\{verifierScriptSha256\}/)
})
