<script lang="ts">
  import { onMount, tick } from 'svelte'
  import { quintOut } from 'svelte/easing'
  import { prefersReducedMotion } from 'svelte/motion'
  import { chromeExtensionNeeds } from '../lib/extension.svelte'
  import BrandIcon from '../BrandIcon.svelte'
  import { importGroups } from '../lib/import-sources'
  import { IMPORT_FORMAT_COUNT, productFacts } from '../lib/product-facts'
  import { productState } from '../lib/product-state.svelte'
  import { accountUrl } from '../lib/runtime-config'
  import { discordUrl, pairedExtensionUrl, securityPolicyUrl, sourceOrg } from '../lib/source-links'
  import { searchSupport, supportGroups } from '../lib/support-guides'

  const facts = $derived(productFacts(productState.status))
  const requestUrl = accountUrl('/support')

  const guideTitles = new Map(supportGroups.flatMap(group => group.guides.map(guide => [guide.key, guide.title])))
  let query = $state('')
  let jumping = $state(false)
  let guides: HTMLElement

  function fold(node: HTMLElement) {
    const { marginTop, paddingBlock, borderTopWidth } = getComputedStyle(node)
    const [paddingTop, paddingBottom = paddingTop] = paddingBlock.split(' ')
    const spaces = Object.entries({ 'margin-top': marginTop, 'padding-top': paddingTop, 'padding-bottom': paddingBottom, 'border-top-width': borderTopWidth })
    const { top, height } = node.getBoundingClientRect()
    const still = jumping || prefersReducedMotion.current
    return ({ direction }: { direction: 'in' | 'out' } = { direction: 'in' }) => ({
      duration: still || (direction === 'out' && top > window.innerHeight) ? 0 : direction === 'in' ? 300 : 220,
      easing: quintOut,
      css: (open: number) => [`overflow: clip; opacity: ${open}; height: ${open * height}px`, ...spaces.map(([name, size]) => `${name}: ${open * parseFloat(size)}px`)].join('; '),
    })
  }

  async function openLinkedGuide() {
    const key = location.hash.slice(1)
    if (!guideTitles.has(key)) return
    jumping = true
    query = ''
    await tick()
    guides.getBoundingClientRect()
    jumping = false
    await tick()
    const target = document.getElementById(key)
    if (!(target instanceof HTMLDetailsElement)) return
    target.open = true
    target.focus({ preventScroll: true })
    target.scrollIntoView()
  }

  function followGuide(event: MouseEvent & { currentTarget: HTMLAnchorElement }) {
    if (event.currentTarget.hash === location.hash && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      void openLinkedGuide()
    }
  }

  onMount(() => { void openLinkedGuide() })

  const askingAboutAudit = $derived(/audit|review/i.test(query))
  const references = $derived({
    unlock: [{
      text: askingAboutAudit ? undefined : 'Sesame stores your vault in an encrypted file on your computer.',
      label: askingAboutAudit ? 'Security and audit status' : 'Vault security',
      href: '/security',
      keywords: 'storage stored independent security audit independently reviewed',
    }],
    install: [
      {
        text: facts.publicDownload
          ? 'Sesame runs on Linux and 64-bit Windows 10 or 11.'
          : 'The Windows and Linux beta is by invitation.',
        label: 'Downloads and checksums',
        href: '/releases',
        keywords: 'run computer platforms free download compatible requirements checksum deb rpm AppImage',
      },
      {
        text: 'The Android app is coming to an android near you!',
        label: 'Android app',
        keywords: 'mobile plans',
        href: '/roadmap#android',
      },
    ],
    browser: [{
      text: chromeExtensionNeeds,
      keywords: 'browser Google Chrome Web Store Microsoft Edge',
      label: 'Get the extension',
      href: '/releases#browser',
    }],
    moving: [
      {
        text: `Sesame supports ${IMPORT_FORMAT_COUNT} import formats.`,
        label: 'Import formats',
        href: '/#switch',
        keywords: 'supported apps browsers password managers ' + importGroups.flatMap(group => group.sources.map(source => source.name)).join(' '),
      },
      {
        text: facts.syncAvailable
          ? 'Hosted Sync is open by invitation. Everyone else can use their own server.'
          : 'For now, Sync requires your own server.',
        label: 'Sync availability',
        href: '/roadmap#sync',
        keywords: 'self-hosted work hosted availability server',
      },
    ],
  })
  const shownGroups = $derived(searchSupport(query, references))
  const shownCount = $derived(shownGroups.reduce((total, group) => total + group.guides.length + group.references.length, 0))
</script>

<svelte:window onhashchange={openLinkedGuide} />

