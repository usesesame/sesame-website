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
  label { font-size: var(--type-3); color: var(--text-2); }
  select { min-height: 44px; border: 1px solid var(--field-border); border-radius: var(--control-radius); padding: 0 var(--space-3); background: var(--field-bg); color: var(--text-heading); font: 1rem var(--font-ui); cursor: pointer; }
  .count { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .headlines > li { display: block; padding: 0; }
  .headline { display: grid; grid-template-columns: 9rem minmax(0, 1fr); gap: var(--space-3) var(--space-5); align-items: center; padding-block: var(--space-5); text-decoration: none; }
  .headline .mono { color: var(--accent-link); font-size: var(--type-4); }
  h3 { margin: 0; font-size: var(--type-5); line-height: 1.2; }
  .headline h3 { transition: color var(--t-fast) var(--ease-out); }
  .headline:is(:hover, :focus-visible) h3, li:target h3 { color: var(--accent-link); }
  .headline:is(:hover, :focus-visible) h3 { text-decoration: underline; text-underline-offset: .2em; text-decoration-thickness: 1px; }
  ul { display: grid; gap: var(--space-2); margin: var(--space-3) 0 0; max-width: var(--measure); padding-left: var(--space-4); color: var(--text-2); line-height: var(--leading-reading); }
  ul.single { padding: 0; list-style: none; }
  ul li { text-wrap: pretty; }
  ul li::marker { color: var(--accent-link); }
  @media (max-width: 620px) {
    .headline { grid-template-columns: minmax(0, 1fr); gap: var(--space-2); padding-block: var(--space-4); }
  }
</style>
