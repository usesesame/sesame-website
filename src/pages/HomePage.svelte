<script lang="ts">
  import { onMount } from 'svelte'
  import PlatformIcon from '../PlatformIcon.svelte'
  import SampleVault from '../SampleVault.svelte'
  import ProductPicture from '../ProductPicture.svelte'
  import SourceExcerpt from '../SourceExcerpt.svelte'
  import { buildIn } from '../lib/build-in'
  import { chromeExtensionNeeds, extensionState } from '../lib/extension.svelte'
  import { glideTo, stopGlideOnInput } from '../lib/glide'
  import { principles } from '../lib/principles'
  import { productFacts } from '../lib/product-facts'
  import { loadLatestRelease, loadStatus, productState } from '../lib/product-state.svelte'
  import { countedLabel, loadProjectActivity, projectActivity } from '../lib/project-activity.svelte'
  import history from '../lib/release-history.json'
  import { formatReleaseDate, summarizeRelease } from '../lib/release-summary'
  import { accountUrl } from '../lib/runtime-config'
  import { excerptCommit, excerptCommitUrl } from '../lib/source-excerpts'
  import { releasesUrl, sourceOrg } from '../lib/source-links'

  const facts = $derived(productFacts(productState.status))
  const release = $derived(productState.release)
  const summaries = $derived([
    summarizeRelease({ release: productState.release, live: productState.releaseLive.windows }, 'Windows'),
    summarizeRelease({ release: productState.linuxRelease, live: productState.releaseLive.linux }, 'Linux'),
  ].filter((summary) => summary !== null))
  const releaseNotesUrl = $derived(summaries.find((summary) => summary.releaseNotesUrl)?.releaseNotesUrl)

  const plates = [
    {
      shot: 'vault-window',
      size: 'wide',
      title: 'Find the right account',
      detail: 'Keep work and personal logins separate, even when they share a website. Switch between a grid and a list, or press / to search.',
      width: 1260,
      height: 790,
      alt: 'The desktop vault with separate work and personal logins for Figma, GitHub and Google',
    },
    {
      shot: 'shot-security',
      size: 'half',
      title: 'See what needs attention',
      detail: 'Review weak passwords, duplicate logins and missing two-factor codes without uploading your vault.',
      width: 536,
      height: 597,
      alt: 'Security groups findings by type and lists sites that offer two-factor authentication',
    },
    {
      shot: 'shot-activity',
      size: 'half',
      title: 'Check recent activity',
      detail: 'See when you copied a password, filled a login or denied a request. Repeated actions appear together with a count.',
      width: 536,
      height: 597,
      alt: 'Activity groups six refused terminal requests and shows when a one-time code was copied',
    },
    {
      shot: 'shot-backups',
      size: 'wide',
      title: 'Test your backup',
      detail: 'Save an encrypted copy to another drive. Run a recovery drill to check that it opens without replacing your vault.',
      width: 1000,
      height: 660,
      alt: 'Backups shows recovery health and options to save a snapshot or run a recovery drill',
    },
  ]

  let shown = $state(0)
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

  const importGroups = [
    { key: 'managers', title: 'Password managers', names: ['Bitwarden CSV and JSON', '1Password', 'LastPass', 'Dashlane', 'KeePass', 'Keeper', 'NordPass', 'Proton Pass'] },
    { key: 'browsers', title: 'Browsers', names: ['Google Chrome', 'Microsoft Edge', 'Brave', 'Firefox', 'Google Password Manager', 'Apple Passwords'] },
    { key: 'authenticators', title: '2FA apps', names: ['Aegis', '2FAS', 'otpauth link lists'] },
  ]
  const betaAccessUrl = accountUrl('/support?category=general#new-request')

  const recentCommits = $derived(projectActivity.current.repositories.reduce((total, entry) => total + entry.recentCommits, 0))
  const recentReleases = history.slice(0, 3)

  const extension = $derived(extensionState())

  function glideToSection(event: MouseEvent, id: string) {
    const target = document.getElementById(id)
    if (!target) return
    event.preventDefault()
    window.history.replaceState(null, '', `#${id}`)
    glideTo(Math.max(0, target.getBoundingClientRect().top + window.scrollY - 68))
    if (event.detail === 0) {
      target.tabIndex = -1
      target.focus({ preventScroll: true })
    }
  }

  onMount(() => {
    void loadStatus()
    void loadLatestRelease()
    void loadProjectActivity()
    return stopGlideOnInput()
  })
</script>

