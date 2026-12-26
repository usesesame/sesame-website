<script lang="ts">
  import { untrack, type Snippet } from 'svelte'

  const { question, children, initiallyOpen = false }: { question: string; children?: Snippet; initiallyOpen?: boolean } = $props()
  let open = $state(untrack(() => initiallyOpen))
  const uid = $props.id()
  const answerId = `faq-answer-${uid}`
</script>

<div class="faq-item" class:open>
  <h3>
    <button type="button" aria-expanded={open} aria-controls={answerId} onclick={() => (open = !open)}>
      <span>{question}</span>
      <span class="faq-toggle" aria-hidden="true"><span class="faq-bar"></span><span class="faq-bar"></span></span>
    </button>
  </h3>
  <div id={answerId} class="faq-answer" inert={!open} aria-hidden={!open}>
    <div>{@render children?.()}</div>
  </div>
</div>

<style>
  @media (prefers-reduced-motion: no-preference) {
    .faq-answer { transition: grid-template-rows var(--t-mid) var(--glide); }
    .faq-bar { transition: transform var(--t-mid) var(--glide), background-color var(--t-fast) ease; }
    .open .faq-answer { transition-duration: var(--t-slide); }
    .open .faq-bar { transition-duration: var(--t-slide), var(--t-fast); }
  }
</style>
