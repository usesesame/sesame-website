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
