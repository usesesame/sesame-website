<script lang="ts">
  import { onMount, tick } from 'svelte'
  import { chromeExtensionNeeds, extensionSentence, extensionState } from '../lib/extension.svelte'
  import BrandIcon from '../BrandIcon.svelte'
  import FaqItem from '../FaqItem.svelte'
  import { buildIn } from '../lib/build-in'
  import { IMPORT_FORMAT_COUNT, productFacts } from '../lib/product-facts'
  import { productState } from '../lib/product-state.svelte'
  import { accountUrl } from '../lib/runtime-config'
  import { discordUrl, pairedExtensionUrl, securityPolicyUrl, sourceOrg } from '../lib/source-links'
  import { supportGroups } from '../lib/support-guides'

  const facts = $derived(productFacts(productState.status))
  const requestUrl = accountUrl('/support')
  const extension = $derived(extensionState())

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

  const words = $derived(query.toLowerCase().split(/\s+/).filter(Boolean))
  const shownGroups = $derived(
    supportGroups
      .map((group) => ({
        ...group,
        guides: group.guides.filter((guide) => {
          const text = `${guide.title} ${guide.summary} ${guide.steps.join(' ')} ${guide.note ?? ''}`.toLowerCase()
          return words.every((word) => text.includes(word))
        }),
      }))
      .filter((group) => group.guides.length > 0),
  )
  const shownCount = $derived(shownGroups.reduce((total, group) => total + group.guides.length, 0))
</script>

<svelte:window onhashchange={openLinkedGuide} />

<section class="page-hero support-hero">
  <h1>How can we help?</h1>
  <p class="intro">Search the guides below for step-by-step help, or reach out on Discord or through the support form.</p>
  <div class="guide-search">
    <label for="guide-search">Search the guides</label>
    <input id="guide-search" type="text" role="searchbox" enterkeyhint="search" bind:value={query} placeholder="Try recovery kit, extension, or backup" autocomplete="off" />
    <p aria-live="polite">{#if words.length}{shownCount === 0 ? 'No guide matches that.' : shownCount === 1 ? 'One guide matches.' : `${shownCount} guides match.`}{/if}</p>
  </div>
</section>

<section class="chapter guides" aria-label="Guides">
  {#if shownCount === 0}
    <p class="guides-empty">No guide covers that yet. <a href="#new-request">Send a request</a> and tell us what you were trying to do.</p>
  {/if}
  {#each shownGroups as group (group.key)}
    <section class="guide-group" aria-labelledby={`guide-group-${group.key}`} use:buildIn>
      <h2 id={`guide-group-${group.key}`}>{group.title}</h2>
      <div class="guide-list">
        {#each group.guides as guide (guide.key)}
          <details class="guide" id={guide.key} tabindex="-1" open={words.length > 0 && shownCount <= 2}>
            <summary>
              <span class="guide-title">{guide.title}</span>
              <span class="guide-summary">{guide.summary}</span>
              <span class="faq-toggle" aria-hidden="true"><span class="faq-bar"></span><span class="faq-bar"></span></span>
            </summary>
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
          </details>
        {/each}
      </div>
    </section>
  {/each}
</section>

<section class="chapter support-section" aria-label="Contact support">
  <div class="support-intake" id="new-request" use:buildIn>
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

  <aside class="support-guide" aria-label="Before you send a request" use:buildIn>
    <div><h2>What to include</h2><ul><li>Your app and system version</li><li>The steps that led to the problem</li><li>The error message, if there is one</li></ul></div>
    <div><h2>Keep private details out</h2><p>Never send passwords, security codes, vault files, exports, recovery kits, or keys.</p></div>
  </aside>
</section>

<section class="chapter support-faq">
  <div class="faq-block" use:buildIn>
    <h2>Common questions</h2>
    <FaqItem question="Can I download Sesame now?">
      <p>{facts.supportDownloadAnswer}</p>
    </FaqItem>
    <FaqItem question="Does Sesame run on my computer?">
      <p>Sesame runs on 64-bit Windows 10 and 11, and on Linux through deb, rpm, and AppImage packages. The releases page lists every official installer with its checksum.</p>
    </FaqItem>
    <FaqItem question="What can I import?">
      <p>Sesame imports {IMPORT_FORMAT_COUNT} formats from Bitwarden, 1Password, the major browsers, and other password managers.</p>
    </FaqItem>
    <FaqItem question="Does Sync work yet?">
      {#if facts.syncAvailable}
        <p>Yes. Sesame Sync is available for accounts that have it enabled.</p>
      {:else}
        <p>Yes, on your own server. Desktop 0.8.1 needs server 0.7.5 or later. Sync is built into the desktop app and stays off until you enable it. Hosted Sync is not open yet. See the <a href="/roadmap#sync">roadmap</a> for updates.</p>
      {/if}
    </FaqItem>
    <FaqItem question="Is there a mobile app or browser extension?">
      <p>The Android app is in closed testing. {extensionSentence(extension)} {chromeExtensionNeeds} <a href="/releases#browser">Get the compatible extension</a>.</p>
    </FaqItem>
    <FaqItem question="Where is my vault stored?">
      <p>Your vault is a file on your computer.</p>
    </FaqItem>
    <FaqItem question="Has Sesame been independently reviewed?">
      <p>Not yet. See the <a href="/security">security page</a> for our threat model and known limits.</p>
    </FaqItem>
  </div>
</section>
