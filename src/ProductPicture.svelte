<script lang="ts">
  export let name: string
  export let alt: string
  export let width: number
  export let height: number
  export let narrow = false
  export let eager = false
  export let priority = false
  export let onFailure: () => void = () => {}

  let darkFailed = false
  $: base = `/screenshots/${name}`

  function handleError() {
    if (!darkFailed && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      darkFailed = true
      return
    }
    onFailure()
  }
</script>

<picture>
  {#if narrow}
    {#if !darkFailed}
      <source type="image/avif" media="(max-width: 720px) and (prefers-color-scheme: dark)" srcset={`${base}-narrow-dark.avif`} width="372" height="621" />
      <source type="image/png" media="(max-width: 720px) and (prefers-color-scheme: dark)" srcset={`${base}-narrow-dark.png`} width="372" height="621" />
    {/if}
    <source type="image/avif" media="(max-width: 720px)" srcset={`${base}-narrow.avif`} width="372" height="621" />
    <source type="image/png" media="(max-width: 720px)" srcset={`${base}-narrow.png`} width="372" height="621" />
  {/if}
  {#if !darkFailed}
    <source type="image/avif" media="(prefers-color-scheme: dark)" srcset={`${base}-dark.avif`} />
    <source type="image/png" media="(prefers-color-scheme: dark)" srcset={`${base}-dark.png`} />
  {/if}
  <source type="image/avif" srcset={`${base}.avif`} />
  <img src={`${base}.png`} {alt} {width} {height} loading={eager ? 'eager' : 'lazy'} fetchpriority={priority ? 'high' : undefined} decoding="async" on:error={handleError} />
</picture>
