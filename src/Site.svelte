<script lang="ts">
  import type { Component } from 'svelte'
  import BrandIcon from './BrandIcon.svelte'
  import { watchScroll } from './lib/motion'
  import { routeForPath, type RouteKey } from './lib/routes'
  import { productFacts } from './lib/product-facts'
  import { productState } from './lib/product-state.svelte'
  import { accountUrl, siteHost, siteOrigin } from './lib/runtime-config'
  import { discordUrl, licenceUrl, releaseFeedPath, repositories, sourceOrg } from './lib/source-links'
  import CookiesPage from './pages/CookiesPage.svelte'
  import HomePage from './pages/HomePage.svelte'
  import NotFoundPage from './pages/NotFoundPage.svelte'
  import PricingPage from './pages/PricingPage.svelte'
  import PrivacyPage from './pages/PrivacyPage.svelte'
  import ReleasesPage from './pages/ReleasesPage.svelte'
  import RoadmapPage from './pages/RoadmapPage.svelte'
  import SecurityPage from './pages/SecurityPage.svelte'
  import SupportPage from './pages/SupportPage.svelte'
  import TermsPage from './pages/TermsPage.svelte'

  const { initialPath = '/' } = $props()

  const path = $derived(initialPath.replace(/\/+$/, '') || '/')
  const route = $derived(routeForPath(path))
  const canonicalUrl = $derived(`${siteOrigin}${path === '/' ? '/' : path}`)

  const pages: Record<RouteKey, Component<Record<string, never>, {}, string>> = {
    home: HomePage,
    security: SecurityPage,
    pricing: PricingPage,
    roadmap: RoadmapPage,
    releases: ReleasesPage,
    support: SupportPage,
    privacy: PrivacyPage,
    terms: TermsPage,
    cookies: CookiesPage,
    'not-found': NotFoundPage,
  }
  const Page = $derived(pages[route.key])

  const facts = $derived(productFacts(productState.status))

  const signInUrl = accountUrl('/login')
  const accountHomeUrl = accountUrl('/account')
  const mainLinks: { href: string; key: RouteKey; label: string }[] = [
    { href: '/', key: 'home', label: 'Product' },
    { href: '/security', key: 'security', label: 'Security' },
    { href: '/pricing', key: 'pricing', label: 'Pricing' },
    { href: '/roadmap', key: 'roadmap', label: 'Roadmap' },
    { href: '/releases', key: 'releases', label: 'Releases' },
    { href: '/support', key: 'support', label: 'Support' },
  ]
  let menuOpen = $state(false)
  let menuSummary: HTMLElement | undefined = $state()
  function closeMenuOnEscape(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !menuOpen) return
    menuOpen = false
    menuSummary?.focus()
  }

  let headerScrolled: boolean | null = $state(null)
  $effect(() => watchScroll((scrolled) => { headerScrolled = scrolled }))

  let navEl: HTMLElement | undefined = $state()
  let indicatorEl: HTMLElement | undefined = $state()
  let didInitialPlace = $state(false)
  let indicator = $state({ left: 0, width: 0, placed: false, instant: false })

  $effect(() => {
    if (!indicatorEl || !indicator.placed) return
    indicatorEl.style.transform = `translateX(${indicator.left}px)`
    indicatorEl.style.width = `${indicator.width}px`
  })

  let indicatorShown = false

  function placeIndicator(link: HTMLElement, instant: boolean) {
    indicator = { left: link.offsetLeft, width: link.offsetWidth, placed: true, instant: instant || !indicatorShown }
    indicatorShown = true
  }

  function settleIndicator(instant = false) {
    const link = navEl?.querySelector<HTMLAnchorElement>('a[aria-current="page"]')
    if (link instanceof HTMLElement) {
      placeIndicator(link, instant)
      return
    }
    indicator = { left: 0, width: 0, placed: false, instant: true }
    indicatorShown = false
  }

  function trackLinkTarget(target: EventTarget | null) {
    const link = target instanceof Element ? target.closest('a') : null
    if (link instanceof HTMLElement && link.parentElement === navEl) placeIndicator(link, false)
  }

  $effect(() => {
    route.key
    settleIndicator(!didInitialPlace)
    didInitialPlace = true
  })

  $effect(() => {
    const onResize = () => settleIndicator(false)
    window.addEventListener('resize', onResize)
    void document.fonts?.ready.then(() => settleIndicator(false))
    return () => window.removeEventListener('resize', onResize)
  })
</script>

<svelte:head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" media="(prefers-color-scheme: light)" content="#f6f4ee" />
  <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#131210" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <link rel="manifest" href="/site.webmanifest" />
  <title>{route.title}</title>
  <meta name="description" content={route.description} />
  <meta name="robots" content={route.index ? 'index,follow' : 'noindex,nofollow'} />
  <link rel="canonical" href={canonicalUrl} />
  <link rel="alternate" type="application/atom+xml" title="Sesame releases" href={`${siteOrigin}${releaseFeedPath}`} />
  <meta property="og:site_name" content="Sesame" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content={route.title} />
  <meta property="og:description" content={route.description} />
  <meta property="og:url" content={canonicalUrl} />
  <meta property="og:image" content={`${siteOrigin}/social-card.png`} />
  <meta property="og:image:alt" content="A password manager that works without an account, above the Sesame desktop vault window with fictional logins" />
  <meta property="og:locale" content="en_GB" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={route.title} />
  <meta name="twitter:description" content={route.description} />
  <meta name="twitter:image" content={`${siteOrigin}/social-card.png`} />
</svelte:head>

<svelte:window onkeydown={closeMenuOnEscape} />

<a class="skip-link" href="#top">Skip to content</a>

