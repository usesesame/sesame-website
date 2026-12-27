<script lang="ts">
  import { onMount, tick } from 'svelte'
  import { prefersReducedMotion } from 'svelte/motion'
  import type { TransitionConfig } from 'svelte/transition'
  import history from './lib/release-history.json'
  import { noteParts, releaseNotes, type NoteGroup } from './lib/release-notes'
  import { formatReleaseDate, releasesSince } from './lib/release-summary'
  import { releasesUrl } from './lib/source-links'

  const { limit }: { limit?: number } = $props()
  const notes = releaseNotes()
  let since = $state('')
  let interactive = $state(false)
  const newer = $derived(limit === undefined ? releasesSince(history, since) : history.slice(0, limit))
  let list: HTMLOListElement | undefined = $state()
  let resizing: Animation | undefined

  onMount(() => {
    interactive = true
    openLinkedNotes()
  })

  function openLinkedNotes() {
    const linked = list?.querySelector<HTMLDetailsElement>('li:target details')
    if (linked) linked.open = true
  }

  async function choose(version: string) {
    const before = list?.getBoundingClientRect().height ?? 0
    since = version
    resizing?.cancel()
    await tick()
    if (!list || prefersReducedMotion.current) return
    const { top, height } = list.getBoundingClientRect()
    const after = (list.children[newer.length]?.getBoundingClientRect().top ?? top + height) - top
    const closing = after < before
    const inView = Math.max(window.innerHeight - top, Math.min(before, after))
    resizing = list.animate(
      [{ height: Math.min(before, inView) + 'px' }, { height: Math.min(after, inView) + 'px' }],
      { duration: closing ? 280 : 340, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'forwards' },
    )
    const current = resizing
    current.onfinish = () => current.cancel()
  }

  const stayBehind: (row: Element) => TransitionConfig = () => ({ duration: prefersReducedMotion.current ? 0 : 240 })
</script>

<svelte:window onhashchange={openLinkedNotes} />

