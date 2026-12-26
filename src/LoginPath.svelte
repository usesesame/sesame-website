<script lang="ts">
  const { syncAvailable }: { syncAvailable: boolean } = $props()
</script>

<figure>
  <div class="choices" role="radiogroup" aria-label="Follow a login">
    <label><input type="radio" name="login-path" value="save" checked aria-describedby="save-caption" />Save a login</label>
    <label><input type="radio" name="login-path" value="fill" aria-describedby="fill-caption" />Fill a login</label>
    <label><input type="radio" name="login-path" value="sync" aria-describedby="sync-caption" />Sync devices</label>
  </div>

  <svg viewBox="0 0 540 238" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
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
    <g class="save">
      <path d="m378 77 46-26q4-3 10-1l90 29q5 2 5 8v96q0 5-6 8l-44 25Z" fill="var(--gold)" />
      <path d="m479 111 49-28v102l-49 28Z" fill="var(--gold-ink)" opacity=".18" stroke="none" />
      <path d="m475 110 50-28" />
      <g transform="matrix(1 .32 0 1 375 76)">
        <rect width="107" height="108" rx="9" fill="var(--gold)" />
        <rect x="9" y="9" width="89" height="90" rx="6" fill="var(--glint)" />
        <rect x="12" y="12" width="86" height="87" rx="5" fill="var(--gold)" />
        <path d="M89 31v48" stroke-width="4" />
        <path d="M89 31v48" stroke="var(--glint)" stroke-width="1" />
        <rect x="5" y="20" width="11" height="19" rx="3" fill="var(--shell)" />
        <rect x="5" y="69" width="11" height="19" rx="3" fill="var(--shell)" />
        <circle cx="52" cy="54" r="26" fill="var(--glint)" />
        <circle cx="50" cy="55" r="25" fill="var(--gold)" />
        <path d="M47 54a9 9 0 1 1 6 0l4 16H43Z" fill="var(--gold-ink)" stroke="none" />
      </g>
    </g>
    <g class="fill">
      <g transform="matrix(1 -.34 0 1 377 93)">
        <rect x="-6" y="-3" width="146" height="118" rx="8" fill="var(--shade)" />
        <rect width="146" height="118" rx="8" fill="var(--shell)" />
        <path d="M0 21h146" />
        <path d="M11 11h20" stroke-width="4" stroke-dasharray=".1 8" />
        <rect x="23" y="37" width="100" height="16" rx="4" fill="var(--site-backdrop)" />
        <rect x="23" y="61" width="100" height="16" rx="4" fill="var(--site-backdrop)" />
        <path d="M32 45h53M32 69h47" stroke-width="3" stroke-dasharray=".1 6" />
        <rect x="46" y="86" width="54" height="18" rx="6" fill="var(--gold)" />
        <path d="m66 94 5 5 9-9" stroke="var(--gold-ink)" stroke-width="2.6" />
      </g>
    </g>
    <g class="sync">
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
  </svg>

  <figcaption>
    <p id="save-caption" class="save">You can save a login offline. The desktop app encrypts it before writing it to your vault file.</p>
    <p id="fill-caption" class="fill">You check the site in the desktop app. Once you approve, the extension fills the login without storing the password.</p>
    <p id="sync-caption" class="sync">Sync is off by default. If you turn it on, {syncAvailable ? 'the server' : 'a server you run'} receives an encrypted copy of your vault that it cannot open.</p>
  </figcaption>
</figure>

<style>
  figure {
    --shell: color-mix(in srgb, var(--accent-link) 10%, var(--site-backdrop));
    --shade: color-mix(in srgb, var(--accent-link) 32%, var(--site-backdrop));
    --fine: color-mix(in srgb, var(--accent-link) 65%, var(--site-backdrop));
    --glint: color-mix(in srgb, var(--gold) 45%, #fff);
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
  .fill, .sync, figure:has([value="fill"]:checked, [value="sync"]:checked) .save { visibility: hidden; }
  figure:has([value="fill"]:checked) .fill, figure:has([value="sync"]:checked) .sync { visibility: visible; }
  @media (prefers-reduced-motion: no-preference) {
    .choices::before { transition: transform var(--t-slide) var(--glide); }
    label { transition: color var(--t-fast) ease; }
    @keyframes arrive { from { opacity: 0; translate: 0 5px; } }
    figure:has([value="save"]:checked) .save, figure:has([value="fill"]:checked) .fill, figure:has([value="sync"]:checked) .sync {
      animation: arrive .33s var(--ease-out);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .choices::before, label, .save, .fill, .sync { transition-property: none; }
  }
  @media (max-width: 560px) {
    label { font-size: clamp(.8125rem, 3.5vw, .9375rem); }
    p { font-size: var(--type-ui); }
  }
</style>