<section id="intro" class="hero">
  <div class="hero-copy">
    <h1>A password manager that works <span>without an account.</span></h1>
    <div class="hero-actions">
      <a class="button" href="#sample-search">Try the sample vault</a>
      {#if facts.publicDownload}
        <a class="text-link hero-text-link" href="/releases">Download for Windows and Linux</a>
      {:else if betaAccessUrl}
        <a class="text-link hero-text-link" href={betaAccessUrl} rel="nofollow">Request beta access</a>
      {:else}
        <a class="text-link hero-text-link" href="/releases">See release status</a>
      {/if}
    </div>
    <p class="hero-caveat">Early beta without an independent security audit yet.</p>
  </div>

  <div class="hero-stage">
    <SampleVault />
  </div>
  <a class="text-link" href="#product" onclick={(event) => glideToSection(event, 'product')}>See how it works</a>
</section>

<section class="statement" aria-label="What happens if Sesame shuts down">
  <p use:buildIn>If Sesame disappeared tomorrow, your vault would still open.</p>
</section>

<section id="product" class="chapter">
  <header class="chapter-head" use:buildIn>
    <h2 class="section-heading">Inside the desktop app</h2>
  </header>
  <div class="plates">
    {#each plates as plate (plate.shot)}
      <article class="plate" data-size={plate.size} use:buildIn>
        <div class="plate-copy">
          <h3>{plate.title}</h3>
          <p>{plate.detail}</p>
        </div>
        <div class="plate-figure">
          <ProductPicture name={plate.shot} narrow={plate.size === 'wide'} alt={plate.alt} width={plate.width} height={plate.height} />
        </div>
      </article>
    {/each}
  </div>
</section>

<section id="switch" class="chapter import-layout">
  <div class="import-intro" use:buildIn>
    <h2 class="section-heading">Move your passwords to Sesame</h2>
    <p class="lede">Choose the file you exported from your old password manager. Sesame reads it on your computer so you can review the items before saving them.</p>
    <dl class="source-list">
      {#each importGroups as group (group.key)}
        <div><dt>{group.title}</dt><dd>{group.names.join(', ')}</dd></div>
      {/each}
    </dl>
    <p class="logo-note">Sesame is not affiliated with these products. Their names belong to their owners.</p>
  </div>
  <div class="import-shot" use:buildIn>
    <ProductPicture name="import-card" alt="The import window with Bitwarden JSON selected and a reminder to delete the unencrypted export" width={440} height={447} />
  </div>
</section>

<section id="security" class="band" use:buildIn>
  <div class="band-inner">
    <h2 class="section-heading">Where your data lives</h2>
    <p class="lede">The app works completely offline. An account is optional.</p>

    <div class="data-split">
      <section class="data-side" aria-labelledby="data-device-heading">
        <h3 id="data-device-heading">On your computer</h3>
        <ul>
          <li><strong>Vault file</strong><span>Logins, cards, notes, and 2FA codes, encrypted with your master password.</span></li>
          <li><strong>Unlock keys</strong><span>Your PIN and Windows Hello setup stay on this device.</span></li>
          <li><strong>Imports</strong><span>Exports from other managers are parsed locally and never uploaded.</span></li>
        </ul>
      </section>
      <section class="data-side" aria-labelledby="data-website-heading">
        <h3 id="data-website-heading">On our servers, only if you opt in</h3>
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
  <header class="chapter-head" use:buildIn>
    <h2 class="section-heading">The code behind each security claim</h2>
    <p class="lede">Read the exact lines from commit <a class="mono" href={excerptCommitUrl} rel="noreferrer">{excerptCommit.slice(0, 7)}</a> on GitHub.</p>
  </header>
  <div class="proof" use:buildIn>
    <div class="proof-list" role="tablist" aria-label="Security claims" aria-orientation="vertical">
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
        <div class="proof-shown">
          <p>{principles[shown].detail}</p>
          <div class="excerpt-set">
            {#each principles[shown].excerpts as excerpt (excerpt.key)}<SourceExcerpt {excerpt} />{/each}
          </div>
        </div>
      {/key}
    </div>
  </div>
  <p class="proof-note">No independent audit yet. Read the full threat model on the <a href="/security">security page</a>.</p>
</section>

<section id="releases" class="chapter ledger-layout">
  <div class="spec-intro" use:buildIn>
    <h2 class="section-heading">Recent releases</h2>
    <p id="status" class="lede"><a href={sourceOrg} rel="noreferrer"><span class="mono">{recentCommits.toLocaleString('en-GB')}</span> commits</a> over {projectActivity.current.windowDays} days, as of {countedLabel(projectActivity.current, projectActivity.live)}.</p>
    <a class="text-link" href="/releases">See every release</a>
  </div>
  <ol class="ledger" use:buildIn>
    {#each recentReleases as entry (entry.version)}
      <li>
        <div class="ledger-meta">
          <a class="mono" href={`${releasesUrl}/tag/v${entry.version}`} rel="noreferrer" aria-label={`Release notes for Sesame ${entry.version}`}>{entry.version}</a>
          <time datetime={entry.publishedAt}>{formatReleaseDate(entry.publishedAt)}</time>
        </div>
        <p>{entry.summary}</p>
      </li>
    {/each}
  </ol>
</section>

<section id="download" class="closing">
  <div class="closing-copy" use:buildIn>
    <h2 class="section-heading">Download Sesame</h2>
    <p class="lede">Free and open source for Windows and Linux.{#if facts.syncAvailable} Hosted Sync is open.{/if}</p>
    <p class="closing-aside">The Android app is in closed testing.</p>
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
  <ul class="platform-list" use:buildIn>
    <li>
      <a href="/releases">
        <PlatformIcon name="windows" />
        <span><strong>Windows</strong><small>{windowsVersions}, 64-bit installer</small></span>
      </a>
    </li>
    <li>
      <a href="/releases">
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
            {#if extension.status === 'published'}<a href={extension.listingUrl} rel="noreferrer">Chrome Web Store</a>{:else}<a href="/roadmap#browser">See its status</a>{/if}
            <a href="/releases#browser">Get the paired extension</a>
          </span>
        </span>
      </div>
    </li>
  </ul>
</section>
