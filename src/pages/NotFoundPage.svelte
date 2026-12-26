<script lang="ts">
</script>

<section class="page-hero compact-page-hero not-found-page">
  <h1>Page not found</h1>
  <p class="intro">This page does not exist or may have moved.</p>
  <a class="button" href="/">Go to the home page</a>
  <nav class="not-found-links" aria-label="Main pages">
    <a href="/security">Security model</a>
    <a href="/releases">Releases and checksums</a>
    <a href="/roadmap">Roadmap</a>
    <a href="/support">Support</a>
  </nav>
  <svg class="mark" viewBox="42 42 428 428" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="not-found-tile" x1="256" y1="42" x2="256" y2="470" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#F2CE6C" />
        <stop offset="100%" stop-color="#E2B03C" />
      </linearGradient>
    </defs>
    <path fill="url(#not-found-tile)" d="M162 42H350A120 120 0 0 1 470 162V350A120 120 0 0 1 350 470H162A120 120 0 0 1 42 350V162A120 120 0 0 1 162 42Z" />
    <path fill="#F8E2A0" fill-opacity="0.38" fill-rule="evenodd" d="M162 50H350A112 112 0 0 1 462 162V350A112 112 0 0 1 350 462H162A112 112 0 0 1 50 350V162A112 112 0 0 1 162 50ZM162 55A107 107 0 0 0 55 162V350A107 107 0 0 0 162 457H350A107 107 0 0 0 457 350V162A107 107 0 0 0 350 55Z" />
    <g class="keyhole">
      <path fill="#23372A" d="M256 119C302 119 339 156 339 202C339 233 322 260 296 274L327 367C330 378 323 387 312 387H200C189 387 182 378 185 367L216 274C190 260 173 233 173 202C173 156 210 119 256 119Z" />
      <path fill="#395642" d="M296 274L327 367C330 378 323 387 312 387H200C195 387 191 385 188 382Z" />
      <path fill="#2E4735" d="M216 274L296 274L188 382Q182 376 185 367Z" />
    </g>
  </svg>
</section>

<style>
  .not-found-page { display: grid; grid-template-columns: minmax(0, 1fr) auto; justify-items: start; column-gap: var(--space-6); }
  .mark { grid-area: 1 / 2 / span 4; align-self: center; width: clamp(144px, 13vw, 200px); height: auto; }
  .keyhole { transform-origin: 256px 253px; }

  @media (max-width: 760px) {
    .not-found-page { grid-template-columns: minmax(0, 1fr); }
    .mark { grid-area: auto; order: -1; width: 72px; margin-bottom: var(--space-5); }
  }

  @media (prefers-reduced-motion: no-preference) {
    @property --tried {
      syntax: '<angle>';
      inherits: false;
      initial-value: 0deg;
    }
    @property --opened {
      syntax: '<number>';
      inherits: false;
      initial-value: 0;
    }
    @keyframes try-the-lock {
      0% { --tried: 0deg; animation-timing-function: var(--ease-out); }
      38%, 52% { --tried: 32deg; animation-timing-function: var(--glide); }
      100% { --tried: 0deg; }
    }
    .keyhole { rotate: calc(var(--opened) * 90deg + (1 - var(--opened)) * var(--tried)); transition: --opened var(--t-mid) var(--glide) var(--t-press); animation: try-the-lock 1s .4s; }
    .not-found-page:has(a:is(:hover, :focus-visible, :active)) .keyhole { --opened: 1; transition-duration: var(--t-slide); transition-delay: 0s; }
  }
</style>
