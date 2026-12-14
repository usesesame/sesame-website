<script lang="ts">
  import { onMount } from 'svelte'
  import PlatformIcon from '../PlatformIcon.svelte'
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
  import { extensionSourceUrl, releasesUrl, sourceOrg } from '../lib/source-links'

  const facts = $derived(productFacts(productState.status))
  const release = $derived(productState.release)
  const summaries = $derived([
    summarizeRelease({ release: productState.release, live: productState.releaseLive.windows }, 'Windows'),
    summarizeRelease({ release: productState.linuxRelease, live: productState.releaseLive.linux }, 'Linux'),
  ].filter((summary) => summary !== null))
  const releaseNotesUrl = $derived(summaries.find((summary) => summary.releaseNotesUrl)?.releaseNotesUrl)

  type Plate = { key: string; size: 'wide' | 'half'; title: string; detail: string; shot: string; width: number; height: number; alt: string; frame: 'pane' | 'dialog' }

  const plates: Plate[] = [
    {
      key: 'search',
      size: 'wide',
      title: 'Search without touching passwords',
      detail: 'Search titles, usernames, URLs, tags, and notes. Passwords are never indexed, and copied secrets clear after 30 seconds by default.',
      shot: 'shot-search',
      width: 888,
      height: 618,
      alt: 'A search for git in Sesame, with the fictional GitHub login open and flagged for a missing 2FA code',
      frame: 'pane',
    },
    {
      key: 'check',
      size: 'half',
      title: 'Local password checkup',
      detail: 'Catch weak, reused, and breached passwords or missing 2FA codes without uploading your vault.',
      shot: 'shot-weak',
      width: 540,
      height: 618,
      alt: 'A weak password finding for a fictional Notion login, with a password score and a button to change it on the site',
      frame: 'pane',
    },
    {
      key: 'fields',
      size: 'half',
      title: 'Store more than logins',
      detail: 'Keep account numbers, recovery codes, and password-gated custom fields beside each account.',
      shot: 'shot-fields',
      width: 540,
      height: 406,
      alt: 'Custom fields on a fictional login, with an account ID in view and two hidden answers, above a list of what was recently done with the login',
      frame: 'pane',
    },
    {
      key: 'fill',
      size: 'half',
      title: 'Approve every browser fill',
      detail: 'The extension stores no passwords. It asks Sesame each time, and nothing fills until you allow it.',
      shot: 'shot-fill',
      width: 540,
      height: 642,
      alt: 'Sesame asking whether to fill a login on a fictional page, with the requesting address and three matching logins',
      frame: 'dialog',
    },
    {
      key: 'terminal',
      size: 'half',
      title: 'Secrets in your terminal',
      detail: 'Run sesame get or sesame totp from a shell with an explicit approval prompt in the app.',
      shot: 'shot-terminal',
      width: 540,
      height: 524,
      alt: 'Sesame asking whether a terminal may read the password of a fictional login, naming the item, the field, the terminal, and the program',
      frame: 'dialog',
    },
    {
      key: 'backups',
      size: 'wide',
      title: 'Backups you can actually test',
      detail: 'Export an encrypted copy anywhere and run a recovery drill to prove it opens before you ever need it.',
      shot: 'shot-backups',
      width: 936,
      height: 560,
      alt: 'The Sesame backups screen with export, snapshot, recovery drill, and restore actions',
      frame: 'pane',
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
    <h1>A password manager that works without an account.</h1>
    <div class="hero-actions">
      {#if facts.publicDownload}
        <a class="button button-xl" href="/releases">Download for Windows and Linux</a>
      {:else if betaAccessUrl}
        <a class="button button-xl" href={betaAccessUrl} rel="nofollow">Request beta access</a>
      {:else}
        <a class="button button-xl button-soft" href="/releases">See release status</a>
      {/if}
      <a class="text-link hero-text-link" href="#product" onclick={(event) => glideToSection(event, 'product')}>See how it works</a>
    </div>
    <p class="hero-caveat">Early beta without an independent security audit yet.</p>
  </div>

  <div class="hero-stage">
    <div class="hero-window">
      <ProductPicture eager priority name="vault-window" width={1200} height={760} alt="The Sesame vault window with eight fictional logins and a Gmail login open, showing its username, hidden password, 2FA code, and recovery details" />
    </div>
  </div>
</section>

<section class="statement" aria-label="What happens if Sesame shuts down">
  <p use:buildIn>If Sesame disappeared tomorrow, your vault would still open.</p>
</section>

<section id="product" class="chapter">
  <header class="chapter-head" use:buildIn>
    <h2 class="section-heading">Built for daily use</h2>
  </header>
  <div class="plates">
    {#each plates as plate (plate.key)}
      <article class="plate" data-size={plate.size} data-frame={plate.frame} use:buildIn>
        <div class="plate-copy">
          <h3>{plate.title}</h3>
          <p>{plate.detail}</p>
        </div>
        <div class="plate-figure">
          <ProductPicture name={plate.shot} alt={plate.alt} width={plate.width} height={plate.height} />
        </div>
      </article>
    {/each}
  </div>
</section>

<section id="switch" class="chapter import-layout">
  <div class="import-intro" use:buildIn>
    <h2 class="section-heading">Bring everything with you</h2>
    <p class="lede">Import an export locally and review every item before saving it to your vault.</p>
    <dl class="source-list">
      {#each importGroups as group (group.key)}
        <div><dt>{group.title}</dt><dd>{group.names.join(', ')}</dd></div>
      {/each}
    </dl>
    <p class="logo-note">Sesame is not affiliated with these products. Their names belong to their owners.</p>
  </div>
  <div class="import-shot" use:buildIn>
    <ProductPicture name="import-card" alt="The Sesame import check for a Bitwarden export, showing three logins found and what happens to each item" width={440} height={680} />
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
    <p class="closing-aside">Coming to an Android near you soon!</p>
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
          <strong>Chrome extension</strong>
          <small>{extension.status === 'published' ? 'Add it from the Chrome Web Store.' : extension.status === 'approved' ? 'Accepted by the Chrome Web Store and coming soon.' : 'Not in a browser store yet.'} {chromeExtensionNeeds}</small>
          <span class="platform-links">
            {#if extension.status === 'published'}<a href={extension.listingUrl} rel="noreferrer">Chrome Web Store</a>{:else}<a href="/roadmap#browser">See its status</a>{/if}
            <a href={extensionSourceUrl} rel="noreferrer">Source on GitHub</a>
          </span>
        </span>
      </div>
    </li>
  </ul>
</section>
