<script lang="ts">
  import { onMount } from 'svelte'
  import { arrive } from './lib/arrive'
  import { orbit, orbitAngle } from './lib/import-orbit'
  import { importGroups } from './lib/import-sources'

  const tracks = [importGroups[0].sources, [...importGroups[1].sources, ...importGroups[2].sources]]
  type Source = typeof tracks[number][number]
  let interactive = $state(false)
  let list = $state(false)
  const missing = $state<string[]>([])
  let tabStop = $state.raw(tracks[0][0])
  let picked = $state.raw<Source>()
  let preview = $state.raw<Source>()
  const current = $derived(preview ?? picked)
  const exploring = $derived(interactive && !list)
  onMount(() => { interactive = true })

  function watchLogos(node: HTMLElement) {
    const failed = (event: Event) => {
      if (!(event.target instanceof HTMLImageElement)) return
      const file = event.target.dataset.logo
      if (file && !missing.includes(file)) missing.push(file)
    }
    node.addEventListener('error', failed, true)
    return { destroy: () => node.removeEventListener('error', failed, true) }
  }

  function switchLayout() {
    list = !list
    tabStop = tracks[0][0]
    preview = picked = undefined
  }

  function select(source: Source) {
    picked = picked === source ? undefined : source
    preview = undefined
  }

  function browse(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      preview = picked = undefined
      return
    }
    const direction = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : 0
    if (!direction || !(event.target instanceof HTMLButtonElement)) return
    const orbit = event.target.closest('.orbit')
    if (!orbit) return
    const buttons = Array.from(orbit.querySelectorAll('button'))
    event.preventDefault()
    buttons[(buttons.indexOf(event.target) + direction + buttons.length) % buttons.length].focus()
  }
</script>

