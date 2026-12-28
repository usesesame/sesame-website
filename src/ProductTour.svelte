<script lang="ts">
  import { onMount } from 'svelte'
  import ProductPreview from './ProductPreview.svelte'
  import { glideTo, stopGlide } from './lib/glide'
  import type { Lifts } from './lib/lifts'
  import { tourStep } from './lib/tour-step'

  const views: {
    label: string
    shot: string
    title: string
    detail: string
    width: number
    height: number
    alt: string
    lifts: Lifts
  }[] = [
    {
      label: 'Vault',
      shot: 'vault-window',
      title: 'Find the right account',
      detail: 'If you use Figma at home and at work, one search brings up both logins.',
      width: 1260,
      height: 790,
      alt: 'The desktop vault with separate work and home logins for Figma, next to favourites, recent items and folders',
      lifts: {
        wide: { size: [2520, 1580], rows: [[440, 378, 634, 112], [440, 714, 634, 112]] },
        narrow: { size: [744, 1242], rows: [[36, 728, 672, 224]] },
      },
    },
    {
      label: 'Security',
      shot: 'shot-security',
      title: 'See what needs attention',
      detail: 'Sesame lists weak and reused passwords, and sites that offer two-step verification.',
      width: 1000,
      height: 660,
      alt: 'Security shows three logins that need a look, one with a weak password and two with a reused one',
      lifts: {
        wide: { size: [2000, 1320], rows: [[728, 892, 1128, 362], [216, 1126, 448, 80]] },
        narrow: { size: [744, 1242], rows: [[44, 236, 656, 342]] },
      },
    },
    {
      label: 'Activity',
      shot: 'shot-activity',
      title: 'Check recent activity',
      detail: 'See when a login was filled or copied. If Sesame refuses a site that looks like one of yours, it says so here.',
      width: 1000,
      height: 660,
      alt: 'Activity shows a login filled on github.com, a copied password, and a fill that Sesame refused on a lookalike site',
      lifts: {
        wide: { size: [2000, 1320], rows: [[240, 364, 1616, 220], [240, 698, 1616, 108]] },
        narrow: { size: [744, 1242], rows: [[44, 432, 656, 300], [44, 846, 656, 262]] },
      },
    },
    {
      label: 'Backups',
      shot: 'shot-backups',
      title: 'Know your backup opens',
      detail: 'Sesame can open a backup and count the logins inside without changing your vault. Save a copy to another drive too.',
      width: 1000,
      height: 660,
      alt: 'Backups shows a backup from two days ago that opens fine with 12 logins inside',
      lifts: {
        wide: { size: [2000, 1320], rows: [[240, 754, 1616, 126]] },
        narrow: { size: [744, 1242], rows: [[44, 670, 656, 214]] },
      },
    },
  ]

  let tour: HTMLElement
  let stage: HTMLDivElement
  let controls: HTMLDivElement
  let pinned = $state(false)
  let active = $state(0)
  let transitioning = $state(false)
  let position = $state(0)
  let settled = $state(false)
  let jumping = false
  let stride = 0
  let top = 0

  function offset() {
    return top - tour.getBoundingClientRect().top
  }

  function select(index: number) {
    if (active !== index) transitioning = true
    active = index
  }

  function update() {
    if (!pinned || jumping) return
    const distance = offset()
    const step = Math.min(views.length - 1, distance / stride)
    settled = Math.abs(step - Math.max(0, Math.round(step))) < .32
    position = Math.min(views.length - 1, Math.max(0, distance / stride))
    select(tourStep(distance, stride, views.length, active))
  }

  function visit(index: number) {
    stopGlide()
    jumping = true
    settled = false
    position = index
    select(index)
    glideTo(window.scrollY - offset() + index * stride, () => {
      jumping = false
      update()
    })
  }

  onMount(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const header = document.querySelector<HTMLElement>('.site-header')
    const panels = tour.querySelectorAll<HTMLElement>('.tour-view')
    function measure() {
      const headerHeight = header?.offsetHeight ?? 0
      const available = window.innerHeight - headerHeight
      const height = controls.offsetHeight + Math.max(...Array.from(panels, panel => panel.offsetHeight))
      const fits = !reduced.matches && height + 24 <= available
      if (pinned !== fits || jumping) stopGlide()
      if (!fits) transitioning = false
      pinned = fits
      top = Math.round(headerHeight + Math.max(12, (available - height) / 2))
      stride = Math.round(Math.min(520, Math.max(280, available * .5)))
      tour.style.setProperty('--stage-top', top + 'px')
      tour.style.setProperty('--clearance', (top - headerHeight) + 'px')
      tour.style.setProperty('--travel', stride * (views.length - 1) + 'px')
      update()
    }
    const resize = new ResizeObserver(measure)
    resize.observe(stage)
    if (header) resize.observe(header)
    measure()
    const near = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      near.disconnect()
      for (const picture of tour.querySelectorAll('img')) {
        picture.loading = 'eager'
        picture.decode().catch(() => {})
      }
    }, { rootMargin: '50%' })
    near.observe(tour)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', measure)
    reduced.addEventListener('change', measure)
    return () => {
      near.disconnect()
      resize.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', measure)
      reduced.removeEventListener('change', measure)
    }
  })
</script>