<section class="page-hero support-hero">
  <h1>How can we help?</h1>
  <a class="text-link" href="#new-request">Contact support</a>
  <div class="guide-search">
    <label for="guide-search">Search the guides</label>
    <input id="guide-search" type="text" role="searchbox" enterkeyhint="search" bind:value={query} placeholder="Try recovery kit, extension, or backup" autocomplete="off" />
    <p aria-live="polite">{#if query.trim()}{shownCount === 0 ? 'No results.' : shownCount === 1 ? 'One result.' : `${shownCount} results.`}{/if}</p>
  </div>
</section>

<section class="chapter guides" class:jumping aria-label="Guides" bind:this={guides}>
  {#if shownCount === 0}
    <p class="guides-empty" transition:fold>We could not find a match. <a href="#new-request">Send a request</a> and tell us what you were trying to do.</p>
  {/if}
  {#each shownGroups as group (group.key)}
    <section class="guide-group" transition:fold aria-labelledby={`guide-group-${group.key}`}>
      <div class:answers-only={!group.guides.length}>
        <h2 id={`guide-group-${group.key}`}>{group.title}</h2>
        {#if group.references.length}
          <div class="guide-context" transition:fold>
            {#each group.references as item (item.href)}
              <p>{#if item.text}{item.text + ' '}{/if}<a href={item.href}>{item.label}</a></p>
            {/each}
          </div>
        {/if}
      </div>
      {#if group.guides.length}
        <div class="guide-list" transition:fold>
          {#each group.guides as guide (guide.key)}
            <details class="guide" transition:fold id={guide.key} tabindex="-1" open={query.trim().length > 0 && shownCount <= 2}>
              <summary>
                <span class="guide-title">{guide.title}</span>
                <span class="faq-toggle" aria-hidden="true"><span class="faq-bar"></span><span class="faq-bar"></span></span>
              </summary>
              <div class="guide-answer">
                <p class="guide-summary">{guide.summary}</p>
                <ol class="guide-steps">
                  {#each guide.steps as step (step)}<li>{step}</li>{/each}
                </ol>
                {#if guide.note}<p class="guide-note">{guide.note}</p>{/if}
                {#if guide.next}
                  <div class="guide-links">
                    {#if guide.key === 'install-extension'}<a href={pairedExtensionUrl} rel="noreferrer">Open the GitHub release</a>{/if}
                    <a href={`#${guide.next}`} onclick={followGuide}>{guideTitles.get(guide.next)}</a>
                  </div>
                {/if}
              </div>
            </details>
          {/each}
        </div>
      {/if}
    </section>
  {/each}
</section>

<section class="chapter support-section" aria-label="Contact support">
  <div class="support-intake" id="new-request">
    <h2>Send a request</h2>
    {#if requestUrl}
      <p class="support-description">Tell us what happened and what you expected. You can send a request as a guest or sign in to keep a request history.</p>
      <div class="support-action">
        <a class="button button-xl" href={requestUrl} rel="nofollow">Open the support form</a>
        <p>The form accepts text only.</p>
      </div>
    {:else}
      <p class="support-description">The support form is unavailable on this site. For security problems, follow the project's security policy. Use repository issues for other questions and bugs.</p>
      <div class="support-action"><a class="button button-xl button-soft" href="/security">Read security guidance</a></div>
    {/if}
    <dl class="support-routes">
      <div><dt>Questions and beta testing</dt><dd>Join the <a class="inline-icon-link" href={discordUrl} target="_blank" rel="noopener noreferrer"><BrandIcon name="discord" size={15} /><span>Sesame Discord server</span></a> to talk with the developer and other users. Keep passwords, vault files, recovery kits, and security bugs out of chat.</dd></div>
      <div><dt>A bug you can reproduce</dt><dd>Open an issue in the <a href={sourceOrg} rel="noreferrer">repository</a> for the part that failed, and use made-up data in it.</dd></div>
      <div><dt>A security problem</dt><dd>Report it privately through the <a href={securityPolicyUrl} rel="noreferrer">security policy</a>, never in a public issue.</dd></div>
    </dl>
  </div>

  <aside class="support-guide" aria-label="Before you send a request">
    <div><h2>What to include</h2><ul><li>Your app and system version</li><li>The steps that led to the problem</li><li>The error message, if there is one</li></ul></div>
    <div><h2>Keep private details out</h2><p>Never send passwords, security codes, vault files, exports, recovery kits, or keys.</p></div>
  </aside>
</section>

<style>
  .chapter.guides { --group-gap: clamp(40px, 5vw, 72px); gap: 0; margin-bottom: calc(-1 * var(--group-gap)); }
  .guides > * { padding-bottom: var(--group-gap); }
  .answers-only .guide-context, .answers-only ~ .guide-list { position: relative; grid-area: 1 / 2; }
  @media (max-width: 980px) {
    .answers-only .guide-context, .answers-only ~ .guide-list { grid-area: 2 / 1; }
  }
  @media (prefers-reduced-motion: no-preference) {
    @keyframes uncover { from { opacity: 0; } }
    .answers-only .guide-context { animation: uncover var(--t-mid) ease; }
    .guide::details-content { transition-duration: var(--t-mid); }
    .guide[open]::details-content { transition-duration: var(--t-slide); transition-timing-function: var(--glide); }
    .jumping .guide::details-content { transition: none; }
    .guide:not([open]) .guide-answer { opacity: 0; translate: 0 -6px; }
    .guide[open] .guide-answer { transition-duration: var(--t-press), var(--t-slide); }
    .guide-steps li { transition: opacity .18s ease; }
    .guide[open] .guide-steps li:nth-child(2) { transition-delay: .04s; }
    .guide[open] .guide-steps li:nth-child(3) { transition-delay: .08s; }
    .guide[open] .guide-steps li:nth-child(4) { transition-delay: .12s; }
    .guide[open] .guide-steps li:nth-child(n + 5) { transition-delay: .16s; }
    .guide:not([open]) .guide-steps li { opacity: 0; }
    @starting-style {
      .guide[open] .guide-steps li { opacity: 0; }
    }
  }
</style>
