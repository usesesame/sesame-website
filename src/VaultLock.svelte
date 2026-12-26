<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion'
  import { entranceFrame, lockFrame } from './lib/lock-frames'

  const { frame }: { frame: number } = $props()
  let arrival = $state<string | null>(null)
  let ready = $state(false)
  const pose = $derived(lockFrame(ready ? frame : 0))

  $effect(() => {
    if (prefersReducedMotion.current || ready) return
    const images = ['/sesame-turn.webp', '/sesame-open.webp'].map(src => {
      const image = new Image()
      image.src = src
      return image.decode()
    })
    void Promise.all(images).then(() => ready = true, () => ready = false)
  })

  function present(node: HTMLElement) {
    const animation = node.getAnimations().find(item => item instanceof CSSAnimation && item.animationName === 'lock-settle')
    if (!animation || prefersReducedMotion.current || window.scrollY || location.hash) return
    const delay = animation.effect?.getTiming().delay ?? 0
    const turnStart = delay + 75
    const elapsed = () => Number(animation.currentTime) - turnStart
    const sheet = new Image()
    sheet.src = '/sesame-arrival.webp'
    let request = 0
    let disposed = false
    let time = 0
    const draw = () => {
      if (animation.playState !== 'running' || prefersReducedMotion.current) {
        arrival = null
        return
      }
      time = Math.max(time, elapsed() + frame * 35)
      arrival = entranceFrame(time)
      if (arrival) request = requestAnimationFrame(draw)
    }
    void sheet.decode().then(() => {
      if (!disposed && !frame && elapsed() <= 0) draw()
    }, () => {})
    return {
      destroy() {
        disposed = true
        cancelAnimationFrame(request)
      },
    }
  }
</script>

<svelte:head>
  <link rel="preload" as="image" href="/sesame-arrival.webp" media="(prefers-reduced-motion: no-preference)" />
</svelte:head>

<span use:present class="mechanism" aria-hidden="true" class:raised={pose.shackle !== null}>
  <span class="render" class:turning={arrival !== null}>
    <img class="hero-lock" src="/sesame-lock.webp" alt="" width="1560" height="1300" fetchpriority="high" />
    {#if arrival}
      <span class="entrance" style:background-position={arrival}></span>
    {/if}
    {#if !arrival && pose.shackle}
      <span class="shackle" style:background-position={pose.shackle}></span>
    {/if}
    {#if !arrival && pose.cylinder}
      <span class="cylinder" style:background-position={pose.cylinder}></span>
    {/if}
  </span>
</span>

<style>
  .mechanism { display: block; position: relative; flex: none; width: 1.94em; height: 2.45em; }
  .render { position: absolute; width: 2.94em; left: 52.8%; top: 0; transform: translateX(-50%); }
  .mechanism .hero-lock { display: block; width: 100%; height: auto; pointer-events: none; }
  .turning .hero-lock { visibility: hidden; }
  .entrance { position: absolute; inset: 0; background: url('/sesame-arrival.webp') no-repeat 0 0 / 600% 500%; }
  .hero-lock, .entrance { mask-image: linear-gradient(transparent, black 12%, black 93%, transparent), linear-gradient(to right, transparent, black 22%, black 74%, transparent); mask-composite: intersect; }
  .mechanism.raised .hero-lock { clip-path: inset(43% 0 0); }
  .shackle, .cylinder { position: absolute; pointer-events: none; }
  .shackle { top: 0; left: 20%; width: 75%; height: 52%; background: url('/sesame-open.webp') no-repeat 0 0 / 400% 800%; mask-image: linear-gradient(transparent, black 1.5%, black 94%, transparent); }
  .cylinder { top: 50%; left: 28.75%; width: 30%; height: 39%; background: url('/sesame-turn.webp') no-repeat 0 0 / 400% 600%; mask-image: radial-gradient(ellipse, black 89%, transparent 99%); }
</style>
