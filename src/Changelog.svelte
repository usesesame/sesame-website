<script lang="ts">
  import { onMount } from 'svelte'
  import history from './lib/release-history.json'
  import { formatReleaseDate, releasesSince } from './lib/release-summary'
  import { releasesUrl } from './lib/source-links'

  const { limit }: { limit?: number } = $props()
  let since = $state('')
  let interactive = $state(false)
  const entries = $derived(limit === undefined ? releasesSince(history, since) : history.slice(0, limit))

  onMount(() => { interactive = true })
</script>

{#if limit === undefined}
  <div class="history-heading">
    <h2>Desktop changelog</h2>
    {#if interactive}
      <label>
        Show changes
        <select bind:value={since}>
          <option value="">All releases</option>
          {#each history as entry (entry.version)}
            <option value={entry.version}>Since {entry.version}</option>
          {/each}
        </select>
      </label>
    {/if}
  </div>
  <div role="status" class:count={entries.length}>
    {#if !entries.length}
      There are no releases newer than {since}.
    {:else if since}
      {entries.length === 1 ? 'One newer release' : `${entries.length} newer releases`}
    {/if}
  </div>
{/if}

{#if entries.length}
  <ol class="ledger" class:headlines={limit !== undefined}>
    {#each entries as entry (entry.version)}
      <li id={`version-${entry.version}`}>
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
            <ul class:single={entry.changes.length === 1}>
              {#each entry.changes as change (change)}
                <li>{change}</li>
              {/each}
            </ul>
          </div>
        {/if}
      </li>
    {/each}
  </ol>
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
  .headlines { overflow: clip; }
  .headlines > li { display: block; padding: 0; }
  .headline { display: grid; grid-template-columns: 9rem minmax(0, 1fr); gap: var(--space-3) var(--space-5); align-items: center; padding: var(--space-5) var(--row-inset); text-decoration: none; transition: background-color var(--t-fast) ease; }
  .headline:hover { background: var(--surface-hover); }
  .headline:focus-visible { outline-offset: -4px; border-radius: var(--card-radius); }
  .headline .mono { color: var(--accent-link); font-size: var(--type-lead); }
  h3 { margin: 0; font-size: var(--type-title); line-height: 1.2; }
  .headline h3 { transition: color var(--t-fast) var(--ease-out); }
  .headline:is(:hover, :focus-visible) h3, li:target h3 { color: var(--accent-link); }
  ul { display: grid; gap: var(--space-2); margin: var(--space-3) 0 0; max-width: var(--measure); padding-left: var(--space-4); color: var(--text-2); line-height: var(--leading-reading); }
  ul.single { padding: 0; list-style: none; }
  ul li { text-wrap: pretty; }
  ul li::marker { color: var(--text-muted); }
  @media (max-width: 620px) {
    .headline { grid-template-columns: minmax(0, 1fr); gap: var(--space-2); padding-block: var(--space-4); }
  }
</style>
