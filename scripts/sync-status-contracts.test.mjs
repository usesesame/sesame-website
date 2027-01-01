import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { createServer } from 'vite'

import { pricingFaqEntries, productFacts } from '../src/lib/product-facts.ts'
import { parseProductStatus } from '../src/lib/product-parse.ts'
import { routes } from '../src/lib/routes.ts'

const websiteRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = (...parts) => readFile(resolve(websiteRoot, ...parts), 'utf8')

async function openSite() {
  const env = {
    VITE_SESAME_SITE_ORIGIN: 'https://website.test.invalid',
    VITE_SESAME_PRIVACY_EMAIL: 'privacy@website.test.invalid',
    VITE_SESAME_ACCOUNT_URL: 'https://account.test.invalid',
  }
  const server = await createServer({
    root: websiteRoot,
    configFile: false,
    envFile: false,
    plugins: [svelte()],
    appType: 'custom',
    logLevel: 'silent',
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, ws: false, watch: null },
    define: Object.fromEntries(Object.entries(env).map(([name, value]) => [`import.meta.env.${name}`, JSON.stringify(value)])),
  })
  const { render } = await server.ssrLoadModule('svelte/server')
  const { default: Site } = await server.ssrLoadModule('/src/Site.svelte')
  const { productState } = await server.ssrLoadModule('/src/lib/product-state.svelte.ts')
  const saved = productState.status
  const plans = productState.plans
  const pageText = async (cloudSyncAvailable, registrationMode = 'invite') => {
    productState.status = { ...saved, cloudSyncAvailable, registrationMode }
    productState.plans = plans.map((plan) => ({ ...plan, available: true }))
    const pages = {}
    for (const path of ['/', '/pricing', '/roadmap', '/support', '/privacy', '/security']) {
      pages[path] = (await render(Site, { props: { initialPath: path } })).body.replace(/<!--[^]*?-->/g, '')
    }
    return pages
  }
  return { server, pageText }
}

const SYNC_PAGE = '/roadmap'
const SYNC_FRAGMENT = 'sync'

test('the Sync section reports the availability the service publishes', async () => {
  const page = await read('src', 'pages', 'RoadmapPage.svelte')
  const section = page.match(/<div id="sync"[\s\S]*?<\/div>/)
  assert.ok(section, 'the roadmap page has no #sync section')
  assert.match(
    section[0],
    /facts\.syncAvailabilitySentence/,
    'the Sync section states a fixed availability instead of the shared product fact',
  )
  const facts = await read('src', 'lib', 'product-facts.ts')
  assert.match(
    facts,
    /cloudSyncAvailable === true/,
    'the shared Sync fact no longer comes from the product status endpoint',
  )
  const sentence = (cloudSyncAvailable) => productFacts({ cloudSyncAvailable }).syncAvailabilitySentence
  assert.notEqual(sentence(true), sentence(false), 'the shared Sync sentence renders the same wording for available and unavailable states')
  assert.match(sentence(false), /not available/i, 'the unavailable branch must say Sync is unavailable, not available')
})

test('every page that states Sync availability reads the shared fact', async () => {
  for (const page of ['HomePage', 'SupportPage', 'PricingPage', 'SecurityPage', 'RoadmapPage']) {
    const source = await read('src', 'pages', `${page}.svelte`)
    assert.match(
      source,
      /facts\.syncAvailable|facts\.syncAvailabilitySentence/,
      `${page} states Sync availability independently of the published status`,
    )
  }
})

test('hosted Sync is free, by invitation until anyone can sign up', async () => {
  const saved = JSON.parse(await read('src', 'lib', 'product-status.json'))
  for (const [registrationMode, expected] of [['invite', /free and open by invitation/], ['public', /free with a Sesame account/]]) {
    const facts = productFacts(parseProductStatus({ ...saved, cloudSyncAvailable: true, registrationMode }))
    assert.match(facts.syncAvailabilitySentence, expected)
    const answers = new Map(pricingFaqEntries(facts).map((entry) => [entry.question, entry.answer]))
    assert.match(answers.get('Is Sync free too?'), expected)
    assert.match(answers.get('Will hosted Sync stay free?'), /cannot promise/)
  }
})

test('each page shows the hosted Sync availability and price the service reports', async () => {
  const { server, pageText } = await openSite()
  try {
    const open = await pageText(true, 'public')
    const invited = await pageText(true)
    const closed = await pageText(false)
    for (const path of ['/', '/pricing', '/roadmap']) {
      assert.match(invited[path], /by invitation/i, path)
      assert.match(open[path], /free with a Sesame account/, path)
    }
    for (const pages of [open, invited]) {
      for (const path of ['/pricing', '/roadmap', '/privacy', '/security']) assert.doesNotMatch(pages[path], /hosted Sync is not|not open yet|does not offer it yet/i, path)
    }
    for (const pages of [open, closed]) {
      for (const path of Object.keys(pages)) assert.doesNotMatch(pages[path], /by invitation|the people we invite/i, path)
    }
    assert.match(closed['/pricing'], /Not open yet/)
    assert.match(invited['/pricing'], /Ask for an invitation/)
    assert.match(open['/pricing'], /href="https:\/\/account\.test\.invalid\/register"[^>]*>Create an account/)
    for (const pages of [open, invited, closed]) {
      for (const path of ['/', '/pricing', '/roadmap', '/support']) assert.doesNotMatch(pages[path], /(€|EUR )([1-9]|0[.,]0*[1-9])|cannot pay|stop paying|planned price/i, path)
      assert.match(pages['/roadmap'], /self-hosting guide/)
    }
  } finally {
    await server.close()
  }
})

test('every page refreshes the published status when it opens', async () => {
  assert.match(await read('src', 'Site.svelte'), /onMount\(\(\) => \{\s*void loadStatus\(\)\s*\}\)/)
})

test('the desktop Settings link target exists on the site', async () => {
  assert.ok(
    routes.some((route) => route.path === SYNC_PAGE),
    `the site has no ${SYNC_PAGE} page for the desktop Settings link`,
  )
  const page = await read('src', 'pages', 'RoadmapPage.svelte')
  assert.match(
    page,
    new RegExp(`id="${SYNC_FRAGMENT}"`),
    `the ${SYNC_PAGE} page has no #${SYNC_FRAGMENT} section for the link to land on`,
  )
})
