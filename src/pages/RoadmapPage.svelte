<script lang="ts">
  import { onMount } from 'svelte'
  import { loadStatus, productState } from '../lib/product-state.svelte'
  import { IMPORT_FORMAT_COUNT, productFacts, syncPricePhrase } from '../lib/product-facts'
  import { chromeExtensionNeeds, extensionSentence, extensionState } from '../lib/extension.svelte'
  import { extensionSourceUrl, selfHostingUrl } from '../lib/source-links'

  const facts = $derived(productFacts(productState.status))
  const extension = $derived(extensionState())

  onMount(() => {
    void loadStatus()
  })
</script>

<section class="page-hero compact-page-hero">
  <h1>What works and what is planned</h1>
</section>
<section class="section roadmap-section">
  <div id="today" class="roadmap-row"><p class="roadmap-state" data-state="available">Available</p><h2>Desktop vault</h2><div class="roadmap-copy"><p>Windows and Linux app with local vaults, {IMPORT_FORMAT_COUNT} import formats, 2FA codes, password checkup, custom fields, per-site fill rules, CLI access, email aliases, and testable encrypted backups.</p></div></div>
  <div id="sync" class="roadmap-row"><p class="roadmap-state" data-state="available">{facts.syncAvailable ? 'Available' : 'Available to self-host'}</p><h2>Self-hosted Sync</h2><div class="roadmap-copy"><p class="sync-status">{facts.syncAvailabilitySentence}</p><p>{#if facts.syncAvailable}Sync stays optional, and your vault keeps working offline without it.{:else}Sync is off until you turn it on. It keeps an encrypted copy on a server you run, and the <a href={selfHostingUrl} rel="noreferrer">self-hosting guide</a> covers setup. Desktop 0.8.2 or later needs server 0.7.5 or later.{/if}</p></div></div>
  <div id="browser" class="roadmap-row"><p class="roadmap-state" data-state={extension.status === 'published' ? 'available' : 'progress'}>{extension.status === 'published' ? 'Available' : 'In progress'}</p><h2>Browser extension</h2><div class="roadmap-copy"><p>{extensionSentence(extension)} {chromeExtensionNeeds} <a href="/releases#browser">Get the compatible extension</a>. An experimental Firefox build is on <a href={extensionSourceUrl} rel="noreferrer">GitHub</a>.</p></div></div>
  <div id="hosted-sync" class="roadmap-row"><p class="roadmap-state" data-state={facts.syncAvailable ? 'available' : 'progress'}>{facts.syncAvailable ? 'Available' : 'In progress'}</p><h2>Hosted Sync</h2><div class="roadmap-copy"><p>{#if facts.syncAvailable}Hosted Sync is open on our servers at {syncPricePhrase('code')}. The app stays free.{:else}Optional Sync hosted on our servers at {syncPricePhrase('code')}, moving through closed beta before public billing opens. The app stays free.{/if}</p></div></div>
  <div id="android" class="roadmap-row"><p class="roadmap-state" data-state="progress">In progress</p><h2>Android app</h2><div class="roadmap-copy"><p>Local encrypted vault on Android with autofill, PC link, and Sync support. Currently in Google Play closed testing before public release.</p></div></div>
  <div id="mail" class="roadmap-row"><p class="roadmap-state" data-state="progress">In progress</p><h2>Sesame Account and Mail</h2><div class="roadmap-copy"><p>One optional Sesame Account across apps, followed by end-to-end encrypted Sesame Mail built on an open-source, self-hostable stack.</p></div></div>
  <div id="passkeys" class="roadmap-row"><p class="roadmap-state" data-state="planned">Planned</p><h2>Passkeys</h2><div class="roadmap-copy"><p>Save and use passkeys in Sesame and the browser extension, pending a design review.</p></div></div>
  <div id="desktop-next" class="roadmap-row"><p class="roadmap-state" data-state="planned">Planned</p><h2>SSH agent and Linux features</h2><div class="roadmap-copy"><p>Built-in SSH key generation and an SSH agent with per-signature approval, plus fingerprint unlock and auto-type on Linux.</p></div></div>
  <div id="sharing" class="roadmap-row"><p class="roadmap-state" data-state="planned">Planned</p><h2>Sharing and emergency access</h2><div class="roadmap-copy"><p>Encrypted one-off share links for sending a single item safely, followed by shared vaults and emergency access.</p></div></div>
  <div id="baseline" class="roadmap-row"><p class="roadmap-state" data-state="planned">Planned</p><h2>Security review</h2><div class="roadmap-copy"><p>An independent audit covering the vault format, browser approval flow, Sync server, and release pipeline.</p></div></div>
  <div id="later" class="roadmap-row"><p class="roadmap-state" data-state="planned">Planned</p><h2>Later</h2><div class="roadmap-copy"><p>macOS builds, Authenticode Windows signing, and hardware security key unlock.</p></div></div>
</section>

<style>
  .roadmap-section { --edge: clamp(1.25rem, 3vw, 2.5rem); --dot: calc(26px + 1.19rem); --above: 18rem; --open-path: color-mix(in srgb, var(--switch-off) 60%, var(--surface)); isolation: isolate; }
  .roadmap-section, .roadmap-row { position: relative; }
  .roadmap-row:has([data-state='available']) { --path: var(--ok-text); }
  .roadmap-row:has([data-state='progress']) { --path: var(--gold); }
  .roadmap-row:has(+ .roadmap-row [data-state='planned']) { --path: transparent; }
  .roadmap-row:not(:last-child)::before, .roadmap-row:not(:last-child)::after { content: ''; position: absolute; top: var(--dot); left: calc(var(--edge) + 3px); width: 2px; height: calc(100% + 1px); background: var(--open-path); }
  .roadmap-row:not(:last-child)::after { background: var(--path, transparent); transform-origin: top; }
  .roadmap-state { position: relative; }
  .roadmap-state::before { position: relative; z-index: 2; box-sizing: border-box; width: 10px; height: 10px; margin: -1px; }
  .roadmap-state[data-state='progress']::before { width: 12px; height: 12px; margin: -2px; border: 2px solid var(--gold); background: var(--surface); }
  .roadmap-state[data-state='progress']::after { content: ''; position: absolute; z-index: 2; top: calc(50% - 2px); left: 2px; width: 4px; height: 4px; border-radius: 50%; background: var(--gold); }
  .roadmap-state[data-state='planned']::before { border: 2px solid var(--switch-off); background: var(--surface); }

  @media (max-width: 620px) {
    .roadmap-section { --edge: var(--row-inset); --dot: calc(22px + .56rem); --above: 17rem; }
    .roadmap-row h2, .roadmap-copy { margin-left: 16px; }
  }

  @media (prefers-reduced-motion: no-preference) {
    @supports (animation-timeline: view()) and (animation-range: entry-crossing 0% entry-crossing 100%) {
      @keyframes path-sets-out { from { clip-path: inset(0); } to { clip-path: inset(100% 0 0); } }
      @keyframes path-reaches { from { transform: scaleY(0); } }
      @keyframes work-reaches { from { transform: scale(0); } }
      .roadmap-section::before { content: ''; position: absolute; z-index: 1; top: var(--dot); left: calc(var(--edge) + 3px); width: 2px; height: max(0px, 62svh - var(--above)); background: var(--open-path); animation: path-sets-out 1s var(--ease-out) .4s both; }
      .roadmap-row { view-timeline: --row block; view-timeline-inset: 0% 38%; }
      .roadmap-row:not(:last-child)::after { animation: path-reaches linear both; animation-timeline: --row; animation-range: entry-crossing 0% entry-crossing 100%; }
      .roadmap-state[data-state='progress']::after { animation: work-reaches linear both; animation-timeline: --row; animation-range: entry-crossing 0% entry-crossing 24px; }
    }
  }
</style>