{#if limit === undefined}
  <div class="history-heading">
    <h2>Desktop changelog</h2>
    {#if interactive}
      <label>
        Show changes
        <select bind:value={() => since, choose}>
          <option value="">All releases</option>
          {#each history as entry (entry.version)}
            <option value={entry.version}>Since {entry.version}</option>
          {/each}
        </select>
      </label>
    {/if}
  </div>
{/if}

{#snippet line(text: string)}
  {#each noteParts(text) as part, index (index)}
    {#if part.kind === 'strong'}<strong>{part.text}</strong>{:else if part.kind === 'code'}<code>{part.text}</code>{:else if part.kind === 'link'}<a href={part.href} rel="noreferrer">{part.text}</a>{:else}{part.text}{/if}
  {/each}
{/snippet}

{#snippet everything(groups: NoteGroup[])}
  {#each groups as group, index (index)}
    <div class="note-group">
      {#if group.heading}<h4>{group.heading}</h4>{/if}
      {#each group.blocks as block, position (position)}
        {#if block.kind === 'text'}
          <p>{@render line(block.text)}</p>
        {:else}
          <svelte:element this={block.ordered ? 'ol' : 'ul'} class="changes">
            {#each block.items as item, place (place)}
              <li>{@render line(item)}</li>
            {/each}
          </svelte:element>
        {/if}
      {/each}
    </div>
  {/each}
{/snippet}

{#snippet ledger()}
  {#if newer.length}
    <ol class="ledger" class:headlines={limit !== undefined} bind:this={list}>
      {#each newer as entry (entry.version)}
        <li id={`version-${entry.version}`} out:stayBehind|global>
          {#if limit !== undefined}
            <a class="headline" href={`/releases#version-${entry.version}`}>
              <span class="ledger-meta">
                <span class="mono">{entry.version}</span>
                <time datetime={entry.publishedAt}>{formatReleaseDate(entry.publishedAt)}</time>
              </span>
              <h3>{entry.title}</h3>
            </a>
          {:else}
            <div class="ledger-meta">
              <a class="mono" href={`${releasesUrl}/tag/v${entry.version}`} rel="noreferrer" aria-label={`Release notes for Sesame ${entry.version} on GitHub`}>{entry.version}</a>
              <time datetime={entry.publishedAt}>{formatReleaseDate(entry.publishedAt)}</time>
            </div>
            <div>
              <h3>{entry.title}</h3>
              {#if notes[entry.version] && entry === history[0]}
                <div class="notes">{@render everything(notes[entry.version])}</div>
              {:else}
                <ul class="changes" class:single={entry.changes.length === 1}>
                  {#each entry.changes as change (change)}
                    <li>{change}</li>
                  {/each}
                </ul>
                {#if notes[entry.version]}
                  <details class="guide all-changes">
                    <summary>
                      Everything in {entry.version}
                      <span class="faq-toggle" aria-hidden="true"><span class="faq-bar"></span><span class="faq-bar"></span></span>
                    </summary>
                    <div class="guide-answer notes">{@render everything(notes[entry.version])}</div>
                  </details>
                {/if}
              {/if}
            </div>
          {/if}
        </li>
      {/each}
    </ol>
  {/if}
{/snippet}

{#if limit === undefined}
  <div class="history">
    <div role="status" class:count={newer.length}>
      {#if !newer.length}
        There are no releases newer than {since}.
      {:else if since}
        {newer.length === 1 ? 'One newer release' : `${newer.length} newer releases`}
      {/if}
    </div>
    {@render ledger()}
  </div>
{:else}
  {@render ledger()}
{/if}

<style>
  .history-heading, label { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }
  .history-heading { justify-content: space-between; margin-bottom: var(--space-5); }
  label { font-size: var(--type-ui); color: var(--text-2); }
  select { min-height: 44px; border: 1px solid transparent; border-radius: var(--radius-key); padding: 0 var(--space-3) 0 var(--space-4); background: var(--soft); color: var(--text); font: var(--weight-medium) 1rem/1.2 var(--font-ui); cursor: pointer; }
  select:hover { background: var(--soft-hover); }
  @supports (appearance: base-select) {
    select, select::picker(select) { appearance: base-select; }
    select { display: inline-flex; min-width: 11rem; align-items: center; justify-content: space-between; gap: var(--space-3); }
    select:open { background: var(--soft-press); }
    select::picker-icon { width: 8px; height: 8px; margin: -4px 2px 0 0; border: solid currentColor; border-width: 0 1.5px 1.5px 0; content: ''; transform: rotate(45deg); transition: transform var(--t-mid) var(--ease-out), margin var(--t-mid) var(--ease-out); }
    select:open::picker-icon { margin-top: 4px; transform: rotate(225deg); }
    select::picker(select) { min-width: anchor-size(width); max-height: 20rem; margin: 6px 0; position-try-order: normal; border: 0; border-radius: var(--radius-xl); padding: 5px; color: var(--text); background: var(--surface-raised); box-shadow: var(--shadow-pop); opacity: 0; transform: translateY(-6px); transition: opacity var(--t-press) ease, transform var(--t-mid) var(--ease-out), display var(--t-mid) allow-discrete, overlay var(--t-mid) allow-discrete; }
    select:open::picker(select) { opacity: 1; transform: none; }
    @starting-style {
      select:open::picker(select) { opacity: 0; transform: translateY(-6px); }
    }
    option { display: flex; min-height: 40px; align-items: center; justify-content: space-between; border-radius: var(--radius-md); padding: 0 var(--space-3); }
    option:is(:hover, :focus-visible) { outline: none; background: var(--control-active); }
    option:checked { font-weight: var(--weight-bold); }
    option::checkmark { order: 1; width: 5px; height: 10px; margin: 0 3px 2px 0; border: solid var(--accent-link); border-width: 0 2px 2px 0; content: ''; transform: rotate(45deg); }
  }
  .count { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .history { display: grid; align-items: start; }
  .history > * { grid-area: 1 / 1; min-width: 0; }
  .history > .ledger { position: relative; overflow: clip; }
  .headlines { overflow: clip; }
  .history > .ledger > li { position: relative; z-index: 0; }
  .history > .ledger > li::before { position: absolute; z-index: -1; inset: 0; background: color-mix(in srgb, var(--gold) 15%, transparent); content: ''; opacity: 0; }
  .headlines > li { display: block; padding: 0; }
  .headline { display: grid; grid-template-columns: 9rem minmax(0, 1fr); gap: var(--space-3) var(--space-5); align-items: center; padding: var(--space-5) var(--row-inset); text-decoration: none; transition: background-color var(--t-fast) ease; }
  .headline:hover { background: var(--surface-hover); }
  .headline:focus-visible { outline-offset: -4px; border-radius: var(--card-radius); }
  .headline .mono { color: var(--accent-link); font-size: var(--type-lead); }
  h3 { margin: 0; font-size: var(--type-title); line-height: 1.2; }
  .headline h3 { transition: color var(--t-fast) var(--ease-out); }
  .headline:is(:hover, :focus-visible) h3, li:target h3 { color: var(--accent-link); }
  .changes { display: grid; gap: var(--space-2); margin: var(--space-3) 0 0; max-width: var(--measure); padding-left: var(--space-4); color: var(--text-2); line-height: var(--leading-reading); }
  ul.changes { list-style-type: disc; }
  ul.changes.single { padding: 0; list-style: none; }
  .changes li { overflow-wrap: anywhere; text-wrap: pretty; }
  .changes li::marker { color: var(--text-muted); }
  .notes { display: grid; gap: var(--space-5); margin-top: var(--space-3); }
  .notes p { max-width: var(--measure); margin: var(--space-3) 0 0; color: var(--text-2); line-height: var(--leading-reading); text-wrap: pretty; }
  .notes h4 { margin: 0; color: var(--text); font: var(--weight-bold) var(--type-lead) / 1.3 var(--font-ui); }
  .note-group > :first-child { margin-top: 0; }
  .notes strong { color: var(--text); font-weight: var(--weight-bold); }
  .notes code { font-size: .9em; }
  .notes a { color: var(--accent-link); text-underline-offset: 3px; }
  .all-changes { max-width: var(--measure); margin-top: var(--space-3); }
  .all-changes summary { display: inline-flex; min-height: 44px; align-items: center; gap: var(--space-3); padding: 0; color: var(--accent-link); font: var(--weight-medium) var(--type-ui) / 1.4 var(--font-ui); }
  .all-changes summary:hover { background: none; }
  .all-changes summary .faq-toggle { position: static; }
  .all-changes .notes { padding: 0 0 var(--space-3); }
  @media (prefers-reduced-motion: no-preference) {
    @keyframes uncover { from { opacity: 0; } }
    @keyframes point-out { from, 45% { opacity: 1; } to { opacity: 0; } }
    .history > :not(.count, .ledger) { animation: uncover var(--t-mid) .14s ease backwards; }
    .history > .ledger > li:target::before { animation: point-out 1.4s ease-in-out; }
  }
  @media (max-width: 620px) {
    .headline { grid-template-columns: minmax(0, 1fr); gap: var(--space-2); padding-block: var(--space-4); }
  }
</style>
