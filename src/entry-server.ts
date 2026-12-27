import { render } from 'svelte/server'
import Site from './Site.svelte'
import { homeGraph, ldJson, pageGraph, pricingFaqPage, supportFaqPage } from './lib/structured-data'
import { loadReleaseNotes } from './lib/release-notes'
import { routeForPath } from './lib/routes'
import { privacyEmail, siteOrigin } from './lib/runtime-config'

await loadReleaseNotes()

const breadcrumbLabels: Readonly<Partial<Record<string, string>>> = {
  security: 'Security',
  roadmap: 'Roadmap',
  releases: 'Releases',
}

function structuredDataScript(path: string): string {
  const route = routeForPath(path)
  if (route.key === 'home') {
    return `<script id="sesame-structured-data" type="application/ld+json">${ldJson(homeGraph(siteOrigin, privacyEmail))}</script>`
  }
  if (route.key === 'pricing') {
    return `<script id="sesame-structured-data" type="application/ld+json">${ldJson(pricingFaqPage(siteOrigin))}</script>`
  }
  if (route.key === 'support') {
    return `<script id="sesame-structured-data" type="application/ld+json">${ldJson(supportFaqPage(siteOrigin))}</script>`
  }
  const label = breadcrumbLabels[route.key]
  if (label) {
    return `<script id="sesame-structured-data" type="application/ld+json">${ldJson(pageGraph(siteOrigin, route.path, label))}</script>`
  }
  return ''
}

export function renderPage(path: string): { head: string; body: string } {
  const result = render(Site, { props: { initialPath: path } })
  return { head: result.head + structuredDataScript(path), body: result.body }
}
