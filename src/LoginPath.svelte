<script lang="ts">
  import { onMount } from 'svelte'
  import { prefersReducedMotion } from 'svelte/motion'

  const { syncAvailable }: { syncAvailable: boolean } = $props()
  let drawing: SVGSVGElement
  let fresh = $state(true)
  let held = $state(false)
  let clearing = false

  const scenesOf = (choice: string) => Array.from(drawing.querySelectorAll<SVGGElement>('.' + choice))
  const moving = (scene: Element) => scene.getAnimations({ subtree: true }).some(move => move instanceof CSSAnimation)

  function rewind(scenes: SVGGElement[]) {
    for (const scene of scenes) scene.classList.add('rewound')
    drawing.getBoundingClientRect()
    for (const scene of scenes) scene.classList.remove('rewound')
    fresh = false
  }

  async function replay({ currentTarget }: { currentTarget: HTMLInputElement }) {
    const scenes = scenesOf(currentTarget.value)
    if (clearing || prefersReducedMotion.current || scenes.some(moving)) return
    clearing = true
    const cleared = scenes.flatMap(scene => Array.from(scene.querySelectorAll('.stays')))
      .map(part => part.animate({ opacity: 0 }, { duration: 140, fill: 'forwards' }))
    await Promise.all(cleared.map(part => part.finished))
    rewind(scenes)
    for (const part of cleared) part.cancel()
    clearing = false
  }

  function settle({ target, propertyName }: TransitionEvent) {
    if (propertyName !== 'visibility' || !(target instanceof SVGGElement)) return
    if (getComputedStyle(target).visibility === 'hidden') rewind([target])
  }

  onMount(() => {
    const unseen = document.hidden
    let first = true
    const watch = new IntersectionObserver(entries => {
      held = entries[entries.length - 1].intersectionRatio < .5
      if (first && (held || unseen)) rewind(['save', 'fill', 'sync'].flatMap(scenesOf))
      first = false
    }, { threshold: .5 })
    watch.observe(drawing)
    return () => watch.disconnect()
  })
</script>