<section id="product" class="tour" class:pinned class:transitioning bind:this={tour} aria-label="Inside the desktop app">
  <div class="tour-stage" bind:this={stage}>
    <div class="tour-controls" bind:this={controls} role="group" aria-label="Desktop views" style:--step={position || null}>
      {#each views as view, index (view.shot)}
        <button type="button" aria-current={index === active ? 'step' : undefined} aria-controls={'view-' + view.shot} onclick={() => visit(index)}>
          {view.label}
        </button>
      {/each}
    </div>
    <div class="tour-views">
      {#each views as view, index (view.shot)}
        <article class="tour-view" class:current={index === active} class:past={index < active}
          id={'view-' + view.shot} inert={pinned && index !== active}>
          <div class="tour-copy">
            <h2 class="section-heading">{view.title}</h2>
            <p>{view.detail}</p>
          </div>
          <ProductPreview name={view.shot} narrow alt={view.alt} width={view.width} height={view.height}
            lifts={pinned ? view.lifts : undefined} raised={pinned && settled && index === active} />
        </article>
      {/each}
    </div>
  </div>
</section>

<style>
  .tour {
    width: min(var(--site-width), calc(100% - 64px));
    margin: var(--space-5) auto 0;
  }
  .tour-stage { position: relative; }
  .tour-controls {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    position: absolute;
    inset-inline: 0;
    isolation: isolate;
    width: min(100%, 38rem);
    margin-inline: auto;
    padding: 4px;
    border-radius: 1rem;
    background: var(--field-bg);
    visibility: hidden;
  }
  .tour-controls button {
    min-height: var(--control-lg);
    background: transparent;
    border: 0;
    border-radius: .75rem;
    color: var(--text-2);
    font: var(--weight-medium) var(--type-4) / 1.4 var(--font-ui);
    padding: 0;
    cursor: pointer;
    outline-offset: -3px;
  }
  .tour-controls button:hover, .tour-controls button[aria-current] { color: var(--text); }
  .tour-controls::before {
    content: "";
    position: absolute;
    inset: 4px auto 4px 4px;
    z-index: -1;
    width: calc((100% - 8px) / 4);
    border-radius: .75rem;
    background: var(--key);
    box-shadow: var(--chip);
    transform: translateX(calc(var(--step, 0) * 100%));
  }
  .tour-views { display: grid; align-items: center; gap: var(--space-7); }
  .tour-view {
    transition: none;
    display: grid;
    grid-template-columns: minmax(0, 4fr) minmax(0, 7fr);
    gap: clamp(32px, 5vw, 88px);
    align-items: center;
    padding-top: clamp(32px, 6svh, 72px);
  }
  .tour-copy p {
    margin: var(--space-5) 0 0;
    font-size: var(--type-lede);
    line-height: var(--leading-reading);
    color: var(--text-2);
    text-wrap: pretty;
  }
  .pinned { scroll-margin-top: var(--stage-top, var(--header-h)); margin-top: max(var(--space-5), var(--clearance, 0px)); }
  .pinned::after { content: ""; display: block; height: var(--travel, 0); }
  .pinned .tour-stage { position: sticky; top: var(--stage-top, auto); }
  .pinned .tour-controls { position: relative; visibility: visible; }
  .pinned .tour-view { grid-area: 1 / 1; }
  .pinned .tour-view:not(.current) { pointer-events: none; }
  .pinned .tour-view:not(.current) :is(.tour-copy > *, :global(.plate-figure)) { opacity: 0; }
  .pinned .current { z-index: 1; }
  @media (prefers-reduced-motion: no-preference) {
    .tour-controls button { transition: color var(--t-fast) ease; }
    .tour-controls::before { transition: transform var(--t-slide) var(--glide); }
    .tour { view-timeline: --tour; }
    .transitioning .tour-copy > * { transition: opacity .1s ease, transform var(--t-arrival) var(--glide); }
    .transitioning .current .tour-copy > * { transition: opacity .26s ease .1s, transform var(--t-arrival) var(--glide) 40ms; }
    .transitioning .current .tour-copy > p { transition-delay: .15s, 90ms; }
    .transitioning .tour-view > :global(.plate-figure) { transition: opacity .26s ease, transform var(--t-arrival) var(--glide); }
    .transitioning .current > :global(.plate-figure) { transition: opacity .2s ease .05s, transform var(--t-arrival) var(--glide); }
    .pinned .tour-view:not(.current) .tour-copy > * { transform: translateY(40px); }
    .pinned .tour-view.past:not(.current) .tour-copy > * { transform: translateY(-28px); }
    .pinned .tour-view:not(.current) > :global(.plate-figure) { transform: translateY(24%); }
    .pinned .tour-view.past:not(.current) > :global(.plate-figure) { transform: translateY(-3%) scale(.9); }
    @supports (animation-timeline: view()) and (animation-range: entry 0% entry 80%) {
      @keyframes window-approach { from { scale: .84; } }
      .tour-view > :global(.plate-figure) {
        transform-origin: 50% 30%;
        animation: window-approach var(--ease-out) both;
        animation-timeline: --tour;
        animation-range: entry 8% entry 78%;
      }
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .tour-controls::before, .tour-controls button { transition: none; }
  }
  @media (max-width: 760px) {
    .tour { width: calc(100% - 32px); }
    .tour-view { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto 1fr; gap: var(--space-5); padding-top: var(--space-6); }
    .tour-controls button { font-size: clamp(.8125rem, 3.8vw, 1rem); }
    .tour-copy { text-align: center; }
    .tour-copy h2 { margin-inline: auto; font-size: clamp(1.75rem, 7vw, 2.5rem); }
    .tour-copy p { margin: var(--space-3) auto 0; max-width: 43ch; font-size: var(--type-reading); text-wrap: balance; }
  }
</style>
