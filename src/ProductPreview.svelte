<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion'
  import ProductPicture from './ProductPicture.svelte'

  const { name, narrow, alt, width, height }: {
    name: string
    narrow: boolean
    alt: string
    width: number
    height: number
  } = $props()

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
  bind:this={trigger}
  aria-haspopup="dialog"
  aria-label={'Enlarge screenshot. ' + alt}
  href={'/screenshots/' + name + '.png'}
  onclick={expand}
>
  <ProductPicture {name} {narrow} {alt} {width} {height} />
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
  .plate-figure { cursor: zoom-in; }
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
    dialog::backdrop, .button { transition: opacity var(--t-mid) ease; }
    dialog.closing::backdrop, dialog.closing .button { opacity: 0; }
    @starting-style {
      dialog[open]::backdrop, dialog[open] .button { opacity: 0; }
    }
  }
</style>
