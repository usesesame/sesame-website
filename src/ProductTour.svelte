<script lang="ts">
  import { onMount } from 'svelte'
  import ProductPreview from './ProductPreview.svelte'
  import { glideTo, stopGlide } from './lib/glide'
  import { tourStep } from './lib/tour-step'

  const views = [
    {
      label: 'Vault',
      shot: 'vault-window',
      narrow: true,
      title: 'Find the right account',
      detail: 'If you use Figma at home and at work, one search brings up both logins.',
      width: 1260,
      height: 790,
      alt: 'The desktop vault with separate work and personal logins for Figma, GitHub and Google',
    },
    {
      label: 'Security',
      shot: 'shot-security',
      narrow: false,
      title: 'See what needs attention',
      detail: 'Find weak or reused passwords. See where you can turn on two-factor authentication.',
      width: 536,
      height: 597,
      alt: 'Security groups findings by type and lists sites that offer two-factor authentication',
    },
    {
      label: 'Activity',
      shot: 'shot-activity',
      narrow: false,
      title: 'Check recent activity',
      detail: 'See when you copied a password, filled a login or denied a request. Sesame groups repeated actions together.',
      width: 536,
      height: 597,
      alt: 'Activity groups six refused terminal requests and shows when a one-time code was copied',
    },
    {
      label: 'Backups',
      shot: 'shot-backups',
      narrow: true,
      title: 'Test your backup',
      detail: 'Save an encrypted copy to another drive. Run a recovery drill to make sure it opens without replacing your vault.',
      width: 1000,
      height: 660,
      alt: 'Backups shows recovery health and options to save a snapshot or run a recovery drill',
    },
  ]

  let tour: HTMLElement
  let stage: HTMLDivElement
  let controls: HTMLDivElement
  let pinned = $state(false)
  let active = $state(0)
  let transitioning = $state(false)
  let position = $state(0)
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
    position = Math.min(views.length - 1, Math.max(0, distance / stride))
    select(tourStep(distance, stride, views.length, active))
  }

  function visit(index: number) {
    stopGlide()
    jumping = true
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
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', measure)
    reduced.addEventListener('change', measure)
    return () => {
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
          <span aria-hidden="true">0{index + 1}</span>{view.label}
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
          <ProductPreview name={view.shot} narrow={view.narrow} alt={view.alt} width={view.width} height={view.height} />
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
    width: 100%;
    visibility: hidden;
    overflow: hidden;
  }
  .tour-controls button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-3);
    background: transparent;
    border: 0;
    color: var(--text-muted);
    font: var(--weight-medium) var(--type-4) / 1.4 var(--font-ui);
    padding: var(--space-4) 0;
    cursor: pointer;
    outline-offset: -4px;
  }
  .tour-controls span { font: var(--type-2) var(--font-code); }
  .tour-controls button:hover, .tour-controls button[aria-current] { color: var(--site-ink); }
  .tour-controls button[aria-current] span { color: var(--gold-text); }
  .tour-controls::before, .tour-controls::after {
    content: "";
    position: absolute;
    bottom: 0;
    width: 100%;
    height: 1px;
    background: var(--border);
  }
  .tour-controls::after {
    width: 25%;
    height: 2px;
    background: var(--gold);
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
  .pinned .tour-view:not(.current) { opacity: 0; pointer-events: none; }
  .pinned .current { z-index: 1; }
  @media (prefers-reduced-motion: no-preference) {
    .tour-controls button, .tour-controls span { transition: color .36s ease; }
    .tour-controls::after { transition: transform .46s cubic-bezier(.2, .65, .25, 1); }
    .transitioning .tour-view {
      transition: opacity .46s ease-in-out, transform .64s cubic-bezier(.33, 0, .17, 1);
    }
    .pinned .tour-view:not(.current) { transform: translateY(36px); }
    .pinned .tour-view.past:not(.current) { transform: translateY(-36px); }
    .pinned .tour-view.current { transition-delay: .035s, 0s; }
    .transitioning .tour-copy { transition: opacity .28s ease-in-out; }
    .pinned .tour-view:not(.current) .tour-copy { opacity: 0; }
    .pinned .current .tour-copy { transition-delay: .11s; }
  }
  @media (prefers-reduced-motion: reduce) {
    .tour-controls::after, .tour-controls button, .tour-controls span, .tour-copy { transition: none; }
  }
  @media (max-width: 760px) {
    .tour { width: calc(100% - 32px); }
    .tour-view { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto 1fr; gap: var(--space-5); padding-top: var(--space-6); }
    .tour-controls button { font-size: clamp(.8125rem, 3.8vw, 1rem); }
    .tour-controls span { display: none; }
    .tour-copy { text-align: center; }
    .tour-copy h2 { margin-inline: auto; font-size: clamp(1.75rem, 7vw, 2.5rem); }
    .tour-copy p { margin: var(--space-3) auto 0; max-width: 43ch; font-size: var(--type-reading); text-wrap: balance; }
  }
</style>
