<script lang="ts">
  import { onMount } from 'svelte'
  import Changelog from '../Changelog.svelte'
  import DataLink from '../DataLink.svelte'
  import ImportGuide from '../ImportGuide.svelte'
  import PlatformIcon from '../PlatformIcon.svelte'
  import VaultLock from '../VaultLock.svelte'
  import ProductTour from '../ProductTour.svelte'
  import SourceExcerpt from '../SourceExcerpt.svelte'
  import { arrive } from '../lib/arrive'
  import { chromeExtensionNeeds } from '../lib/extension.svelte'
  import { landingFlow } from '../lib/landing-flow'
  import { markLines } from '../lib/mark-lines'
  import { followSelection } from '../lib/motion'
  import { approachFrame, scrollFrame } from '../lib/lock-frames'
  import { principles } from '../lib/principles'
  import { productFacts } from '../lib/product-facts'
  import { loadLatestRelease, loadStatus, productState } from '../lib/product-state.svelte'
  import { summarizeRelease } from '../lib/release-summary'
  import { accountUrl } from '../lib/runtime-config'

  const facts = $derived(productFacts(productState.status))
  const release = $derived(productState.release)
  const summaries = $derived([
    summarizeRelease({ release: productState.release, live: productState.releaseLive.windows }, 'Windows'),
    summarizeRelease({ release: productState.linuxRelease, live: productState.releaseLive.linux }, 'Linux'),
  ].filter((summary) => summary !== null))
  const releaseNotesUrl = $derived(summaries.find((summary) => summary.releaseNotesUrl)?.releaseNotesUrl)

  let shown = $state(0)
  let interactive = $state(false)
  let joined = $state(false)
  const principleTabs: HTMLButtonElement[] = $state([])

  function showPrinciple(index: number, focus = false) {
    shown = (index + principles.length) % principles.length
    if (focus) principleTabs[shown]?.focus()
  }

  function onPrincipleKey(event: KeyboardEvent) {
    const moves: Record<string, number> = { ArrowDown: shown + 1, ArrowRight: shown + 1, ArrowUp: shown - 1, ArrowLeft: shown - 1, Home: 0, End: principles.length - 1 }
    if (!(event.key in moves)) return
    event.preventDefault()
    showPrinciple(moves[event.key], true)
  }

  const windowsVersions = $derived(release?.supportedWindows?.length ? release.supportedWindows.join(' and ').replace('Windows 10 and Windows 11', 'Windows 10 and 11') : 'Windows 10 and 11')

  const betaAccessUrl = accountUrl('/support?category=general#new-request')

  let poster: HTMLHeadingElement
  let invitation: HTMLDivElement
  let frame = $state(0)
  let shift = $state(0)
  const fadeDistance = 160

  function followScroll(hero: HTMLElement) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let unlockDistance = 0
    let start = 0
    let pinned = false
    let end = 0
    let request = 0
    let current = 0
    let target = 0
    let previous = 0
    const step = (now: number) => {
      current = approachFrame(current, target, Math.max(0, now - previous))
      frame = Math.round(current)
      previous = now
      request = current === target ? 0 : requestAnimationFrame(step)
    }
    const update = () => {
      const y = reduced.matches ? 0 : window.scrollY
      target = scrollFrame(y, unlockDistance)
      shift = pinned ? Math.min(fadeDistance, Math.max(0, y - start)) : 0
      if (Math.abs(current - target) <= 2 || reduced.matches || y > end) {
        cancelAnimationFrame(request)
        request = 0
        frame = current = target
      } else if (!request) {
        previous = performance.now()
        request = requestAnimationFrame(step)
      }
    }
    const measure = () => {
      const header = hero.offsetTop
      const padding = parseFloat(getComputedStyle(hero).paddingTop)
      const bottom = parseFloat(getComputedStyle(invitation).paddingBottom)
      const content = poster.offsetHeight + invitation.offsetHeight - bottom
      pinned = header + content <= window.innerHeight
      hero.style.setProperty('--pin-top', pinned ? header + 'px' : 'auto')
      start = padding
      unlockDistance = padding + (pinned ? invitation.offsetHeight : poster.offsetHeight * .35)
      end = unlockDistance + poster.offsetHeight
      update()
    }
    const resize = new ResizeObserver(measure)
    const stopFlow = landingFlow(() => pinned ? unlockDistance : 0)
    resize.observe(hero)
    resize.observe(poster)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', measure)
    reduced.addEventListener('change', update)
    return {
      destroy() {
        cancelAnimationFrame(request)
        stopFlow()
        resize.disconnect()
        window.removeEventListener('scroll', update)
        window.removeEventListener('resize', measure)
        reduced.removeEventListener('change', update)
      },
    }
  }

  function revealAction(event: FocusEvent) {
    if (shift && event.target instanceof HTMLElement && event.target.matches(':focus-visible')) {
      window.scrollTo(0, 0)
    }
  }

  onMount(() => {
    interactive = true
    void loadStatus()
    void loadLatestRelease()
  })
</script>

