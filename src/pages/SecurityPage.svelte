<script lang="ts">
  import { markWhenOpened } from '../lib/mark-lines'
  import { onMount } from 'svelte'
  import LoginPath from '../LoginPath.svelte'
  import SourceExcerpt from '../SourceExcerpt.svelte'
  import { extensionState } from '../lib/extension.svelte'
  import { followSelection } from '../lib/motion'
  import { principles } from '../lib/principles'
  import { productFacts } from '../lib/product-facts'
  import { productState } from '../lib/product-state.svelte'
  import { licenceUrl, securityPolicyUrl } from '../lib/source-links'

  const facts = $derived(productFacts(productState.status))
  const extension = $derived(extensionState())
  const topics = [
    ['short', 'Vault access'],
    ['what-if', 'Common scenarios'],
    ['limits', 'Protection limits'],
    ['unfinished', 'Audit and beta status'],
    ['parts', 'Data storage'],
    ['details', 'Technical details'],
    ['code', 'Source code'],
    ['report', 'Report a problem'],
  ]
  let current = $state<number>()
  let jumping = $state(false)
  let contents: HTMLDetailsElement
  let article: HTMLElement

  function jump() {
    jumping = contents.open
    contents.open = false
  }

  onMount(() => {
    const sections = Array.from(article.children)
    const header = document.querySelector('.site-header')
    function trackSection() {
      const readingLine = (header?.clientHeight ?? 0) + 56
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      let index = sections.length - 1
      while (!atEnd && index > 0 && sections[index].getBoundingClientRect().top > readingLine) index--
      current = index
    }
    const observer = new ResizeObserver(trackSection)
    observer.observe(article)
    trackSection()
    window.addEventListener('scroll', trackSection, { passive: true })
    window.addEventListener('resize', trackSection)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', trackSection)
      window.removeEventListener('resize', trackSection)
    }
  })
</script>

