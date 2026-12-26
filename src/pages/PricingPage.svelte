<script lang="ts">
  import { onMount } from 'svelte'
  import FaqItem from '../FaqItem.svelte'
  import FeatureIcon from '../FeatureIcon.svelte'
  import { arrive } from '../lib/arrive'
  import type { ProductPlan } from '../lib/product'
  import { planFeatures, pricingFaqEntries, productFacts } from '../lib/product-facts'
  import { loadPlans, loadStatus, productState } from '../lib/product-state.svelte'
  import { accountUrl } from '../lib/runtime-config'

  const facts = $derived(productFacts(productState.status))
  const syncInterestUrl = accountUrl('/support?category=billing&intent=sync#new-request')
  const faq = $derived(pricingFaqEntries(facts.syncAvailable))

  function euros(amount: number) {
    const cents = Math.round(amount * 100)
    return `€${cents % 100 === 0 ? cents / 100 : (cents / 100).toFixed(2)}`
  }

  function period(plan: ProductPlan) {
    return plan.billing === 'one_time' ? 'once' : plan.billing === 'monthly' ? 'a month' : plan.billing === 'yearly' ? 'a year' : ''
  }

  function annualSaving(plan: ProductPlan) {
    return plan.annualPrice ? Number(plan.price) * 12 - Number(plan.annualPrice) : 0
  }

  onMount(() => {
    void loadStatus()
    void loadPlans()
  })
</script>

<section class="page-hero pricing-hero">
  <h1>The app is <span class="word-free">free<svg class="free-underline" viewBox="0 0 180 22" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M4 14 C 24 4, 38 19, 60 11 C 82 3, 98 18, 122 10 C 144 3, 158 16, 176 9" pathLength="1" /></svg></span></h1>
  <p class="intro">You can host Sync yourself for free. You only pay if you want us to run the server.</p>
</section>

<section class="chapter price-plates" aria-label="The app and optional hosting">
  {#each productState.plans as plan (plan.id ?? plan.name)}
    <article class="price-plate">
      <h2 class="price-name">{plan.name}
        {#if plan.id !== 'free'}
          <span class="price-tag" class:current={plan.available}>{plan.available ? 'Open' : 'Not open yet'}</span>
        {/if}
      </h2>
      <p class="price-figure">
        <strong>{euros(Number(plan.price))}</strong>
        <span class="price-period">
          {#if period(plan)}{period(plan)}{:else if plan.id === 'free'}No account required{/if}
          {#if plan.id === 'sync' && plan.annualPrice}
            <span class="price-or">or {euros(Number(plan.annualPrice))} a year{#if annualSaving(plan) > 0}, which saves {euros(annualSaving(plan))}{/if}</span>
          {/if}
        </span>
      </p>
      <p class="price-desc">{plan.description}</p>
      <div class="price-action">
        {#if plan.id === 'free'}
          {#if facts.publicDownload}
            <a class="button button-xl" href="/releases">Download for Windows and Linux</a>
          {:else}
            <a class="button button-xl button-soft" href="/#product">See what it does</a>
          {/if}
        {:else if plan.available}
          <a class="button button-xl button-soft" href={accountUrl('/account') || '/roadmap#sync'} rel={accountUrl('/account') ? 'nofollow' : undefined}>Set up Sync</a>
        {:else if syncInterestUrl}
          <a class="button button-xl button-soft" href={syncInterestUrl} rel="nofollow">Tell us you want Sync</a>
          <p>You cannot pay for Sync yet, and telling us does not start a subscription.</p>
        {:else}
          <a class="button button-xl button-soft" href="/roadmap#sync">Read about Sync</a>
          <p>You cannot pay for Sync yet.</p>
        {/if}
      </div>
      {#snippet features()}
        <ul class="price-includes" use:arrive={.15}>
          {#each planFeatures.get(plan.id) ?? [] as feature (feature.label)}
            <li><FeatureIcon name={feature.icon} />{feature.label}</li>
          {:else}
            {#each plan.includes as item (item)}<li>{item}</li>{/each}
          {/each}
        </ul>
      {/snippet}
      {#if planFeatures.has(plan.id) || plan.includes.length}
        <details class="guide plan-features">
          <summary>
            What's included in {plan.name}?
            <span class="faq-toggle" aria-hidden="true"><span class="faq-bar"></span><span class="faq-bar"></span></span>
          </summary>
          {@render features()}
        </details>
        {@render features()}
      {/if}
    </article>
  {/each}
</section>

<section class="chapter pricing-faq">
  <h2 class="section-heading">Questions about pricing</h2>
  <div class="faq-block">
    {#each faq as entry (entry.question)}
      <FaqItem question={entry.question} initiallyOpen={entry.initiallyOpen}>
        <p>{entry.answer} {#if entry.syncInterestLink && syncInterestUrl}You can <a href={syncInterestUrl} rel="nofollow">tell us you want it</a>.{/if}</p>
      </FaqItem>
    {/each}
  </div>
</section>

<style>
  @media (prefers-reduced-motion: no-preference) {
    @keyframes icon-draw {
      from { stroke-dasharray: 1 2; stroke-dashoffset: 1.02; }
      to { stroke-dasharray: 1 2; stroke-dashoffset: 0; }
    }
    .price-includes { --begin: .5s; --step: 50ms; --stroke: .36s; --detail: 80ms; }
    .price-includes li:nth-child(2) { --line: 1; }
    .price-includes li:nth-child(3) { --line: 2; }
    .price-includes li:nth-child(4) { --line: 3; }
    .price-includes li:nth-child(5) { --line: 4; }
    .price-includes li:nth-child(6) { --line: 5; }
    .price-includes li:nth-child(n + 7) { --line: 6; }
    .price-plate > .price-includes:not(:global(.waiting)) :global(svg > *), .plan-features[open] :global(svg > *) { animation: icon-draw var(--stroke) var(--ease-out) calc(var(--begin) + var(--line, 0) * var(--step)) backwards; }
    .price-plate > .price-includes :global(svg > :nth-child(n + 2)), .plan-features[open] :global(svg > :nth-child(n + 2)) { animation-delay: calc(var(--begin) + var(--line, 0) * var(--step) + var(--detail)); }
    .price-plate > .price-includes:global(.waiting) :global(svg) { opacity: 0; }
    .price-plate > .price-includes:global(.arrived) { --begin: 0s; --step: 70ms; }
    .plan-features .faq-bar { transition: transform var(--t-mid) var(--glide), background-color var(--t-fast) ease; }
    .plan-features[open] .faq-bar { transition-duration: var(--t-slide), var(--t-fast); }
    .plan-features::details-content { transition: block-size var(--t-mid) var(--glide), content-visibility var(--t-mid) allow-discrete; }
    .plan-features[open]::details-content { transition-duration: var(--t-slide); }
    .plan-features .price-includes { --begin: 0s; --step: 20ms; --stroke: .18s; --detail: 40ms; }
  }
</style>