<header class="site-header" data-scrolled={headerScrolled === null ? undefined : headerScrolled}>
  <div class="site-header-inner">
    <a class="brand" href="/" aria-label="Sesame home"><img class="brand-mark" src="/favicon.svg" alt="" width="512" height="512" /><strong>Sesame</strong></a>
    <nav bind:this={navEl} aria-label="Main navigation" onpointerover={(event) => trackLinkTarget(event.target)} onpointerleave={() => settleIndicator()} onfocusin={(event) => trackLinkTarget(event.target)} onfocusout={() => settleIndicator()}>
      <span bind:this={indicatorEl} class="nav-indicator" class:instant={indicator.instant} aria-hidden="true" data-placed={indicator.placed ? '' : undefined}></span>
      {#each mainLinks as link (link.href)}
        <a href={link.href} aria-current={route.key === link.key ? 'page' : undefined}>{link.label}</a>
      {/each}
    </nav>
    <div class="header-account-actions">
      <div class="header-social">
        <a class="header-social-link" href={discordUrl} target="_blank" rel="noopener noreferrer" aria-label="Join the Sesame Discord server" title="Join the Sesame Discord server">
          <BrandIcon name="discord" size={20} />
        </a>
        <a class="header-social-link header-github" href={sourceOrg} target="_blank" rel="noopener noreferrer" aria-label="Sesame source on GitHub" title="Sesame source on GitHub">
          <BrandIcon name="github" size={19} />
        </a>
      </div>
      {#if signInUrl}<a class="button button-sm button-soft" href={signInUrl} rel="nofollow">Sign in</a>{/if}
      <details class="mobile-menu" bind:open={menuOpen}>
        <summary bind:this={menuSummary}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">{#if menuOpen}<path d="M6 6l12 12M18 6 6 18" />{:else}<path d="M4 7h16M4 12h16M4 17h16" />{/if}</svg>
          <span>Menu</span>
        </summary>
        <nav class="mobile-menu-panel" aria-label="Menu">
          {#each mainLinks as link (link.href)}
            <a href={link.href} aria-current={route.key === link.key ? 'page' : undefined}>{link.label}</a>
          {/each}
          {#if signInUrl}<a class="button button-soft" href={signInUrl} rel="nofollow">Sign in</a>{/if}
        </nav>
        {#if menuOpen}<button class="mobile-menu-scrim" type="button" tabindex="-1" aria-label="Close menu" onclick={() => { menuOpen = false }}></button>{/if}
      </details>
    </div>
  </div>
</header>

<main id="top" tabindex="-1">
  <Page />
</main>

<footer class="site-footer">
  <div class="footer-inner">
    <div class="footer-brand">
      <a class="brand" href="/" aria-label="Sesame home"><img class="brand-mark" src="/favicon.svg" alt="" width="512" height="512" /><strong>Sesame</strong></a>
      <p>Open source password and 2FA vault for Windows and Linux, licensed under the AGPL.</p>
      <p class="footer-status">{facts.betaLabel} · {facts.platformSummary}</p>
      <div class="footer-community" aria-label="Community">
        <a class="button button-sm button-soft footer-community-link" href={discordUrl} target="_blank" rel="noopener noreferrer">
          <BrandIcon name="discord" size={16} />
          <span>Join Discord</span>
        </a>
        <a class="button button-sm button-soft footer-community-link" href={sourceOrg} target="_blank" rel="noopener noreferrer">
          <BrandIcon name="github" size={15} />
          <span>GitHub</span>
        </a>
      </div>
    </div>
    <nav class="footer-col" aria-label="Product">
      <strong>Product</strong>
      <a href="/" aria-current={route.key === 'home' ? 'page' : undefined}>Overview</a>
      <a href="/pricing" aria-current={route.key === 'pricing' ? 'page' : undefined}>Pricing</a>
      <a href="/roadmap" aria-current={route.key === 'roadmap' ? 'page' : undefined}>Roadmap</a>
      <a href="/releases" aria-current={route.key === 'releases' ? 'page' : undefined}>Releases</a>
      <a href="/security" aria-current={route.key === 'security' ? 'page' : undefined}>Security</a>
    </nav>
    <nav class="footer-col" aria-label="Resources">
      <strong>Resources</strong>
      <a href="/support" aria-current={route.key === 'support' ? 'page' : undefined}>Support</a>
      <a href={discordUrl} target="_blank" rel="noopener noreferrer">Discord</a>
      {#if accountHomeUrl}<a href={accountHomeUrl} rel="nofollow">Account</a>{/if}
      <a href={releaseFeedPath}>Release feed</a>
      <a href="/#status">Project status</a>
      <a href="https://status.usesesame.app" rel="noreferrer">Service status</a>
    </nav>
    <nav class="footer-col" aria-label="Source">
      <strong>Source</strong>
      {#each repositories as repo (repo.name)}
        <a href={`${sourceOrg}/${repo.name}`} rel="noreferrer">{repo.name.replace('sesame-', '')}</a>
      {/each}
      <a href={licenceUrl} rel="noreferrer">Licence</a>
    </nav>
    <nav class="footer-col" aria-label="Legal">
      <strong>Legal</strong>
      <a href="/privacy" aria-current={route.key === 'privacy' ? 'page' : undefined}>Privacy</a>
      <a href="/terms" aria-current={route.key === 'terms' ? 'page' : undefined}>Terms</a>
      <a href="/cookies" aria-current={route.key === 'cookies' ? 'page' : undefined}>Cookies</a>
    </nav>
  </div>
  <div class="footer-bottom">
    <span>© 2026 Sesame</span>
    <span class="footer-privacy">Licensed under AGPL-3.0-or-later, with no trackers and no ads.</span>
    <span class="footer-domain">{siteHost}</span>
  </div>
</footer>
