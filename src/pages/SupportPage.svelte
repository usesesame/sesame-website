<script lang="ts">
  import { onMount, tick } from 'svelte'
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

  async function openLinkedGuide() {
    const key = location.hash.slice(1)
    if (!guideTitles.has(key)) return
    query = ''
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
          ? 'Hosted Sync is available for enabled accounts.'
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

<section class="chapter guides" aria-label="Guides">
  {#if shownCount === 0}
    <p class="guides-empty">We could not find a match. <a href="#new-request">Send a request</a> and tell us what you were trying to do.</p>
  {/if}
  {#each shownGroups as group (group.key)}
    <section class="guide-group" aria-labelledby={`guide-group-${group.key}`}>
      <div class:answers-only={!group.guides.length}>
        <h2 id={`guide-group-${group.key}`}>{group.title}</h2>
        {#if group.references.length}
          <div class="guide-context">
            {#each group.references as item (item.href)}
              <p>{#if item.text}{item.text} {/if}<a href={item.href}>{item.label}</a></p>
            {/each}
          </div>
        {/if}
      </div>
      {#if group.guides.length}
        <div class="guide-list">
          {#each group.guides as guide (guide.key)}
            <details class="guide" id={guide.key} tabindex="-1" open={query.trim().length > 0 && shownCount <= 2}>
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