{#snippet links()}
  {#each topics as [key, title], index (key)}
    <a href={'#' + key} aria-current={current === index ? 'location' : undefined} onclick={jump}>{title}</a>
  {/each}
{/snippet}

{#snippet toggle()}
  <span class="faq-toggle" aria-hidden="true"><span class="faq-bar"></span><span class="faq-bar"></span></span>
{/snippet}

<section class="section security-hero">
  <div>
    <h1>Where do your <span>passwords go?</span></h1>
    <p class="intro">Your vault is an encrypted file on your computer. You can open it without a Sesame account.</p>
    <p class="audit">Sesame is in beta and has not had an independent security audit. <a href="#unfinished">What still needs work?</a></p>
  </div>
  <LoginPath syncAvailable={facts.syncAvailable} />
</section>

<div class="section security-layout">
  <aside>
    <nav class="topic-rail" aria-label="On this page" use:followSelection={current ?? 0}>
      {@render links()}
    </nav>
    <details class="topic-menu" class:jumping bind:this={contents} ontoggle={() => jumping = false}>
      <summary>On this page</summary>
      <nav aria-label="On this page">{@render links()}</nav>
    </details>
  </aside>
  <article class="security-content" bind:this={article}>
    <section id="short">
      <h2>Who can open your vault?</h2>
      <p class="answer">Your master password or recovery kit opens your vault. We cannot open it or reset your master password for you.</p>
      <dl class="hardening-facts">
        <div><dt>On your computer</dt><dd>You can also use a PIN or Windows Hello on the computer where you set it up.</dd></div>
        <div><dt>In your browser</dt><dd>The extension stores no passwords. You approve each fill in the desktop app.</dd></div>
        <div><dt>While unlocked</dt><dd>Sesame asks for your master password again before you export your vault, a backup or your recovery kit, or permanently delete an item. You can also require a check every time you show or copy a secret.</dd></div>
      </dl>
    </section>

    <section id="what-if">
      <h2>What if something goes wrong?</h2>
      <div class="guide-list">
        <section>
          <details class="guide">
            <summary>
              <h3>Someone steals your laptop</h3>
              {@render toggle()}
            </summary>
            <p>If your vault is locked, the file on disk is encrypted. Sesame makes each attempt to guess your master password slow. Sesame requires at least 12 characters for a master password.</p>
          </details>
        </section>
        <section>
          <details class="guide">
            <summary>
              <h3>Someone uses your computer while you are away</h3>
              {@render toggle()}
            </summary>
            <p>By default the vault locks after five minutes without use, and when the computer wakes from a longer sleep. Some Linux desktops do not report idle time, so lock the vault yourself there.</p>
            <p>If someone shows or copies 15 secrets in one minute or 40 in 15 minutes, Sesame asks for the master password again. You can require this check every time in Security settings.</p>
            <p>After three wrong attempts, Sesame adds a delay. It starts at five seconds and grows to five minutes.</p>
          </details>
        </section>
        <section>
          <details class="guide">
            <summary>
              <h3>A website tries to take a password</h3>
              {@render toggle()}
            </summary>
            <p>A web page cannot start a fill by itself. The desktop app shows you which site is asking and waits for your answer, and it checks the address against the one you saved.</p>
          </details>
        </section>
        <section>
          <details class="guide">
            <summary>
              <h3>A server is broken into</h3>
              {@render toggle()}
            </summary>
            <p>{facts.syncAvailable ? 'A Sync server holds only encrypted data it cannot open.' : 'The Sesame website never has your vault. A server you run for Sync holds only encrypted data it cannot read, and your desktops check signed history before they accept a change.'}</p>
            <p>If you have an account, the account service stores your username or sign-in email, a password hash and any recovery email you add. It also keeps your sessions, licence records, linked desktops, passkeys, support requests and security event history. None of these can open your vault.</p>
          </details>
        </section>
        <section>
          <details class="guide">
            <summary>
              <h3>Someone tampers with a download</h3>
              {@render toggle()}
            </summary>
            <p>Every installer is built in public on GitHub. Its Sigstore record names the exact source commit, and the <a href="/releases#check-a-download">releases page</a> lists a checksum for every installer and package. The app installs an update only when it carries Sesame's signature.</p>
          </details>
        </section>
        <section>
          <details class="guide">
            <summary>
              <h3>You forget your master password</h3>
              {@render toggle()}
            </summary>
            <p><a href="/support#forgot-master-password">Use your recovery kit</a> to set a new password. If you still know the password but lost the kit, you can <a href="/support#lost-recovery-kit">request a replacement</a>. It is ready after 72 hours, and every unlock warns you until then, so you can cancel a request you did not make.</p>
            <p>If you lose both, your PIN or Windows Hello may still unlock the vault on the computer where you set it up. You still need the kit to reset your master password.</p>
          </details>
        </section>
      </div>
    </section>

    <section id="limits">
      <h2>Where protection ends</h2>
      <dl class="hardening-facts">
        <div><dt>Malware</dt><dd>Malware running on your computer can read your screen, record your keys, and read the app's memory while the vault is unlocked.</dd></div>
        <div><dt>A compromised browser</dt><dd>Malware that controls a paired browser can read what you fill. Check the website in the desktop approval window before you allow a fill.</dd></div>
        <div><dt>PIN access</dt><dd>A PIN is a shortcut for this computer. It does not add a second lock. Software running as you can try PINs against a copy of the vault file, and each extra digit makes the search ten times larger.</dd></div>
        <div><dt>Older backups</dt><dd>When you change your master password, Sesame tries to remove local backups and tells you which remain. Older exports and system backups stay unchanged.</dd></div>
        <div><dt>A replaced vault file</dt><dd>Anyone who can write to the vault folder can put back an older copy of the vault. Sesame keeps a record on this computer of the newest vault it has opened and asks you to confirm before it uses an older one, but a program running as you can delete that record.</dd></div>
        <div><dt>A stolen recovery kit</dt><dd>Keep your recovery kit offline. Anyone with the kit and a matching copy of your vault can open it. Earlier backups still open with the password or recovery kit you used when you saved them.</dd></div>
        <div><dt>Visible fields</dt><dd>One-time codes, login notes, and secure notes that you have not locked still show without a password check, because the window has to display them. A locked secure note keeps its text out of the window until the check passes, and a vault with a locked note does not open in an older Sesame.</dd></div>
      </dl>
    </section>

    <section id="unfinished">
      <h2>Audit and beta status</h2>
      <dl class="hardening-facts">
        <div><dt>Independent audit</dt><dd>Sesame has not had an independent audit. Keep an encrypted backup and move over a few accounts at a time.</dd></div>
        <div><dt>Browser extension</dt><dd>{#if extension.status === 'published'}The browser extension is in the Chrome Web Store only, and the Firefox version is experimental.{:else if extension.status === 'approved'}The Chrome Web Store has accepted the browser extension, and its listing is not live yet.{:else}The browser extension is not in a browser store yet.{/if}</dd></div>
        <div><dt>Windows</dt><dd>The Windows installer is not Authenticode signed yet, so SmartScreen warns on first run.</dd></div>
        <div><dt>Linux</dt><dd>Linux packages do not update themselves yet, so download new versions from the <a href="/releases">releases page</a>.</dd></div>
        <div><dt>Sync review</dt><dd>Sync has not had an independent security review{#if !facts.syncAvailable}, and the hosted Sesame service does not offer it yet{/if}.</dd></div>
        <div><dt>Key exchange</dt><dd>The post-quantum key exchange does not protect a vault key that was sent to a device before it had the newer key, and changing the vault key protects only what is written afterwards. Device signatures, the pairing code exchange, and the connection to your server are not post-quantum, and Sesame is not quantum safe.</dd></div>
        <div><dt>AppImage</dt><dd>The AppImage bundles Ubuntu 24.04 libraries that have open advisories with no fixed version yet, so prefer the deb or rpm package if your distribution has one.</dd></div>
      </dl>
    </section>

    <section id="parts">
      <h2>Where your data lives</h2>
      <p class="answer">Inside the desktop app, the window asks the vault core for what it needs. The core holds the key, reads and writes the encrypted file and decides what the window can see.</p>
      <dl class="hardening-facts">
        <div><dt>Browser extension</dt><dd>You pair each browser profile once. Sesame encrypts requests and replies between that profile and the desktop app.</dd></div>
        <div><dt>Website and accounts</dt><dd>The website publishes releases. The account service never receives your vault. Your website account and its recovery email cannot unlock your vault.</dd></div>
        <div><dt>Sync server</dt><dd>Sync is off by default. If you enable it, {facts.syncAvailable ? 'the Sync server' : 'a server you run'} stores an encrypted copy of your vault that it cannot read.</dd></div>
      </dl>
    </section>

    <section id="details">
      <h2>Technical details</h2>
      <div class="guide-list">
        <details class="guide">
          <summary>
            <span class="guide-title">The vault file</span>
            {@render toggle()}
          </summary>
          <dl class="hardening-facts">
            <div><dt>Encryption</dt><dd><span class="mono">XChaCha20-Poly1305</span></dd></div>
            <div><dt>Master password to key</dt><dd>New vaults and a changed master password use <span class="mono">Argon2id</span> with <span class="mono">128 MiB</span> of memory and <span class="mono">3</span> passes. Sesame still opens older vaults that use at least <span class="mono">64 MiB</span>, and refuses files with weaker settings.</dd></div>
            <div><dt>Opening a file</dt><dd>Sesame checks that a file is genuine before reading it, and refuses files that were tampered with, relabelled, or made by a newer version.</dd></div>
            <div><dt>Saving</dt><dd>Sesame writes a new file, checks it, and then swaps it in, so a failed save leaves the old vault as it was.</dd></div>
            <div><dt>File size</dt><dd>Sesame pads the vault file before it encrypts it, so its size does not show how long an edit was.</dd></div>
            <div><dt>Recovery kit</dt><dd>With Sync off, replacing a recovery kit gives the vault a new key, so the old kit no longer opens later versions of the vault. With Sync on, every device shares one key and the vault keeps it, so someone with the old kit and a copy of the vault saved before the change can still read what you save afterwards. In Sync, choose "Change vault key" to give every device a new key for future changes.</dd></div>
          </dl>
        </details>
        <details class="guide">
          <summary>
            <span class="guide-title">Keys and secrets in memory</span>
            {@render toggle()}
          </summary>
          <dl class="hardening-facts">
            <div><dt>Key in memory on Windows</dt><dd>The key stays out of the page file, and Sesame keeps it encrypted between uses.</dd></div>
            <div><dt>Key in memory on Linux</dt><dd>Sesame asks the system to keep the key out of swap, crash dumps, and child processes. If the system refuses, Sesame keeps the key in ordinary memory that it wipes on lock and writes a note to the diagnostics log.</dd></div>
            <div><dt>Secret fields</dt><dd>Card numbers, security codes, Wi-Fi passwords, SSH keys, and licence keys stay in the app's native code, and copying one never passes it through the window.</dd></div>
          </dl>
        </details>
        <details class="guide">
          <summary>
            <span class="guide-title">The browser and the window</span>
            {@render toggle()}
          </summary>
          <dl class="hardening-facts">
            <div><dt>Browser approval</dt><dd>An approval needs <span class="mono">750</span> milliseconds of focus in the Sesame window, so a click that lands as the window takes focus cannot approve a fill.</dd></div>
            <div><dt>Window hardening</dt><dd>On Linux the web view runs in the WebKit sandbox, and Sesame refuses to run it when the sandbox cannot start. Both systems turn off the JavaScript JIT in the web view, and the windows cannot leave the app's own address.</dd></div>
            <div><dt>Screen capture</dt><dd>On Windows, a copied secret stays out of clipboard history and Cloud Clipboard sync, and both windows stay out of screenshots, screen sharing, and Recall. A setting allows capture for support sessions.</dd></div>
            <div><dt>Breach check</dt><dd>Sesame sends only the first <span class="mono">5</span> characters of the password's <span class="mono">SHA-1</span> hash to Have I Been Pwned.</dd></div>
            <div><dt>Website icons</dt><dd>Icons stay off until you turn them on, because fetching an icon tells that site you saved it.</dd></div>
          </dl>
        </details>
        <details class="guide">
          <summary>
            <span class="guide-title">Updates and Sync</span>
            {@render toggle()}
          </summary>
          <dl class="hardening-facts">
            <div><dt>Updates</dt><dd>Sesame checks an update download against its signed size, stops a stalled download, and follows redirects only to the release hosts.</dd></div>
            <div><dt>Sync</dt><dd>Sync is off until you turn it on. Desktops check signed history before they accept changes, and a desktop warns you when a server offers an older copy or a second history that does not match.</dd></div>
            <div><dt>Moving the vault key</dt><dd>When Sync gives your vault key to a device that has the newer key, it adds a post-quantum key exchange, <span class="mono">ML-KEM-768</span> combined with <span class="mono">X25519</span>. Once any device in your vault has the newer key, Sesame refuses a new device that offers only the older key unless you allow it for that pairing. Changing the vault key shows the new recovery kit first and waits until you confirm that you saved it. Nobody independent has reviewed this exchange.</dd></div>
          </dl>
        </details>
      </div>
    </section>

    <section id="code">
      <h2>Check the source code</h2>
      <p class="answer">Sesame is open source under the <a href={licenceUrl} rel="noreferrer">GNU Affero General Public License v3.0 or later</a>. Open a claim to see the code that implements it.</p>
      <div class="guide-list">
        {#each principles as principle (principle.key)}
          <details class="guide" ontoggle={markWhenOpened}>
            <summary>
              <span class="guide-title">{principle.title}</span>
              {@render toggle()}
            </summary>
            <p>{principle.detail}</p>
            <div class="excerpt-set">
              {#each principle.excerpts as excerpt (excerpt.key)}<SourceExcerpt {excerpt} />{/each}
            </div>
          </details>
        {/each}
      </div>
    </section>

    <section id="report">
      <h2>Report a security problem</h2>
      <p class="answer">Use GitHub's "Report a vulnerability" form to send a private report. Please use fictional data and keep the details out of public issues.</p>
      <p>Never include real passwords, vault files, exports, recovery kits or account tokens.</p>
      <p>If you cannot use GitHub, <a href="/support">ask support for a security contact</a>. Leave the vulnerability details out of that first message.</p>
      <a class="button button-xl" href={securityPolicyUrl} rel="noreferrer">Read the reporting policy</a>
    </section>
  </article>
</div>

<style>
  .security-hero {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, .92fr);
    gap: clamp(40px, 6vw, 100px);
    align-items: center;
    padding-block: clamp(48px, 6vw, 96px) clamp(40px, 5vw, 72px);
  }
  h1 {
    margin: 0;
    font-size: clamp(3rem, 6.1vw, 7.6rem);
    line-height: .99;
    letter-spacing: -.035em;
  }
  h1 span { display: block; color: var(--accent-link); }
  .intro { font-size: var(--type-lede); max-width: 44ch; text-wrap: pretty; }
  .audit {
    padding-left: var(--space-4);
    margin: var(--space-6) 0 0;
    max-width: 45ch;
    border-left: 2px solid var(--gold);
    font-size: var(--type-ui);
    color: var(--text-2);
    line-height: var(--leading-reading);
    text-wrap: pretty;
  }
  a:not(.button) { color: var(--accent-link); text-underline-offset: 3px; }
  .security-layout {
    --clearance: 100px;
    display: grid;
    grid-template-columns: minmax(14rem, 3fr) minmax(0, 9fr);
    align-items: start;
    gap: clamp(36px, 6vw, 108px);
  }
  aside {
    position: sticky;
    top: var(--clearance);
    max-height: calc(100dvh - var(--clearance) - var(--space-4));
    overflow: auto;
  }
  nav { display: grid; position: relative; }
  .topic-rail { isolation: isolate; gap: 2px; padding: 1px 1px 3px; }
  .topic-rail:global(.following)::before {
    content: "";
    position: absolute;
    inset: 0 1px auto;
    z-index: -1;
    height: var(--selected-height, 0);
    transform: translateY(var(--selected-y, 0));
    background: var(--chosen);
    box-shadow: var(--chip);
    border-radius: var(--radius-key);
  }
  nav a:not(.button) {
    display: flex;
    align-items: center;
    min-height: 44px;
    padding: var(--space-2) var(--space-4);
    font-size: var(--type-ui);
    color: var(--text-muted);
    text-decoration: none;
    outline-offset: -3px;
  }
  nav a:hover, nav a[aria-current] { color: var(--text); }
  nav a[aria-current] { font-weight: var(--weight-bold); }
  .topic-menu { display: none; }
  .security-content { max-width: 60rem; min-width: 0; }
  .security-content > section { scroll-margin-top: var(--clearance); }
  .security-content > section + section { margin-top: clamp(64px, 7.2vw, 112px); }
  h2 { font-size: var(--display-md); line-height: 1.08; letter-spacing: -.022em; margin: 0 0 var(--space-5); }
  .security-content > section > h2 { position: relative; }
  .security-content > section > h2::before {
    content: "";
    position: absolute;
    inset: .12em auto .06em -1rem;
    width: 2px;
    background: var(--gold);
    transform: scaleY(0);
    transform-origin: bottom;
  }
  .security-content > section:target > h2::before { transform: none; transform-origin: top; }
  .security-content p, dd { color: var(--text-2); font-size: var(--type-reading); line-height: var(--leading-reading); text-wrap: pretty; }
  .security-content p { max-width: var(--measure); margin: var(--space-3) 0 var(--space-5); }
  .security-content .answer { font-size: var(--type-lede); max-width: 62ch; }
  .hardening-facts { margin: 0; }
  .hardening-facts > div {
    display: grid;
    grid-template-columns: minmax(9rem, 1fr) minmax(0, 3fr);
    gap: var(--space-6);
    padding: 18px var(--row-inset);
  }
  .hardening-facts > div + div { border-top: 1px solid var(--border-soft); }
  dt { color: var(--text); font-size: var(--type-ui); font-weight: var(--weight-bold); line-height: var(--leading-reading); }
  dd { margin: 0; overflow-wrap: anywhere; max-width: var(--measure); }
  .mono { color: var(--text); }
  .guide h3 { margin: 0; color: var(--text); font-size: var(--type-title); line-height: 1.2; letter-spacing: -.01em; }
  .guide > :global(:not(summary)) { margin-inline: var(--row-inset); }
  .guide p { margin-block: 0 var(--space-4); }
  .guide p:last-child { padding-bottom: var(--space-2); }
  .guide .excerpt-set { padding-bottom: var(--space-5); }
  #report { margin-bottom: var(--space-6); }
  @media (prefers-reduced-motion: no-preference) {
    .topic-rail:global(.following)::before { transition: transform var(--t-slide) var(--glide), height var(--t-slide) var(--glide); }
    nav a { transition: color var(--t-fast) ease; }
    .topic-menu summary::after { transition: transform var(--t-mid) var(--ease-out), margin var(--t-mid) var(--ease-out); }
    .security-content > section > h2::before { transition: transform var(--t-mid) var(--glide); }
    .security-content > section:target > h2::before { transition: transform var(--t-in) var(--glide) var(--t-press); }
    @supports (interpolate-size: allow-keywords) {
      .topic-menu::details-content { interpolate-size: allow-keywords; overflow: clip; block-size: 0; transition: block-size var(--t-mid) var(--glide), content-visibility var(--t-mid) allow-discrete; }
      .topic-menu[open]::details-content { block-size: auto; transition-duration: var(--t-slide); }
      .topic-menu.jumping::details-content { transition: none; }
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .topic-rail:global(.following)::before { transition-property: none; }
  }
  @media (max-width: 66rem) {
    .security-layout { --clearance: 156px; }
  }
  @media (max-width: 860px) {
    .security-hero { grid-template-columns: minmax(0,1fr); justify-items: center; gap: var(--space-6); padding: var(--space-6) 0; }
    .security-hero > div, .security-hero :global(figure) { width: min(100%, 32rem); }
    h1 { font-size: clamp(2.4rem, 12.2vw, 4.5rem); }
    .intro, .audit { margin-top: var(--space-4); }
    .intro { font-size: var(--type-reading); }
    .security-layout { display: block; padding: 0 0 var(--space-7); }
    aside { position: static; max-height: none; overflow: visible; }
    .topic-rail { display: none; }
    .topic-menu { display: block; margin-bottom: var(--space-7); border-radius: var(--card-radius); background: var(--surface); box-shadow: var(--shadow-card); }
    .topic-menu summary { display: flex; align-items: center; justify-content: space-between; padding: var(--space-4) var(--row-inset); font-weight: var(--weight-medium); list-style: none; cursor: pointer; }
    .topic-menu summary::-webkit-details-marker { display: none; }
    .topic-menu summary::after { content: ""; width: 8px; height: 8px; margin: -4px 4px 0 0; border: solid var(--text-2); border-width: 0 1.5px 1.5px 0; transform: rotate(45deg); }
    .topic-menu[open] summary::after { margin-top: 4px; transform: rotate(225deg); }
    .topic-menu nav { grid-template-columns: repeat(2, 1fr); padding: 0 var(--row-inset) var(--space-3); }
    .topic-menu a:not(.button) { padding-inline: 0 var(--space-2); }
  }
  @media (max-width: 620px) {
    .security-layout { --clearance: 92px; }
    .hardening-facts > div { grid-template-columns: minmax(0, 1fr); gap: var(--space-1); }
    .guide h3, .guide-title { font-size: var(--type-lead); }
    .audit { font-size: var(--type-2); }
    .security-content .answer { font-size: var(--type-reading); }
    h2 { margin-bottom: var(--space-4); }
    .security-content > section > h2::before { left: -.625rem; }
  }
</style>