{#snippet logo(source: Source)}
  {#if missing.includes(source.logo)}
    <span class="initial">{source.name.slice(0, 2)}</span>
  {:else if source.logo}
    <img data-logo={source.logo} src={`/imports/${source.logo}`} alt="" width="44" height="44" loading="lazy" draggable="false" />
  {:else}
    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m9 15 6-6m-5-2 2-2a5 5 0 1 1 7 7l-2 2M7 10l-2 2a5 5 0 1 0 7 7l2-2"/></svg>
  {/if}
{/snippet}

<div class="import-intro">
  <h2 class="section-heading">Move your passwords to Sesame</h2>
  <p class="lede">{#if exploring}Choose a logo to see which file to export.{:else}Export your passwords from your current app.{/if} Open the file in Sesame to review your items before saving.</p>
  {#if interactive}
    <button class="text-link layout-switch" type="button" aria-controls="import-sources" onclick={switchLayout}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
        {#if exploring}
          <path d="M3 5h.5M3 12h.5M3 19h.5M8 5h13M8 12h13M8 19h13"/>
        {:else}
          <ellipse cx="12" cy="12" rx="11" ry="6" transform="rotate(-24 12 12)"/><circle cx="12" cy="12" r="2"/>
        {/if}
      </svg>
      {exploring ? 'View as list' : 'Explore logos'}
    </button>
  {/if}
</div>

<div class="import-guide" id="import-sources" use:watchLogos>
  {#if exploring}
    <div class="orbit" use:orbit use:arrive role="toolbar" aria-label="Supported imports">
      {#each tracks as track, ring (ring)}
        <div class="track" class:inner={ring === 0}>
          {#each track as source, index (source.name)}
            <button type="button" class="source" class:active={current === source}
              tabindex={tabStop === source ? 0 : -1}
              aria-pressed={picked === source} aria-label={`${source.name}, ${source.format}`}
              style:--angle={orbitAngle(index, track.length) + 'deg'}
              style:--order={index}
              onpointerenter={event => { if (event.pointerType === 'mouse' && !event.buttons) preview = source }}
              onpointerleave={() => { preview = undefined }}
              onfocus={event => {
                if (event.currentTarget.matches(':focus-visible')) {
                  preview = source
                  tabStop = source
                }
              }}
              onblur={() => { preview = undefined }}
              onkeydown={browse}
              onclick={() => select(source)}
            >
              {@render logo(source)}
            </button>
          {/each}
        </div>
      {/each}
      <div class="hub" aria-hidden="true">
        <img class="emblem" class:inspecting={current} data-logo="sesame.webp" src={missing.includes('sesame.webp') ? '/favicon.svg' : '/imports/sesame.webp'} alt="" width="128" height="128" loading="lazy" draggable="false" />
        {#if current}
          <div class="format">
            <strong>{current.name}</strong>
            <span>{current.format}</span>
          </div>
        {/if}
      </div>
    </div>
  {:else}
    {#each importGroups as group (group.name)}
      <section>
        <h3>{group.name}</h3>
        <dl>
          {#each group.sources as source (source.name)}
            <div>
              <dt>{@render logo(source)}{source.name}</dt>
              <dd>{source.format}</dd>
            </div>
          {/each}
        </dl>
      </section>
    {/each}
  {/if}
  <p class="logo-note">Sesame is not affiliated with these products. Their names and logos belong to their owners.</p>
</div>

<style>
  @property --reach { syntax: '<number>'; inherits: true; initial-value: 1; }
  .import-intro { padding-top: clamp(44px, 7vw, 128px); }
  .lede { text-wrap: pretty; }
  .layout-switch { min-height: 44px; margin-top: var(--space-3); padding: 0; border: 0; background: none; font-family: var(--font-ui); cursor: pointer; }
  .import-guide { container-type: inline-size; }
  .orbit {
    --tilt: 43deg;
    --bank: -13deg;
    position: relative;
    aspect-ratio: 1.17;
    overflow: clip;
    touch-action: pan-y pinch-zoom;
    user-select: none;
    cursor: grab;
  }
  .track {
    --radius: 41.5cqw;
    --plane: rotateZ(calc(var(--bank) + var(--lean, 0deg))) rotateX(calc(var(--tilt) + var(--pitch, 0deg)));
    position: absolute;
    inset: 0;
    perspective: 190cqw;
    perspective-origin: 50% 46%;
    pointer-events: none;
  }
  .track::before {
    content: "";
    position: absolute;
    top: 46%;
    left: 50%;
    width: calc(2 * var(--radius));
    aspect-ratio: 1;
    border-radius: 50%;
    border: 1px solid var(--border);
    transform: translate(-50%, -50%) var(--plane);
  }
  .inner { --radius: 25.5cqw; }
  .source {
    --turn: calc(var(--angle, 0deg) + var(--spin, 0deg) - (var(--reach) - 1) * 150deg);
    position: absolute;
    top: 46%;
    left: 50%;
    display: grid;
    place-items: center;
    width: clamp(48px, 10cqw, 76px);
    aspect-ratio: 1;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: var(--site-backdrop);
    color: var(--site-ink);
    transform: translate(-50%, -50%) var(--plane) rotateZ(var(--turn)) translateX(calc(var(--radius) * var(--reach))) rotateZ(calc(-1 * var(--turn))) rotateX(calc(-1 * (var(--tilt) + var(--pitch, 0deg)))) rotateZ(calc(-1 * (var(--bank) + var(--lean, 0deg))));
    cursor: pointer;
    pointer-events: auto;
  }
  .inner .source { --turn: calc(var(--angle, 0deg) - var(--spin, 0deg) + (var(--reach) - 1) * 150deg); }
  .orbit:global(.dragging), .orbit:global(.dragging) .source { cursor: grabbing; }
  .source :is(img, svg) { width: clamp(27px, 6.8cqw, 54px); height: auto; aspect-ratio: 1; pointer-events: none; }
  .initial { font: var(--weight-bold) var(--type-ui) var(--font-ui); }
  .source.active { outline: 1px solid var(--accent-link); }
  .source:focus-visible { outline: 2px solid var(--focus-ring); }
  .hub { position: absolute; top: 46%; left: 50%; width: 30%; transform: translate(-50%, -50%); pointer-events: none; text-align: center; }
  .emblem { display: block; width: 21cqw; height: auto; margin: auto; }
  .emblem.inspecting { opacity: 0; }
  .format { position: absolute; inset: 0; display: grid; align-content: center; gap: var(--space-2); }
  .format strong { font: var(--weight-regular) clamp(15px, 4cqw, 34px) / 1.05 var(--font-display); color: var(--site-ink); text-wrap: balance; }
  .format span { font: clamp(12px, 2.3cqw, 18px) / 1.3 var(--font-code); color: var(--accent-link); }
  .orbit + .logo-note { margin: var(--space-4) auto 0; text-align: center; text-wrap: balance; }
  section + section { margin-top: var(--space-6); }
  h3 { margin: 0 0 var(--space-2); font-size: var(--type-title); }
  dl { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 var(--space-6); margin: 0; border-radius: var(--card-radius); padding: var(--space-1) var(--row-inset); background: var(--surface); box-shadow: var(--shadow-card); }
  dl div { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-3); border-top: 1px solid var(--border-soft); }
  dl div:nth-child(-n + 2) { border-top-color: transparent; }
  dt { display: flex; align-items: center; gap: var(--space-3); color: var(--site-ink); font-size: var(--type-ui); font-weight: var(--weight-medium); }
  img, svg { flex: none; object-fit: contain; }
  dt :is(img, svg) { width: 22px; height: 22px; }
  img:not(.emblem) { border-radius: 23%; }
  dd { margin: 0; color: var(--text-muted); font: var(--type-2) var(--font-code); white-space: nowrap; }
  @media (prefers-color-scheme: dark) {
    img[src$="1password.ico"] { filter: invert(1); }
  }
  @media (prefers-reduced-motion: no-preference) {
    .orbit:not(:global(.dragging)) .source, .track::before { transition: transform .34s var(--ease-out); }
    .source :is(img, svg), .emblem { transition: transform .32s var(--ease-out), opacity var(--t-fast) ease; }
    .source.active :is(img, svg) { transform: scale(1.13); }
    .emblem.inspecting { transform: scale(.85); }
    .orbit:global(.waiting) .source { opacity: 0; }
    .orbit:global(.waiting) .track::before { opacity: 0; }
    .orbit:global(.arrived) .source { animation: gather 1.3s calc(var(--order, 0) * 40ms) cubic-bezier(.3, .55, .15, 1) backwards; }
    .orbit:global(.arrived) .inner .source { animation-delay: calc(120ms + var(--order, 0) * 40ms); }
    .orbit:global(.arrived) .track::before { animation: ring-appear var(--t-arrival) .5s ease backwards; }
    @keyframes gather {
      from { --reach: 1.7; opacity: 0; }
      22% { opacity: 1; }
    }
    @keyframes ring-appear { from { opacity: 0; } }
    .format { animation: format-enter var(--t-fast) ease-out both; }
    @keyframes format-enter { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: none; } }
  }
  @media (max-width: 980px) {
    .import-intro { padding-top: 0; }
    .import-guide { width: min(100%, 680px); margin-inline: auto; }
  }
  @container (max-width: 540px) {
    .orbit { --tilt: 28deg; --bank: -10deg; aspect-ratio: 1; }
    .hub { width: 34%; }
    .track { --radius: 41cqw; }
    .inner { --radius: 25cqw; }
    dl { grid-template-columns: minmax(0, 1fr); }
    dl div:nth-child(2) { border-top-color: var(--border-soft); }
  }
  @container (max-width: 390px) {
    .source { width: 44px; }
  }
  @container (max-width: 350px) {
    .orbit { --tilt: 12deg; }
    .hub { width: 35%; }
  }
</style>
