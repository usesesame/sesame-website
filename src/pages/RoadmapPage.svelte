<script lang="ts">
  import { productState } from '../lib/product-state.svelte'
  import { IMPORT_FORMAT_COUNT, productFacts } from '../lib/product-facts'
  import { chromeExtensionNeeds, extensionSentence, extensionState } from '../lib/extension.svelte'
  import { extensionSourceUrl, selfHostingUrl } from '../lib/source-links'

  const facts = $derived(productFacts(productState.status))
  const hostedSyncStates = { unavailable: 'In progress', closed: 'Sign-up closed', invite: 'By invitation', public: 'Available' }
  const extension = $derived(extensionState())
</script>

<section class="page-hero compact-page-hero">
  <h1>What works and what is planned</h1>
</section>
<section class="section roadmap-section">
  <div id="today" class="roadmap-row"><p class="roadmap-state" data-state="available">Available</p><h2>Desktop vault</h2><div class="roadmap-copy"><p>Windows and Linux app with local vaults, {IMPORT_FORMAT_COUNT} import formats, KeePassXC database import, 2FA codes, password checkup, custom fields, per-site fill rules, CLI access, email aliases, and testable encrypted backups.</p></div></div>
  <div id="sync" class="roadmap-row"><p class="roadmap-state" data-state="available">Available to self-host</p><h2>Self-hosted Sync</h2><div class="roadmap-copy"><p class="sync-status">{facts.syncAvailabilitySentence}</p><p>Sync is off until you turn it on. It keeps an encrypted copy on a server you run, and the <a href={selfHostingUrl} rel="noreferrer">self-hosting guide</a> covers setup. Desktop 0.8.2 or later needs server 0.7.5 or later.</p></div></div>
  <div id="browser" class="roadmap-row"><p class="roadmap-state" data-state={extension.status === 'published' ? 'available' : 'progress'}>{extension.status === 'published' ? 'Available' : 'In progress'}</p><h2>Browser extension</h2><div class="roadmap-copy"><p>{extensionSentence(extension)} {chromeExtensionNeeds} <a href="/releases#browser">Get the compatible extension</a>. An experimental Firefox build is on <a href={extensionSourceUrl} rel="noreferrer">GitHub</a>.</p></div></div>
  <div id="passkeys" class="roadmap-row"><p class="roadmap-state" data-state="available">Available</p><h2>Passkeys</h2><div class="roadmap-copy"><p>Desktop 0.10.0 keeps your passkeys, and extension 0.7.0 saves them and signs in with them in your browser. We have tried this in Chrome on Linux, but not on Windows or in Firefox yet.</p></div></div>
  <div id="hosted-sync" class="roadmap-row"><p class="roadmap-state" data-state={facts.hostedSync === 'public' ? 'available' : 'progress'}>{hostedSyncStates[facts.hostedSync]}</p><h2>Hosted Sync</h2><div class="roadmap-copy"><p>Optional Sync on our servers, so you do not have to run one. {#if facts.hostedSync === 'closed'}It is free for existing accounts, and new sign-ups are closed.{:else if facts.hostedSync === 'invite'}It is free, and open to the people we invite while we test it.{:else}It is free.{/if}</p></div></div>
  <div id="android" class="roadmap-row"><p class="roadmap-state" data-state="progress">In progress</p><h2>Android app</h2><div class="roadmap-copy"><p>An encrypted vault for your phone that fills logins and syncs with your computer. It is in a small closed test on Google Play, so you can't install it yet. The test version can't sync a vault that contains passkeys. Once it matches the desktop app, we plan to offer a download and bring it to F-Droid. Signing in with passkeys is planned too.</p></div></div>
  <div id="mail" class="roadmap-row"><p class="roadmap-state" data-state="progress">In progress</p><h2>Sesame Mail</h2><div class="roadmap-copy"><p>The web app works, but you need an invite to use it while we test and fix it. Mail can encrypt a message in your browser only when your key is unlocked and it has a usable key for every address you write to. The server can read other mail while it is delivered, and normally stores it encrypted with your key.</p></div></div>
  <div id="fixes" class="roadmap-row"><p class="roadmap-state" data-state="progress">In progress</p><h2>Fixes for everyday use</h2><div class="roadmap-copy"><p>On Linux, Sesame can lock while you work in another app, and opening a link can freeze the window. Copying a password right after you open a login can do nothing. We are working on all three.</p></div></div>
  <div id="switching" class="roadmap-row"><p class="roadmap-state" data-state="planned">Planned</p><h2>Moving in and out</h2><div class="roadmap-copy"><p>Import the full 1Password export and the passkeys in a Bitwarden file, and export your vault in a form other password managers can open.</p></div></div>
  <div id="desktop-next" class="roadmap-row"><p class="roadmap-state" data-state="planned">Planned</p><h2>SSH agent and Linux features</h2><div class="roadmap-copy"><p>Built-in SSH key generation and an SSH agent with per-signature approval, plus fingerprint unlock and auto-type on Linux.</p></div></div>
  <div id="sharing" class="roadmap-row"><p class="roadmap-state" data-state="planned">Planned</p><h2>Sharing and emergency access</h2><div class="roadmap-copy"><p>Encrypted one-off share links for sending a single item safely, followed by shared vaults and emergency access.</p></div></div>
  <div id="baseline" class="roadmap-row"><p class="roadmap-state" data-state="planned">Planned</p><h2>Independent review</h2><div class="roadmap-copy"><p>Nobody independent has reviewed Sesame yet. We want a review of the vault format, browser approval, Sync server and releases, but it depends on funding.</p></div></div>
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
