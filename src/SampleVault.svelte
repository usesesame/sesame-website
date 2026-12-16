<script lang="ts">
  import { tick } from 'svelte'
  import BrandIcon from './BrandIcon.svelte'
  import { matchingLogins, sampleFilters, sampleLogins, type SampleFilter, type SampleLogin } from './lib/sample-vault'

  const logins = $state(sampleLogins.map(login => ({ ...login })))
  let filter = $state<SampleFilter>('All items')
  let query = $state('')
  let selected = $state<SampleLogin | null>(null)
  const missingIcons = $state<string[]>([])
  let search: HTMLInputElement
  let results: HTMLUListElement
  let dialog: HTMLDialogElement
  const matches = $derived(matchingLogins(logins, query, filter))

  function fallbackToInitial(mark: HTMLSpanElement, name: string) {
    const image = mark.querySelector('img')
    if (!image) return
    const fallback = () => missingIcons.push(name)
    if (image.complete && !image.naturalWidth) fallback()
    else image.addEventListener('error', fallback, { once: true })
    return { destroy: () => image.removeEventListener('error', fallback) }
  }

  function clearSearch() {
    query = ''
    search.focus()
  }

  function showAll() {
    filter = 'All items'
    search.focus()
  }

  function toggleFavourite(login: SampleLogin) {
    login.favourite = !login.favourite
    if (filter === 'Favourites') search.focus()
  }

  async function openLogin(login: SampleLogin) {
    selected = login
    await tick()
    dialog.showModal()
  }

  function onKey(event: KeyboardEvent) {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || dialog.open) return
    const target = event.target
    if (!(target instanceof HTMLElement) || document.querySelector('.mobile-menu[open]')) return
    if (event.key === '/' && !target.matches('input, textarea, select, [contenteditable]')) {
      event.preventDefault()
      search.focus()
      return
    }
    if (target !== search && !results.contains(target)) return
    if (event.key === 'Escape') {
      event.preventDefault()
      clearSearch()
    } else if (target === search && event.key === 'Enter' && matches.length) {
      event.preventDefault()
      void openLogin(matches[0])
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const buttons = Array.from(results.querySelectorAll<HTMLButtonElement>('.sample-login'))
      const index = target === search ? -1 : buttons.findIndex(button => button.parentElement?.contains(target))
      const next = event.key === 'ArrowDown' ? index + 1 : index - 1
      if (next < 0) search.focus()
      else buttons[Math.min(next, buttons.length - 1)]?.focus()
    }
  }
</script>

<svelte:window onkeydown={onKey} />

