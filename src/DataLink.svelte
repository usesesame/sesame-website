<script lang="ts">
  import { arrive } from './lib/arrive'

  const { joined }: { joined: boolean } = $props()
</script>

<div class="link" class:joined use:arrive={.8} aria-hidden="true">
  <svg class="computer" viewBox="0 0 200 128" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">
    <rect x="30" y="4" width="140" height="96" rx="11" fill="var(--shell)" />
    <rect x="38" y="12" width="124" height="80" rx="5" fill="var(--stage)" stroke="var(--fine)" />
    <g class="vault" stroke="none">
      <rect x="77" y="29" width="46" height="46" rx="13" fill="var(--gold)" />
      <g class="keyhole" fill="var(--gold-ink)">
        <circle cx="100" cy="47.5" r="7.5" />
        <path d="m97 51-3.5 12.5a1.5 1.5 0 0 0 1.5 2h10a1.5 1.5 0 0 0 1.5-2L103 51Z" />
      </g>
    </g>
    <path d="M10 106h180v5q0 9-9 9H19q-9 0-9-9Z" fill="var(--shell)" />
    <path d="M84 106q1 5 6 5h20q5 0 6-5" stroke="var(--fine)" />
  </svg>
  <div class="wire">
    <span class="cable"></span>
    <svg class="plug" viewBox="0 0 52 30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">
      <path d="M34 10h15M34 20h15" stroke-width="2.6" stroke-linecap="round" />
      <path d="M2 15q0-9 9-11h17q6 0 6 6v10q0 6-6 6H11Q2 24 2 15Z" fill="var(--shell)" />
    </svg>
    <span class="dot"></span><span class="dot"></span><span class="dot"></span>
  </div>
  <svg class="servers" viewBox="0 0 150 128" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">
    <path d="M22 50h-9q-7 0-7 7v14q0 7 7 7h9" fill="var(--shell)" />
    {#each [6, 46, 86] as y (y)}
      <g class="unit">
        <rect x="22" {y} width="122" height="36" rx="9" fill="var(--shell)" />
        <path d={`M98 ${y + 18}h28`} stroke="var(--fine)" stroke-width="5" stroke-dasharray=".1 8" />
        <circle class="light" cx="41" cy={y + 18} r="4" />
      </g>
    {/each}
  </svg>
</div>

<style>
  .link {
    --shell: color-mix(in srgb, var(--stage-ink) 9%, var(--stage));
    --fine: color-mix(in srgb, var(--stage-ink) 34%, var(--stage));
    --computer: clamp(112px, 17vw, 200px);
    --unit: calc(var(--computer) / 200);
    display: grid;
    grid-template-columns: var(--computer) minmax(0, 1fr) calc(var(--computer) * .75);
    align-items: center;
    margin-top: clamp(32px, 4.5vw, 64px);
    color: var(--stage-ink-2);
  }
  svg { display: block; width: 100%; height: auto; overflow: visible; }
  .wire { position: relative; height: calc(30 * var(--unit)); margin-inline: calc(-30 * var(--unit)) calc(-5 * var(--unit)); container-type: inline-size; }
  .cable { position: absolute; top: calc(50% - 1px); left: 0; width: calc(100% - 31 * var(--unit)); height: 2px; background: var(--gold); transform: scaleX(.62); transform-origin: left; }
  .plug { position: absolute; top: 0; left: calc(-2 * var(--unit)); width: calc(52 * var(--unit)); color: var(--gold); transform: translateX(calc((100cqw - 31 * var(--unit)) * .62)); }
  .dot { position: absolute; top: calc(50% - 4px); left: 0; width: 8px; height: 8px; border-radius: 50%; background: var(--gold); opacity: 0; }
  .servers { position: relative; color: var(--fine); }
  .light { fill: transparent; }
  .joined .cable { transform: none; }
  .joined .plug { transform: translateX(calc(100cqw - 31 * var(--unit))); }
  .joined .servers { color: var(--stage-ink-2); }
  .joined .light { fill: var(--gold); stroke: var(--gold); }
  .keyhole { transform-origin: 100px 49px; }
  @media (prefers-reduced-motion: no-preference) {
    .cable, .plug { transition: transform var(--t-in) var(--glide); }
    .servers { transition: color var(--t-slide) ease; }
    .light { transition: fill var(--t-fast) ease, stroke var(--t-fast) ease; }
    .joined .servers { transition-delay: .34s; }
    .joined .light { transition-delay: 1.02s; }
    .joined .unit:nth-of-type(2) .light { transition-delay: .82s; }
    .joined .unit:nth-of-type(3) .light { transition-delay: 1.18s; }
    .joined .dot { animation: carry .72s .34s cubic-bezier(.45, 0, .55, 1) both; }
    .joined .dot:nth-of-type(3) { animation-delay: .46s; }
    .joined .dot:nth-of-type(4) { animation-delay: .58s; }
    @keyframes carry {
      from { opacity: 0; transform: none; }
      12%, 86% { opacity: 1; }
      to { opacity: 0; transform: translateX(calc(100cqw - 12px)); }
    }
    .link:global(.waiting) .cable { transform: scaleX(0); }
    .link:global(.waiting) .plug { opacity: 0; transform: none; }
    .link:global(.arrived) .keyhole { animation: turn .8s .1s var(--glide) backwards; }
    @keyframes turn { from { transform: rotate(-90deg); } }
  }
</style>
