<script lang="ts">
  import { onMount } from 'svelte'
  import { extensionState } from '../lib/extension.svelte'
  import SourceExcerpt from '../SourceExcerpt.svelte'
  import { principles } from '../lib/principles'
  import { productFacts } from '../lib/product-facts'
  import { loadExtensions, productState } from '../lib/product-state.svelte'
  import { excerptCommit, excerptCommitUrl } from '../lib/source-excerpts'
  import { licenceUrl, securityPolicyUrl } from '../lib/source-links'

  const facts = $derived(productFacts(productState.status))
  const extension = $derived(extensionState())

  onMount(() => {
    void loadExtensions()
  })
</script>

<section class="page-hero">
  <h1>Your vault stays on your computer</h1>
  <p class="intro">Sesame keeps your passwords in one encrypted file on your computer. Only the desktop app can open it, and only with your master password.</p>
</section>

<section class="section document-section">
  <nav class="document-nav" aria-label="On this page">
    <strong>On this page</strong>
    <a href="#short">The short version</a>
    <a href="#code">The code behind the claims</a>
    <a href="#parts">How the parts fit</a>
    <a href="#what-if">What happens if</a>
    <a href="#limits">What Sesame cannot stop</a>
    <a href="#details">Technical details</a>
    <a href="#unfinished">Not done yet</a>
    <a href="#report">Report a problem</a>
  </nav>
  <article class="document-copy security-copy">
    <div id="short">
      <h2>The short version</h2>
      <ul class="short-version">
        <li><strong>Your passwords stay on your computer.</strong> <span>{facts.syncAvailable ? 'Sync is off until you turn it on, and then it sends only encrypted data that the server cannot open.' : 'The Sesame website never receives your vault. Sync is off until you turn it on, and then it sends only encrypted data to a server you run. You do not need a Sesame website account.'}</span></li>
        <li><strong>Only you can open the vault.</strong> <span>It opens with your master password or your recovery kit. We cannot open it, and we cannot reset your password for you.</span></li>
        <li><strong>Sensitive actions ask for your password again.</strong> <span>Showing or copying a password, card number, security code, Wi-Fi password, SSH key, or licence key, and exporting your vault, a backup, or your recovery kit, all need your master password, even while the vault is unlocked.</span></li>
        <li><strong>The browser extension cannot fill on its own.</strong> <span>It stores no passwords and waits for you to approve each fill in the desktop app.</span></li>
        <li><strong>You can check the code.</strong> <span>Sesame is open source, and every download can be traced to the source code it was built from.</span></li>
      </ul>
    </div>

    <div id="code">
      <h2>The code behind the claims</h2>
      <p>Here are five security claims, each with the code that does it. The code is copied from the public repository at commit <a class="mono" href={excerptCommitUrl} rel="noreferrer">{excerptCommit.slice(0, 7)}</a>, and each link opens the same lines on GitHub.</p>
      <div class="proof-stack">
        {#each principles as principle (principle.key)}
          <section>
            <h3>{principle.title}</h3>
            <p>{principle.detail}</p>
            <div class="excerpt-set">
              {#each principle.excerpts as excerpt (excerpt.key)}<SourceExcerpt {excerpt} />{/each}
            </div>
          </section>
        {/each}
      </div>
    </div>

    <div id="parts">
      <h2>How the parts fit</h2>
      <p>Sesame has three parts. Only the desktop app reads your vault. You can create, unlock, import, back up, and restore it without an account or an internet connection.</p>
      <div class="security-map">
        <div class="map-outer">
          <p><strong>Website and account service</strong><span>They publish releases and run optional accounts, and they never receive your vault.</span></p>
          <p><strong>Your own server</strong><span>If you turn Sync on, it holds an encrypted copy of your vault that it cannot read.</span></p>
          <p><strong>Browser extension</strong><span>It stores no passwords and asks the app each time it fills one.</span></p>
        </div>
        <div class="map-app">
          <strong>Sesame desktop app</strong>
          <div class="map-flow">
            <div class="map-node">
              <strong>Window</strong>
              <span>This is what you see and click.</span>
            </div>
            <p class="map-arrow"><svg viewBox="0 0 24 24" width="30" height="12" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15" /><path d="m13 6 6 6-6 6" /></svg><span>asks</span></p>
            <div class="map-node">
              <strong>Vault core</strong>
              <span>It holds the key and decides what leaves the app.</span>
            </div>
            <p class="map-arrow"><svg viewBox="0 0 24 24" width="30" height="12" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15" /><path d="m13 6 6 6-6 6" /></svg><span>reads and writes</span></p>
            <div class="map-node">
              <strong>Vault file</strong>
              <span>It stays encrypted on your disk.</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div id="what-if">
      <h2>What happens if</h2>
      <div class="what-if">
        <section>
          <h3>Someone steals your laptop</h3>
          <div>
            <p>The vault file is encrypted. To open it, a thief has to guess your master password, and Sesame makes every guess slow on purpose. A long master password is your best protection, so Sesame asks for at least 12 characters.</p>
          </div>
        </section>
        <section>
          <h3>Someone uses your computer while you are away</h3>
          <div>
            <p>By default the vault locks after five minutes without use, and when the computer wakes from a longer sleep. Some Linux desktops do not report idle time, so lock the vault yourself there.</p>
            <p>Even while it is unlocked, showing or copying a password asks for your master password. After three wrong tries Sesame makes them wait, starting at five seconds and growing to five minutes.</p>
          </div>
        </section>
        <section>
          <h3>A website tries to take a password</h3>
          <div>
            <p>A web page cannot start a fill by itself. The desktop app shows you which site is asking and waits for your answer, and it refuses any site whose address imitates one you saved.</p>
          </div>
        </section>
        <section>
          <h3>A server is broken into</h3>
          <div>
            <p>{facts.syncAvailable ? 'A Sync server holds only encrypted data it cannot open.' : 'The Sesame website never has your vault. A server you run for Sync holds only encrypted data it cannot read, and your desktops check signed history before they accept a change.'} If you made an account, the Sesame website holds your email, a password hash, your sessions, your licence records, your linked desktops, your passkeys, your support requests, and a record of security events, and none of that can open a vault.</p>
          </div>
        </section>
        <section>
          <h3>Someone tampers with a download</h3>
          <div>
            <p>Every installer is built in public on GitHub. Its Sigstore record names the exact source commit, and the releases page lists a checksum for every installer and package. The app installs an update only when it carries Sesame's signature.</p>
          </div>
        </section>
        <section>
          <h3>You forget your master password</h3>
          <div>
            <p>Use your recovery kit to set a new one. If you still know the password but lost the kit, you can ask for a new kit. It is ready after 72 hours, and every unlock warns you until then, so you can cancel a request you did not make.</p>
            <p>If you lose both the password and the kit, nobody can open the vault, including us.</p>
          </div>
        </section>
      </div>
    </div>

    <div id="limits">
      <h2>What Sesame cannot stop</h2>
      <p>No password manager can protect you from everything, and these are the limits we know about.</p>
      <ul class="plain-rows">
        <li>Malware running on your computer can read your screen, record your keys, and read the app's memory while the vault is unlocked.</li>
        <li>Malware in your browser can pretend to be the extension, so the approval in the Sesame window is the last check before a fill.</li>
        <li>A PIN is a shortcut for this computer rather than a second lock. Software running as you can try PINs against a copy of the vault file, and each extra digit makes the search ten times larger.</li>
        <li>Changing your master password tries to remove the local backups and says which remain, but it does not change exports or system backups you made before the change.</li>
        <li>Anyone who can write to the vault folder can put back an older copy of the vault. Sesame keeps a record on this computer of the newest vault it has opened and asks you to confirm before it uses an older one, but a program running as you can delete that record.</li>
        <li>Whoever learns your master password or recovery kit can open any copy of your vault, so keep the kit offline.</li>
        <li>One-time codes, login notes, and secure notes that you have not locked still show without a password check, because the window has to display them. A locked secure note keeps its text out of the window until the check passes, and a vault with a locked note does not open in an older Sesame.</li>
      </ul>
    </div>

    <div id="details">
      <h2>Technical details</h2>
      <p>This part is for readers who want to check the design against the source code.</p>
      <h3 class="facts-group">The vault file</h3>
      <dl class="hardening-facts">
        <div><dt>Encryption</dt><dd><span class="mono">XChaCha20-Poly1305</span></dd></div>
        <div><dt>Master password to key</dt><dd>New vaults and a changed master password use <span class="mono">Argon2id</span> with <span class="mono">128 MiB</span> of memory and <span class="mono">3</span> passes. Sesame still opens older vaults that use at least <span class="mono">64 MiB</span>, and refuses files with weaker settings.</dd></div>
        <div><dt>Opening a file</dt><dd>Sesame checks that a file is genuine before reading it, and refuses files that were tampered with, relabelled, or made by a newer version.</dd></div>
        <div><dt>Saving</dt><dd>Sesame writes a new file, checks it, and then swaps it in, so a failed save leaves the old vault as it was.</dd></div>
        <div><dt>File size</dt><dd>Sesame pads the vault file before it encrypts it, so its size does not show how long an edit was.</dd></div>
        <div><dt>Recovery kit</dt><dd>With Sync off, replacing a recovery kit gives the vault a new key, so the old kit no longer opens later versions of the vault. With Sync on, every device shares one key and the vault keeps it, so someone with the old kit and a copy of the vault saved before the change can still read what you save afterwards. Change vault key in Sync gives every device a new key and closes that.</dd></div>
      </dl>
      <h3 class="facts-group">Keys and secrets in memory</h3>
      <dl class="hardening-facts">
        <div><dt>Key in memory on Windows</dt><dd>The key stays out of the page file, and Sesame keeps it encrypted between uses.</dd></div>
        <div><dt>Key in memory on Linux</dt><dd>Sesame asks the system to keep the key out of swap, crash dumps, and child processes. If the system refuses, Sesame keeps the key in ordinary memory that it wipes on lock and writes a note to the diagnostics log.</dd></div>
        <div><dt>Secret fields</dt><dd>Card numbers, security codes, Wi-Fi passwords, SSH keys, and licence keys stay in the app's native code, and copying one never passes it through the window.</dd></div>
      </dl>
      <h3 class="facts-group">The browser and the window</h3>
      <dl class="hardening-facts">
        <div><dt>Browser approval</dt><dd>An approval needs <span class="mono">750</span> milliseconds of focus in the Sesame window, so a click that lands as the window takes focus cannot approve a fill.</dd></div>
        <div><dt>Window hardening</dt><dd>On Linux the web view runs in the WebKit sandbox, and Sesame refuses to run it when the sandbox cannot start. Both systems turn off the JavaScript JIT in the web view, and the windows cannot leave the app's own address.</dd></div>
        <div><dt>Screen capture</dt><dd>On Windows, a copied secret stays out of clipboard history and Cloud Clipboard sync, and both windows stay out of screenshots, screen sharing, and Recall. A setting allows capture for support sessions.</dd></div>
        <div><dt>Breach check</dt><dd>Sesame sends only the first <span class="mono">5</span> characters of the password's <span class="mono">SHA-1</span> hash to Have I Been Pwned.</dd></div>
        <div><dt>Website icons</dt><dd>Icons stay off until you turn them on, because fetching an icon tells that site you saved it.</dd></div>
      </dl>
      <h3 class="facts-group">Updates and Sync</h3>
      <dl class="hardening-facts">
        <div><dt>Updates</dt><dd>Sesame checks an update download against its signed size, stops a stalled download, and follows redirects only to the release hosts.</dd></div>
        <div><dt>Sync</dt><dd>Sync is off until you turn it on. Desktops check signed history before they accept changes, and a desktop warns you when a server offers an older copy or a second history that does not match.</dd></div>
        <div><dt>Moving the vault key</dt><dd>When Sync gives your vault key to a device that has the newer key, it adds a post-quantum key exchange, <span class="mono">ML-KEM-768</span> combined with <span class="mono">X25519</span>. Once any device in your vault has the newer key, Sesame refuses a new device that offers only the older key unless you allow it for that pairing. Changing the vault key shows the new recovery kit first and waits until you confirm that you saved it. Nobody independent has reviewed this exchange.</dd></div>
      </dl>
    </div>

    <div id="unfinished">
      <h2>Not done yet</h2>
      <ul class="plain-rows">
        <li>No independent reviewer has audited Sesame yet, so keep an encrypted backup and move over a few accounts at a time.</li>
        <li>{#if extension.status === 'published'}The browser extension is in the Chrome Web Store only, and the Firefox version is experimental.{:else if extension.status === 'approved'}The Chrome Web Store has accepted the browser extension, and its listing is not live yet.{:else}The browser extension is not in a browser store yet.{/if}</li>
        <li>The Windows installer is not Authenticode signed yet, so SmartScreen warns on first run.</li>
        <li>Linux packages do not update themselves yet, so download new versions from the releases page.</li>
        <li>Sync has not had an independent security review{#if !facts.syncAvailable}, and the hosted Sesame service does not offer it yet{/if}.</li>
        <li>The post-quantum key exchange does not protect a vault key that was sent to a device before it had the newer key, and changing the vault key protects only what is written afterwards. Device signatures, the pairing code exchange, and the connection to your server are not post-quantum, and Sesame is not quantum safe.</li>
        <li>The AppImage bundles Ubuntu 24.04 libraries that have open advisories with no fixed version yet, so prefer the deb or rpm package if your distribution has one.</li>
      </ul>
    </div>

    <div id="report">
      <h2>Report a problem</h2>
      <p>If you find a security problem, report it privately with GitHub's Report a vulnerability form. Please do not open a public issue, and use made-up data in your report. The <a href={securityPolicyUrl} rel="noreferrer">security policy</a> says what to include and how fast we reply.</p>
      <p>Every part of Sesame is open source under the <a href={licenceUrl} rel="noreferrer">GNU Affero General Public License v3.0 or later</a>, so you can read the code behind every claim on this page.</p>
    </div>
  </article>
</section>