<section id="intro" class="hero" use:followScroll>
  <h1 bind:this={poster}><span>Open</span> <VaultLock {frame} /> <span>Sesame.</span></h1>
  <div
    class="invitation"
    bind:this={invitation}
    onfocusin={revealAction}
    class:covered={shift === fadeDistance}
    style:opacity={shift ? (1 - shift / fadeDistance) ** 2 : null}
    style:transform={shift ? 'translateY(' + shift + 'px)' : null}
  >
    <p class="intro">Sesame is a free, open source password manager. Your vault opens offline, without an account.</p>
    <div class="hero-actions">
      {#if facts.publicDownload}
        <a class="button button-xl" href="/releases">Download for Windows and Linux</a>
      {:else if betaAccessUrl}
        <a class="button button-xl" href={betaAccessUrl} rel="nofollow">Request beta access</a>
      {:else}
        <a class="button button-xl" href="/releases">See release status</a>
      {/if}
    </div>
    <p class="hero-caveat">Sesame is in early beta and has not had an independent security audit.</p>
  </div>
</section>

<ProductTour />

<section class="statement" aria-label="What happens if Sesame shuts down">
  <p><span class="leaving"><span>If</span> <span>Sesame</span> <span>disappeared</span> <span>tomorrow,</span></span> <span class="staying">your vault would still open.</span></p>
</section>

<section id="switch" class="chapter import-layout">
  <ImportGuide />
</section>

<section id="security" class="band">
  <div class="band-inner">
    <h2 class="section-heading">Where your data lives</h2>
    <p class="lede">The app works completely offline. An account is optional.</p>

    <DataLink {joined} />
    <div class="data-split" class:apart={interactive && !joined}>
      <section class="data-side" aria-labelledby="data-device-heading">
        <h3 id="data-device-heading">On your computer</h3>
        <ul>
          <li><strong>Vault file</strong><span>Logins, cards, notes, and 2FA codes, encrypted with your master password.</span></li>
          <li><strong>Unlock keys</strong><span>Your PIN and Windows Hello setup stay on this device.</span></li>
          <li><strong>Imports</strong><span>Exports from other managers are parsed locally and never uploaded.</span></li>
        </ul>
      </section>
      <section class="data-side" aria-labelledby="data-website-heading">
        <div class="data-choice">
          <h3 id="data-website-heading">On our servers, only if you opt in</h3>
          {#if interactive}
            <button class="opt-in" type="button" role="switch" aria-checked={joined} aria-labelledby="data-website-heading" onclick={() => { joined = !joined }}><span></span></button>
          {/if}
        </div>
        <ul>
          <li><strong>Account</strong><span>The account service stores your username or sign-in email, a password hash and any recovery email you add. None of these can open your vault.</span></li>
          <li><strong>Support and devices</strong><span>Requests you send and desktops you choose to link.</span></li>
          <li><strong>Releases</strong><span>Version numbers, download checksums, and service status.</span></li>
        </ul>
      </section>
    </div>
  </div>
</section>

<section id="principles" class="chapter">
  <header class="chapter-head">
    <h2 class="section-heading">The code behind each security claim</h2>
  </header>
  <div class="proof">
    <div class="proof-list" use:followSelection={shown} role="tablist" aria-label="Security claims" aria-orientation="vertical">
      {#each principles as principle, index (principle.key)}
        <button
          bind:this={principleTabs[index]}
          id={`proof-tab-${principle.key}`}
          class="proof-tab"
          class:active={index === shown}
          type="button"
          role="tab"
          aria-selected={index === shown}
          aria-controls="proof-panel"
          tabindex={index === shown ? 0 : -1}
          onclick={() => showPrinciple(index)}
          onkeydown={onPrincipleKey}
        >{principle.title}</button>
      {/each}
    </div>
    <div class="proof-panel" id="proof-panel" role="tabpanel" aria-labelledby={`proof-tab-${principles[shown].key}`}>
      {#key shown}
        <div class="proof-shown" use:markLines>
          <p>{principles[shown].detail}</p>
          <div class="excerpt-set">
            {#each principles[shown].excerpts as excerpt (excerpt.key)}<SourceExcerpt {excerpt} />{/each}
          </div>
        </div>
      {/key}
    </div>
  </div>
  <p class="proof-note">Read the full threat model on the <a href="/security">security page</a>.</p>
</section>

<section id="releases" class="chapter ledger-layout">
  <div class="spec-intro">
    <h2 class="section-heading" id="status">What's new in Sesame</h2>
    <a class="text-link" href="/releases#changelog">See the full changelog</a>
  </div>
  <div class="latest" use:arrive={.1}>
    <Changelog limit={3} />
  </div>
</section>

<section id="download" class="closing">
  <div class="closing-copy">
    <h2 class="section-heading">Download Sesame</h2>
    <p class="lede">Free and open source for Windows and Linux.{facts.syncAvailable ? ' Hosted Sync is open by invitation.' : ''}</p>
    <p class="closing-aside">The Android app is coming to an android near you!</p>
    <div class="hero-actions">
      {#if facts.publicDownload}
        <a class="button button-xl" href="/releases">Download for Windows and Linux</a>
      {:else if betaAccessUrl}
        <a class="button button-xl" href={betaAccessUrl} rel="nofollow">Request beta access</a>
      {:else}
        <a class="button button-xl button-soft" href="/releases">See release status</a>
      {/if}
      {#if releaseNotesUrl}<a class="text-link hero-text-link" href={releaseNotesUrl} rel="noreferrer">Read the release notes</a>{/if}
    </div>
  </div>
  <ul class="platform-list" use:arrive>
    <li>
      <a href="/releases#windows">
        <PlatformIcon name="windows" />
        <span><strong>Windows</strong><small>{windowsVersions}, 64-bit installer</small></span>
      </a>
    </li>
    <li>
      <a href="/releases#linux">
        <PlatformIcon name="linux" />
        <span><strong>Linux</strong><small>deb, rpm, and AppImage packages</small></span>
      </a>
    </li>
    <li class="platform-split">
      <div>
        <span>
          <strong>Chrome and Edge</strong>
          <small>{chromeExtensionNeeds} Approve each fill in the desktop app.</small>
          <span class="platform-links">
            <a href="/releases#browser">Get the browser extension</a>
          </span>
        </span>
      </div>
    </li>
  </ul>
</section>