<section class="hero-window" aria-labelledby="sample-title">
  <div class="sample-heading">
    <h2 id="sample-title">Sample vault</h2>
    <div class="sample-search">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" /></svg>
      <input id="sample-search" type="search" bind:this={search} bind:value={query} placeholder="Search name, username or site" aria-label="Search fictional logins" aria-keyshortcuts="/" autocomplete="off" spellcheck="false" />
      {#if query}
        <button type="button" aria-label="Clear search" onclick={clearSearch}>×</button>
      {:else}
        <kbd aria-hidden="true">/</kbd>
      {/if}
    </div>
  </div>
  <div class="sample-tools">
    <div class="sample-filters" role="group" aria-label="Filter sample logins">
      {#each sampleFilters as group (group)}
        <button type="button" aria-pressed={filter === group} onclick={() => filter = group}>{group}</button>
      {/each}
    </div>
    <span role="status">{matches.length} fictional {matches.length === 1 ? 'login' : 'logins'}</span>
  </div>
  <ul class="sample-results" bind:this={results}>
    {#each matches as login (login)}
      <li>
        <button class="sample-login" type="button" aria-haspopup="dialog" onclick={() => openLogin(login)}>
          <span class="sample-mark" aria-hidden="true" use:fallbackToInitial={login.name}>
            {#if login.name === 'GitHub'}
              <BrandIcon name="github" size={30} />
            {:else if login.icon && !missingIcons.includes(login.name)}
              <img src={login.icon} alt="" width="30" height="30" />
            {:else}
              {login.name.split(' ').map(word => word[0]).join('')}
            {/if}
          </span>
          <span class="sample-identity"><strong>{login.name}</strong><bdi>{login.username}</bdi></span>
          <span class="sample-folder">{login.folder}</span>
        </button>
        <button type="button" class="sample-star" aria-label={`Favourite ${login.name} for ${login.username}`} aria-pressed={login.favourite} onclick={() => toggleFavourite(login)}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill={login.favourite ? 'currentColor' : 'none'}><path d="m12 2.8 2.9 5.9 6.5 1-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-1Z" /></svg>
        </button>
      </li>
    {/each}
  </ul>
  {#if !matches.length}
    <div class="sample-empty">
      <p>No matching logins</p>
      {#if filter !== 'All items'}
        <button class="button button-soft" type="button" onclick={showAll}>Search all items</button>
      {:else}
        <button class="button button-soft" type="button" onclick={clearSearch}>Show all logins</button>
      {/if}
    </div>
  {/if}

  <dialog class="download-dialog" bind:this={dialog} aria-labelledby="sample-detail-title" onclose={() => selected = null}>
    {#if selected}
      <div class="download-dialog-panel">
        <h2 id="sample-detail-title">{selected.name}</h2>
        <p>Fictional login in {selected.folder}</p>
        <dl>
          <dt>Username</dt><dd><bdi>{selected.username}</bdi></dd>
          <dt>Website</dt><dd>{selected.site}</dd>
          <dt>Note</dt><dd>{selected.note}</dd>
        </dl>
        <button type="button" class="button button-soft" onclick={() => dialog.close()}>Back to sample vault</button>
      </div>
    {/if}
  </dialog>
</section>

<style>
  button { font-family: inherit; cursor: pointer; }
  button:not(.button) { padding: 0; border: 0; color: inherit; background: transparent; transition: var(--control-transition); }
  .sample-heading, .sample-tools { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }
  .sample-heading h2 { margin: 0; font: var(--weight-bold) var(--type-5) / 1.2 var(--font-ui); color: inherit; letter-spacing: -.03em; }
  .sample-search { display: flex; align-items: center; flex: 1 1 18rem; min-width: 0; max-width: 30rem; min-height: 2.75rem; gap: var(--space-3); padding-inline: var(--space-3); border-radius: var(--radius-lg); color: var(--vault-muted); background: var(--vault-search); transition: var(--control-transition); }
  .sample-search:hover { background: var(--field-bg-hover); }
  .sample-search:focus-within { background: var(--field-bg-focus); box-shadow: var(--field-ring); }
  .sample-search input { flex: 1; min-width: 0; height: var(--control-h-md); padding: 0; border: 0; outline: none; background: transparent; font: inherit; color: var(--site-ink); scroll-margin-top: calc(var(--header-h) + var(--space-7)); }
  .sample-search input:focus { box-shadow: none; }
  .sample-search input::placeholder { color: var(--vault-muted); opacity: 1; }
  .sample-search input::-webkit-search-cancel-button { display: none; }
  .sample-search kbd, .sample-search button { display: grid; place-items: center; width: var(--space-5); height: var(--space-5); border-radius: var(--radius-sm); background: var(--vault-panel); font: var(--type-2) var(--font-ui); }
  .sample-search button { width: var(--control-h-md); height: var(--control-h-md); font-size: var(--type-5); background: transparent; }
  .sample-search button:hover, .sample-star:hover, .sample-filters button:hover { background: var(--control-hover); }
  .sample-tools { margin-block: var(--space-4); color: var(--vault-muted); font-size: var(--type-2); }
  .sample-filters { display: flex; max-width: 100%; padding: 3px; border-radius: var(--radius-lg); background: var(--vault-control); }
  .sample-filters button { min-height: calc(var(--control-h-md) - 6px); padding-inline: var(--space-3); border-radius: var(--radius-md); font: inherit; font-weight: var(--weight-medium); }
  .sample-filters button[aria-pressed="true"] { background: var(--vault-item); box-shadow: var(--shadow-btn); color: var(--site-ink); }
  .sample-results { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr)); gap: var(--space-3); margin: 0; padding: 0; list-style: none; }
  .sample-results li { display: flex; align-items: center; min-width: 0; min-height: 4.5rem; padding-right: var(--space-2); border-radius: var(--radius-xl); background: var(--vault-item); box-shadow: var(--shadow-btn); }
  .sample-results li:hover { background: color-mix(in srgb, var(--vault-item) 94%, var(--site-ink)); }
  .sample-login { flex: 1; min-width: 0; align-self: stretch; display: flex; align-items: center; gap: var(--space-3); text-align: left; font-size: var(--type-3); border-radius: inherit; }
  .sample-mark { display: grid; place-items: center; flex: 0 0 var(--space-6); margin-left: var(--space-4); font-weight: var(--weight-medium); }
  .sample-mark img { object-fit: contain; }
  .sample-identity { display: grid; gap: var(--space-1); min-width: 0; }
  .sample-identity bdi, .sample-folder { color: var(--vault-muted); font-size: var(--type-2); overflow-wrap: anywhere; }
  .sample-folder { margin-left: auto; }
  .sample-results .sample-star { display: grid; place-items: center; flex: none; width: 2.75rem; height: 2.75rem; border-radius: var(--radius-lg); color: var(--vault-muted); }
  .sample-results .sample-star[aria-pressed="true"] { color: var(--gold-text); }
  .sample-results button:active, .sample-filters button:active { background: var(--control-active-bg); }
  .sample-empty { display: grid; justify-items: center; gap: var(--space-3); padding-block: var(--space-5); }
  .sample-empty p, dl, dd { margin: 0; }
  dl { display: grid; grid-template-columns: auto 1fr; gap: var(--space-3) var(--space-4); padding-block: var(--space-4); border-block: 1px solid var(--border); font-size: var(--type-3); }
  dd { overflow-wrap: anywhere; }
  dt { color: var(--vault-muted); }
  @media (forced-colors: active) {
    .sample-filters button[aria-pressed="true"], .sample-star[aria-pressed="true"], .sample-search { border: 1px solid ButtonText; }
    .sample-search:focus-within { outline: var(--focus-outline); }
  }
  @media (max-width: 66rem) {
    .sample-search input { scroll-margin-top: 11rem; }
  }
  @media (max-width: 40rem) {
    .sample-search { min-width: 100%; gap: var(--space-2); }
    .sample-search input::placeholder { font-size: var(--type-2); }
    .sample-search kbd { display: none; }
    .sample-tools { margin-block: var(--space-3) var(--space-2); }
    .sample-filters { width: 100%; }
    .sample-filters button { flex: 1 0 auto; padding-inline: var(--space-1); min-height: var(--control-h-md); }
    .sample-results { gap: 0; }
    .sample-results li { min-height: 3.5rem; padding-right: 0; background: transparent; box-shadow: none; border-radius: var(--radius-md); }
    .sample-results li + li { border-top: 1px solid var(--border-soft); }
    .sample-mark { margin-left: 0; }
    .sample-folder { display: none; }
  }
  @media (max-width: 21rem) {
    .sample-search svg { display: none; }
    .sample-filters { display: grid; grid-template-columns: 1fr 1fr; }
    dl { grid-template-columns: 1fr; gap: var(--space-1); }
    dd + dt { margin-top: var(--space-2); }
  }
</style>