{#snippet card()}
  <g transform="matrix(1 .32 0 1 0 0)" stroke="currentColor">
    <rect x="-24" y="-15" width="48" height="30" rx="5" fill="var(--site-backdrop)" />
    <path d="M1-5h15M1 5h9" stroke-width="3.4" />
    <g clip-path="url(#login-card)" stroke="var(--gold-ink)">
      <rect class="seal" x="-24" y="-15" width="48" height="30" rx="5" fill="var(--gold)" />
    </g>
    <path class="seal-key" d="M-2.3 1.4a5 5 0 1 1 4.6 0l2 6.8h-8.6Z" fill="var(--gold-ink)" stroke="none" />
  </g>
{/snippet}

<figure class:fresh class:held>
  <div class="choices" role="radiogroup" aria-label="Follow a login">
    <label><input type="radio" name="login-path" value="save" checked aria-describedby="save-caption" onclick={replay} />Save a login</label>
    <label><input type="radio" name="login-path" value="fill" aria-describedby="fill-caption" onclick={replay} />Fill a login</label>
    <label><input type="radio" name="login-path" value="sync" aria-describedby="sync-caption" onclick={replay} />Sync devices</label>
  </div>

  <svg bind:this={drawing} ontransitionend={settle} viewBox="0 0 540 238" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
    <clipPath id="login-card"><rect x="-25" y="-16" width="50" height="32" rx="6" /></clipPath>
    <g class="laptop">
      <g transform="matrix(1 .32 -.14 1 77 10)">
        <rect x="4" y="-2" width="166" height="114" rx="8" fill="var(--shade)" />
        <rect width="166" height="114" rx="8" fill="var(--shell)" />
        <rect x="6" y="6" width="154" height="102" rx="4" fill="var(--site-backdrop)" />
        <path d="M7 22h152M48 22v85" stroke="var(--fine)" />
        <g fill="currentColor" stroke="none">
          <circle cx="15" cy="14" r="2" /><circle cx="22" cy="14" r="2" /><circle cx="29" cy="14" r="2" />
        </g>
        <path d="M16 35h23M16 44h17M16 53h21M16 62h11M16 95h15" stroke-width="3" stroke="var(--fine)" />
        <rect x="62" y="36" width="23" height="23" rx="6" fill="var(--gold)" stroke="none" />
        <path d="M72 48a4 4 0 1 1 3 0l2 7h-7Z" fill="var(--gold-ink)" stroke="none" />
        <path d="M94 42h32M94 52h43" stroke-width="4" />
        <rect x="62" y="70" width="82" height="20" rx="5" stroke="var(--fine)" />
        <path d="M71 80h47" stroke-width="4" stroke-dasharray=".1 7" />
        <g class="fill passing">
          <rect x="62" y="70" width="82" height="20" rx="6" fill="var(--gold)" />
          <path class="tick approve stays" pathLength="1" d="m96.5 80.5 5 4 9.5-11" stroke="var(--gold-ink)" stroke-width="2.6" />
        </g>
      </g>
      <path d="M5 159v5q0 5 7 7l150 48q6 2 12-1l57-34v-8" fill="var(--shade)" />
      <path d="m5 159 56-35 170 52-57 34q-6 4-13 1Z" fill="var(--shell)" />
      <g transform="matrix(1 .32 -.82 .5 68 133)" stroke-width="2">
        <rect width="143" height="34" rx="3" fill="var(--shade)" />
        <path d="M0 9h143M0 18h143M0 26h143M11 0v9m11-9v9m11-9v9m11-9v9m11-9v9m11-9v9m11-9v9m11-9v9m11-9v9m11-9v9m11-9v9m11-9v9M16 9v9m11-9v9m11-9v9m11-9v9m11-9v9m11-9v9m11-9v9m11-9v9m11-9v9m11-9v9m11-9v9M21 18v8m11-8v8m11-8v8m11-8v8m11-8v8m11-8v8m11-8v8m11-8v8m11-8v8m11-8v8M38 26v8m67-8v8" stroke-width="1.25" />
        <rect x="48" y="39" width="48" height="19" rx="3" />
      </g>
      <path d="m201 198 9-5m5-3 3-2" />
    </g>

    <path d="m237 147 51-29 40 13 40-23" stroke="var(--fine)" stroke-dasharray="4 5" />
    <circle cx="237" cy="147" r="4" fill="var(--site-backdrop)" />
    <circle cx="368" cy="108" r="4" fill="var(--site-backdrop)" />
    <g class="save vault">
      <path d="m378 77 46-26q4-3 10-1l90 29q5 2 5 8v96q0 5-6 8l-44 25Z" fill="var(--gold)" />
      <path d="m479 111 49-28v102l-49 28Z" fill="var(--gold-ink)" opacity=".18" stroke="none" />
      <path d="m475 110 50-28" />
      <g transform="matrix(1 .32 0 1 375 76)">
        <rect width="107" height="108" rx="9" fill="var(--gold)" />
        <rect x="9" y="9" width="89" height="90" rx="6" fill="var(--glint)" />
        <g stroke-width="1.2">
          <rect x="12" y="12" width="86" height="87" rx="5" fill="var(--inside-back)" />
          <path d="M12 17v77l16-14V13H17q-5 0-5 4Z" fill="var(--inside-wall)" />
          <path d="m13 96 15-16h70v14q0 5-5 5H17q-3 0-4-3Z" fill="var(--inside-floor)" />
        </g>
        <g transform="matrix(1 -.32 0 1 -375 44)">
          <g class="stored"><g class="card">{@render card()}</g></g>
        </g>
        <g class="door" transform="translate(12 12)">
          <g class="door-inner">
            <rect width="86" height="87" rx="3" fill="var(--gold)" />
            <rect width="86" height="87" rx="3" fill="var(--gold-ink)" opacity=".18" stroke="none" />
            <rect x="11" y="10" width="64" height="67" rx="3" />
          </g>
          <g class="door-outer">
            <rect width="86" height="87" rx="5" fill="var(--gold)" />
            <path d="M77 19v48" stroke-width="4" />
            <path d="M77 19v48" stroke="var(--glint)" stroke-width="1" />
            <circle cx="40" cy="42" r="26" fill="var(--glint)" />
            <circle cx="38" cy="43" r="25" fill="var(--gold)" />
            <path class="keyhole" d="M35 42a9 9 0 1 1 6 0l4 16H31Z" fill="var(--gold-ink)" stroke="none" />
          </g>
          <rect class="door-top" width="86" height="9" fill="var(--gold)" />
          <rect class="door-end" width="9" height="87" fill="var(--gold)" />
          <g class="hinges">
            <rect x="-7" y="8" width="11" height="19" rx="3" fill="var(--shell)" />
            <rect x="-7" y="57" width="11" height="19" rx="3" fill="var(--shell)" />
          </g>
        </g>
      </g>
    </g>
    <g class="fill window">
      <g transform="matrix(1 -.34 0 1 377 93)">
        <g class="pane">
          <rect x="-6" y="-3" width="146" height="118" rx="8" fill="var(--shade)" />
          <rect width="146" height="118" rx="8" fill="var(--shell)" />
          <path d="M0 21h146" />
          <path d="M11 11h20" stroke-width="4" stroke-dasharray=".1 8" />
          <rect x="23" y="37" width="100" height="16" rx="4" fill="var(--site-backdrop)" />
          <rect x="23" y="61" width="100" height="16" rx="4" fill="var(--site-backdrop)" />
          <path class="typed stays" d="M32 45h53" stroke-width="3" stroke-dasharray=".1 6" />
          <path class="typed second stays" d="M32 69h47" stroke-width="3" stroke-dasharray=".1 6" />
          <rect x="46" y="86" width="54" height="18" rx="6" fill="var(--gold)" />
          <path class="tick stays" pathLength="1" d="m66 94 5 5 9-9" stroke="var(--gold-ink)" stroke-width="2.6" />
        </g>
      </g>
    </g>
    <g class="sync stack">
      {#each [76, 38, 0] as y (y)}
        <g transform={'translate(378 ' + (y + 53) + ')'}>
          <path d="M0 30 55 0l94 30v28l-54 31L0 59Z" fill="var(--shell)" />
          <path d="m95 60 54-30v28L95 89Z" fill="var(--shade)" />
          <path d="m0 30 95 30M44 58l41 13" />
          <path d="m114 58 27-16" stroke-width="6" stroke-dasharray="1 5" />
          <circle cx="14" cy="49" r="4" fill="var(--gold)" />
          <circle cx="27" cy="53" r="3" />
        </g>
      {/each}
    </g>
    <g class="save passing">
      <g class="carried"><g class="card">{@render card()}</g></g>
    </g>
    <g class="fill passing">
      <path class="dots" d="m237 147 51-29 40 13 40-23" stroke-width="5" stroke-dasharray=".1 9 .1 9 .1 9 .1 300" />
    </g>
    <g class="sync passing">
      <g class="copy stays">
        <g class="box" stroke="var(--gold-ink)">
          <g transform="translate(-23.5 -15.9)">
            <path d="M1-.5 13.5-7.7q1.5-.8 3-.3L45 1q2 .7 2 2.5v26q0 1.7-1.5 2.5L32 40Z" fill="var(--gold)" />
            <path d="M32 10.2 47 1.7v29.5l-15 9Z" fill="var(--gold-ink)" opacity=".18" stroke="none" />
            <path d="m31.5 10 14-8" />
            <g transform="matrix(1 .32 0 1 0 0)">
              <rect width="32" height="30" rx="4" fill="var(--gold)" />
              <circle cx="16" cy="15" r="10" fill="var(--gold)" />
              <path d="M14.3 15.5a4 4 0 1 1 3.4 0l1.5 5.5h-6.4Z" fill="var(--gold-ink)" stroke="none" />
            </g>
          </g>
        </g>
      </g>
    </g>
  </svg>

  <figcaption>
    <p id="save-caption" class="save">You can save a login offline. The desktop app encrypts it before writing it to your vault file.</p>
    <p id="fill-caption" class="fill">You check the site in the desktop app. Once you approve, the extension fills the login without storing the password.</p>
    <p id="sync-caption" class="sync">Sync is off by default. If you turn it on, {syncAvailable ? 'the server' : 'a server you run'} receives an encrypted copy of your vault that it cannot open.</p>
  </figcaption>
</figure>

<style>
  @property --swing { syntax: '<angle>'; inherits: true; initial-value: 0deg; }
  figure {
    --shell: color-mix(in srgb, var(--accent-link) 10%, var(--site-backdrop));
    --shade: color-mix(in srgb, var(--accent-link) 32%, var(--site-backdrop));
    --fine: color-mix(in srgb, var(--accent-link) 65%, var(--site-backdrop));
    --glint: color-mix(in srgb, var(--gold) 45%, #fff);
    --inside-back: color-mix(in srgb, var(--gold) 34%, var(--gold-ink));
    --inside-wall: color-mix(in srgb, var(--gold) 50%, var(--gold-ink));
    --inside-floor: color-mix(in srgb, var(--gold) 66%, var(--gold-ink));
    display: grid;
    margin: 0;
    min-width: 0;
    gap: var(--space-4);
  }
  svg { grid-row: 1; width: 100%; color: var(--accent-link); }
  g.save { stroke: var(--gold-ink); }
  .choices {
    position: relative;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    isolation: isolate;
    padding: 4px;
    border-radius: 1rem;
    background: var(--field-bg);
  }
  .choices::before {
    content: "";
    position: absolute;
    inset: 4px auto 4px 4px;
    z-index: -1;
    width: calc((100% - 8px) / 3);
    border-radius: .75rem;
    background: var(--key);
    box-shadow: var(--chip);
  }
  label {
    position: relative;
    text-align: center;
    font: var(--weight-medium) var(--type-ui)/1.4 var(--font-ui);
    color: var(--text-2);
    padding-block: .6875rem;
    cursor: pointer;
  }
  input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; margin: 0; }
  label:has(:focus-visible) { border-radius: .75rem; outline: 2px solid var(--focus-ring); outline-offset: -3px; }
  label:has(:checked), label:hover { color: var(--text); }
  .choices:has([value="fill"]:checked)::before { transform: translateX(100%); }
  .choices:has([value="sync"]:checked)::before { transform: translateX(200%); }
  figcaption { display: grid; text-align: center; }
  p {
    grid-area: 1/1;
    max-width: 52ch;
    margin: 0 auto;
    font-size: var(--type-reading);
    line-height: var(--leading-reading);
    color: var(--text-2);
    text-wrap: pretty;
  }
  .save { --here: 1; --story: running; }
  .fill, .sync, figure:has([value="fill"]:checked, [value="sync"]:checked) .save { --here: 0; --story: paused; visibility: hidden; }
  figure:has([value="fill"]:checked) .fill, figure:has([value="sync"]:checked) .sync { --here: 1; --story: running; visibility: visible; }
  .carried, .stored, .dots { visibility: hidden; }
  .copy { offset: path("M146 82C186 94 208 163 237 147L283 121Q288 118 294 120L321 129Q328 131 334 127.5L368 108 428 73.5Q442 66 452.75 68") 100% 0deg; }
  .door { --swing: 0deg; --face: calc(cos(var(--swing)) - .48 * sin(var(--swing))); --toward: calc(.42 * sin(var(--swing))); --edge: min(1, 2.5 * sin(var(--swing))); --edge-x: calc(var(--edge) * (.48 * cos(var(--swing)) + sin(var(--swing)))); --edge-y: calc(var(--edge) * -.42 * cos(var(--swing))); }
  .door-outer { transform: matrix(var(--face), var(--toward), 0, 1, 0, 0); opacity: calc(var(--face) * 999); }
  .hinges { opacity: calc(var(--face) * 6); }
  .door-inner { transform: matrix(var(--face), var(--toward), 0, 1, calc(9 * var(--edge-x)), calc(9 * var(--edge-y))); }
  .door-top { transform: matrix(var(--face), var(--toward), var(--edge-x), var(--edge-y), 0, 0); }
  .door-end { transform: matrix(var(--edge-x), var(--edge-y), 0, 1, calc(86 * var(--face)), calc(86 * var(--toward))); }
  @media (prefers-reduced-motion: no-preference) {
    .choices::before { transition: transform var(--t-slide) var(--glide); }
    label { transition: color var(--t-fast) ease; }
    .held { --held: paused; }
    .vault, .window, .stack, .passing { opacity: var(--here); transition: visibility .24s, opacity var(--t-fast) ease calc(var(--here) * .07s); }
    .vault { translate: calc((1 - var(--here)) * 14px) calc((1 - var(--here)) * -8px); transition: visibility .24s, opacity var(--t-fast) ease calc(var(--here) * .07s), translate var(--t-slide) var(--glide) calc(var(--here) * .06s); }
    .pane { scale: calc(.12 + .88 * var(--here)) 1; transition: scale calc(var(--t-fast) + var(--here) * .2s) var(--glide) calc(var(--here) * .06s); }
    .stack g { --turn: calc(.07s + .07s * var(--level)); --level: 0; opacity: var(--here); translate: 0 calc((1 - var(--here)) * -20px); transition: opacity .1s ease calc(var(--here) * var(--turn) + (1 - var(--here)) * var(--t-fast)), translate var(--t-slide) var(--glide) calc(var(--here) * var(--turn)); }
    .stack g:nth-child(2) { --level: 1; }
    .stack g:nth-child(3) { --level: 2; }
    p:is(.save, .fill, .sync) { opacity: var(--here); transition: visibility .1s, opacity calc(.1s + var(--here) * .08s) ease calc(var(--here) * .1s); }
    .fresh .save { --lead: .5s; }

    @keyframes appear { from { opacity: 0; } }
    @keyframes travel { from { offset-distance: 0%; } }
    @keyframes seal { from { translate: -30px 0; } }
    @keyframes seal-key { from { translate: -14.5px 0; } }
    @keyframes swing { 0%, 100% { --swing: 0deg; } 40%, 58% { --swing: 78deg; } }
    @keyframes turn { 0%, 100% { rotate: 0deg; } 18%, 78% { rotate: 90deg; } }
    @keyframes shown { from, to { visibility: visible; } }
    @keyframes grow { from { scale: .5; } }
    @keyframes tick { from { stroke-dashoffset: 1; } }
    @keyframes run { from { stroke-dashoffset: 360; } to { stroke-dashoffset: 170; } }
    @keyframes type { from { clip-path: inset(-4px 100% -4px -4px); } to { clip-path: inset(-4px); } }
    .card { offset: path("M159 86C190 96 208 163 237 147L283 121Q288 118 294 120L321 129Q328 131 334 127.5L346 120.5C374 104 398 128 434 144") 100% 0deg; animation: appear var(--t-fast) ease calc(var(--lead, 0s) + .04s) backwards, travel .62s ease-in-out calc(var(--lead, 0s) + .36s) backwards; }
    .seal { animation: seal var(--t-slide) var(--ease-out) calc(var(--lead, 0s) + .14s) backwards; }
    .seal-key { animation: seal-key var(--t-slide) var(--ease-out) calc(var(--lead, 0s) + .14s) backwards; }
    .door { animation: swing .84s ease-in-out calc(var(--lead, 0s) + .44s); }
    .keyhole { transform-origin: 38px 43px; animation: turn .98s ease-in-out calc(var(--lead, 0s) + .4s); }
    .carried { animation: shown .94s calc(var(--lead, 0s) + .04s); }
    .stored { animation: shown .32s calc(var(--lead, 0s) + .98s); }
    .tick { stroke-dasharray: 1; animation: tick var(--t-mid) var(--ease-out) 1.12s backwards; }
    .approve { animation-delay: .24s; }
    .dots { animation: run .46s ease-in-out .42s, shown .46s .42s; }
    .typed { animation: type var(--t-mid) linear .74s backwards; }
    .second { animation-delay: .92s; }
    .copy { animation: appear var(--t-fast) ease .16s backwards, travel .76s ease-in-out .36s backwards; }
    .box { animation: grow var(--t-slide) var(--ease-out) .16s backwards; }
    svg :is(.save, .fill, .sync) * { animation-play-state: var(--held, var(--story)); }
    :global(.rewound) * { animation: none; }
  }
  @media (prefers-reduced-motion: reduce) {
    .choices::before, label, .save, .fill, .sync { transition-property: none; }
  }
  @media (max-width: 560px) {
    label { font-size: clamp(.8125rem, 3.5vw, .9375rem); }
    p { font-size: var(--type-ui); }
  }
</style>
