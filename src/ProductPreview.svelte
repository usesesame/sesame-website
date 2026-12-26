<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion'
  import { MediaQuery } from 'svelte/reactivity'
  import ProductPicture from './ProductPicture.svelte'
  import { placeLift, type Lifts } from './lib/lifts'

  const { name, narrow, alt, width, height, lifts, raised = false }: {
    name: string
    narrow: boolean
    alt: string
    width: number
    height: number
    lifts?: Lifts
    raised?: boolean
  } = $props()

  const phone = new MediaQuery('max-width: 720px')
  const view = $derived(narrow && phone.current ? lifts?.narrow : lifts?.wide)

  let trigger: HTMLAnchorElement
  let dialog: HTMLDialogElement
  let full: HTMLImageElement
  let zoom: Animation | undefined
  let closing = $state(false)

  function expand(event: MouseEvent) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !dialog.showModal) return
    const original = trigger.querySelector('img')
    if (!original?.naturalWidth) return
    event.preventDefault()
    const source = original.getBoundingClientRect()
    full.src = original.currentSrc
    full.width = original.naturalWidth
    full.height = original.naturalHeight
    dialog.showModal()
    if (prefersReducedMotion.current || !full.animate) return

    const target = full.getBoundingClientRect()
    const scale = source.width / target.width
    const crop = Math.max(0, source.bottom - trigger.getBoundingClientRect().bottom) / scale
    zoom = full.animate([
      { transform: 'translate(' + (source.left - target.left) + 'px, ' + (source.top - target.top) + 'px) scale(' + scale + ')', clipPath: 'inset(0 0 ' + crop + 'px 0)' },
      { transform: 'none', clipPath: 'inset(0)' },
    ], { duration: 360, easing: 'cubic-bezier(.22,.75,.22,1)' })
    zoom.onfinish = () => {
      if (zoom && zoom.playbackRate < 0) dialog.close()
    }
  }

  function dismiss(event: Event) {
    event.preventDefault()
    if (!zoom || prefersReducedMotion.current) {
      dialog.close()
      return
    }
    if (closing) return
    closing = true
    zoom.playbackRate = -1.5
    if (zoom.playState === 'finished') zoom.play()
  }

  function restore() {
    zoom?.cancel()
    zoom = undefined
    closing = false
    trigger.focus({ preventScroll: true })
  }
</script>

<a
  class="plate-figure"
  class:raised
  bind:this={trigger}
  aria-haspopup="dialog"
  aria-label={'Enlarge screenshot. ' + alt}
  href={'/screenshots/' + name + '.png'}
  onclick={expand}
>
  <ProductPicture {name} {narrow} {alt} {width} {height} />
  {#if view}
    <span class="veil" aria-hidden="true"></span>
    {#each view.rows as row, index (index)}
      {@const place = placeLift(row, view.size)}
      <span class="lift" aria-hidden="true" style:left={place.left} style:top={place.top} style:width={place.width} style:height={place.height} style:--order={index}>
        <span class="lift-picture" style:width={place.scale} style:transform={place.shift}>
          <ProductPicture {name} {narrow} alt="" {width} {height} />
        </span>
      </span>
    {/each}
  {/if}
</a>

<dialog class="preview" class:closing
  bind:this={dialog}
  aria-label={alt}
  oncancel={dismiss}
  onclose={restore}
  onclick={(event) => { if (event.target === dialog) dismiss(event) }}
>
  <button type="button" class="button button-soft" onclick={dismiss}>Close</button>
  <button type="button" class="enlarged" aria-label="Close screenshot" onclick={dismiss}>
    <img bind:this={full} {alt} />
  </button>
</dialog>

<style>
  .plate-figure { position: relative; cursor: zoom-in; }
  .veil, .lift { position: absolute; opacity: 0; pointer-events: none; }
  .veil { inset: 0; border-radius: var(--radius-lg); background: var(--site-backdrop); }
  .lift { overflow: clip; border-radius: .75rem; box-shadow: var(--shadow-pop); }
  .lift-picture { position: absolute; top: 0; left: 0; }
  .lift-picture :global(picture) { overflow: visible; border-radius: 0; box-shadow: none; }
  .lift-picture :global(img) { width: 100%; max-height: none; }
  .raised .veil { opacity: .44; }
  .raised .lift { opacity: 1; scale: 1.06; }
  .plate-figure:focus-visible { outline-offset: -4px; }
  :global(html:has(dialog.preview[open])) { overflow: hidden; }
  dialog { inset: 0; width: 100%; max-width: none; height: 100%; max-height: none; padding: 0; margin: 0; border: 0; background: transparent; overflow: hidden; cursor: zoom-out; }
  dialog[open] { display: grid; place-items: center; }
  dialog::backdrop { background: var(--backdrop); backdrop-filter: blur(6px); }
  .button {
    --site-soft: color-mix(in srgb, var(--site-ink) 9%, var(--vault-panel));
    --site-soft-hover: color-mix(in srgb, var(--site-ink) 14%, var(--vault-panel));
    --site-soft-active: color-mix(in srgb, var(--site-ink) 19%, var(--vault-panel));
    position: absolute; right: var(--space-4); top: var(--space-3); z-index: 1;
  }
  .enlarged { display: block; padding: 0; border: none; border-radius: var(--radius-lg); background: transparent; cursor: zoom-out; }
  .enlarged img { display: block; width: auto; height: auto; max-width: calc(100vw - 32px); max-height: calc(100dvh - 144px); border-radius: var(--radius-lg); box-shadow: var(--shadow-modal); transform-origin: top left; }
  @media (prefers-reduced-motion: no-preference) {
    .veil { transition: opacity var(--t-mid) ease; }
    .lift { transition: opacity var(--t-fast) ease .12s, scale var(--t-mid) var(--ease-out); }
    .raised .veil { transition: opacity var(--t-in) ease; }
    .raised .lift { transition: opacity var(--t-fast) ease, scale var(--t-arrival) var(--glide) calc(60ms + var(--order, 0) * 90ms); }
    dialog::backdrop, .button { transition: opacity var(--t-mid) ease; }
    dialog.closing::backdrop, dialog.closing .button { opacity: 0; }
    @starting-style {
      dialog[open]::backdrop, dialog[open] .button { opacity: 0; }
    }
  }
</style>
