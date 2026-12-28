<script lang="ts">
  import { LEGAL_UPDATED, LEGAL_VERSION } from '../lib/legal'
  import { productFacts } from '../lib/product-facts'
  import { productState } from '../lib/product-state.svelte'
  import { privacyEmail, siteHost } from '../lib/runtime-config'

  const facts = $derived(productFacts(productState.status))
</script>

<section class="page-hero compact-page-hero legal-hero">
  <h1>Privacy policy</h1>
  <p class="intro">Sesame keeps your vault on your devices. If you turn on Sync, your server also receives an encrypted copy. This policy explains the limited data the website and account service handle, what the browser extension and the Android app do, and your rights under the GDPR, UK GDPR, and similar laws.</p>
  <p class="page-meta">Version {LEGAL_VERSION} · Updated {LEGAL_UPDATED} · Applies to {siteHost}, the Sesame website account, the Sesame browser extension, and the Sesame Android app</p>
</section>
<section class="section document-section">
  <nav class="document-nav" aria-label="On this page">
    <strong>On this page</strong>
    <a href="#controller">Who we are</a>
    <a href="#data">Data we process</a>
    <a href="#extension">Browser extension</a>
    <a href="#android">Android app</a>
    <a href="#basis">Purposes and legal bases</a>
    <a href="#retention">Retention and recipients</a>
    <a href="#transfers">International transfers</a>
    <a href="#rights">Your rights</a>
    <a href="#delete">Delete your data</a>
    <a href="#contact">Contact and changes</a>
  </nav>
  <article class="document-copy">
    <div id="controller">
      <h2>Who is responsible</h2>
      <p>Sesame runs the desktop app, the Android app and the website at {siteHost}. For the optional website account, Sesame is the data controller. Send privacy requests to <a href={`mailto:${privacyEmail}`}>{privacyEmail}</a>. {facts.privacyControllerSentence}</p>
    </div>

    <div id="data">
      <h2>What we process</h2>
      <p>The desktop app keeps your vault entries, unlock material, imported exports, 2FA seeds, backup codes, and recovery notes on your device. The website and the account service are not built to receive them. If you turn on Sync, the desktop app sends an encrypted copy of your vault to the sync server you choose. {facts.syncAvailable ? 'That is a server you run or Sesame\'s hosted Sync.' : 'That is a server you run, because hosted Sync is not available yet.'} The copy is encrypted on your device, so the server holds data it cannot read.</p>
      <p>The desktop app asks GitHub whether a new version exists when it starts, once a day, and once an hour after a check that could not get through. The request carries no account or vault details, and GitHub sees your IP address and the time of each check. You can turn it off in Settings under About Sesame. While Sync is on, Sesame also reads the same update information from GitHub before it syncs, at most once an hour or every five minutes after a failed try, to learn the oldest version Sync accepts, and that switch does not stop it.</p>
      <p>A desktop linked to a Sesame account asks the account service whether the link still works and whether Sync is open, and for the account email and the Sync plan after you unlock it and each time you open Account in Settings. The request carries the desktop link token and nothing from the vault. A desktop paired with your own server does not make it.</p>
      <p>If you create a website account, the account service handles this data:</p>
      <ul>
        <li>Your email address, whether it is verified, a salted password hash, and the Terms and Privacy Policy versions you accepted.</li>
        <li>Your licence records and the identifiers of your connected desktops.</li>
        <li>Session, CSRF, and passkey tokens, session times, and short-lived rate-limit data derived from network information.</li>
        <li>A record of account security events, such as sign-ins and changes.</li>
        <li>The text you send through the support form, which takes no attachments and rejects likely secrets before sending.</li>
      </ul>
      <p>Sesame has no advertising, behavioural analytics, profiling, session replay, or third-party trackers, and it does not sell or rent personal data.</p>
    </div>

    <div id="extension">
      <h2>The browser extension</h2>
      <p class="page-meta">Extension notice updated 16 December 2026</p>
      <p>The extension reads the form on the active tab. When you ask it to fill a form, it asks the desktop app for the values and waits for your approval. The paired extension encrypts vault requests and replies.</p>
      <p>When you save a login from a form, the extension sends the password and any username you entered to the desktop app on your computer. When you ask Sesame to generate a replacement password, the extension sends the site address and password settings. After you approve, the desktop app returns the current and new passwords to fill the form.</p>
      <p>The extension does not save passwords in browser storage or send them to a Sesame server. Your browser profile stores pairing keys, site preferences and setup choices. For a pending sign-up or password change, the extension can keep the site address, a reference to the request, its type and its start time in browser session storage.</p>
      <p>To revoke access for all profiles, open Settings in the desktop app, choose Browser, then Disconnect next to Disconnect every browser.</p>
    </div>

    <div id="android">
      <h2>The Android app</h2>
      <p>The Android app keeps your vault on your phone, encrypted with your master password, and it needs no account. Android backup and device transfer leave it out.</p>
      <p>The app connects to the network only for Sync and PC link, and only after you set them up. Sync sends an encrypted copy of your vault, the phone's public keys and the device name "Android phone" to {facts.syncAvailable ? 'Sesame\'s hosted Sync or a server you run' : 'a server you run, because hosted Sync is not available yet'}, and the server cannot read the vault. PC link fetches an encrypted copy of your desktop vault from your computer over your local network.</p>
      <p>When you pick Sesame as your autofill service, Android shows it the form you are filling so it can offer matching logins, and Sesame does not keep or send that form. The app has no analytics, crash reporting, or advertising.</p>
    </div>

    <div id="basis">
      <h2>Why we process it</h2>
      <p>For users in the EEA and the UK, the account service relies on contract to provide the account, licences, sessions, desktop connections, and recovery. It relies on legitimate interests to prevent abuse, protect the service, and answer support requests.</p>
      <p>You must agree to the Terms to create an account. Acknowledging this policy does not give permission for marketing or tracking. The desktop vault does not need a website account.</p>
    </div>

    <div id="retention">
      <h2>Retention and recipients</h2>
      <p>Account records stay until you ask for deletion or the beta closes. Website sessions last up to 30 days unless you sign out or revoke them sooner. Account security events are kept for 180 days. The CSRF token lasts up to one hour, and a passkey token lasts up to ten minutes. Support requests have no automatic expiry in this beta, so keep sensitive information out of them and ask for deletion by email when you no longer need them.</p>
      <p>Two processors run the service, and there are no others:</p>
      <ul>
        <li>Hetzner Online GmbH in Falkenstein, Germany, hosts the server, the account database, and the mail relay that sends account email. All account data is stored there, inside the EU.</li>
        <li>Cloudflare, Inc. in the United States provides DNS for the domain and forwards mail sent to published contact addresses, such as the privacy address, to an operator mailbox.</li>
      </ul>
      <p>Account email goes out through Sesame's own mail relay on the Hetzner server, so Sesame uses no outside outgoing mail service for verification, recovery, or email change messages.</p>
    </div>

    <div id="transfers">
      <h2>International transfers</h2>
      <p>Account records, the database, and outgoing account email stay in Germany, inside the EEA, so they need no transfer safeguard.</p>
      <p>Cloudflare is established in the United States. A message you send to a published contact address passes through Cloudflare, which is a processor outside the EEA. That transfer relies on Cloudflare's data processing terms, including the European Commission's standard contractual clauses. If you prefer not to use that route, contact us through the support form, which does not use Cloudflare mail routing.</p>
    </div>

    <div id="rights">
      <h2>Your rights</h2>
      <p>Under applicable law you can ask for access to your data, correction, deletion, restriction, and a portable copy, and you can object to processing based on legitimate interests. Email <a href={`mailto:${privacyEmail}`}>{privacyEmail}</a> to use these rights. You can also complain to your local data protection authority. Where the GDPR applies, we aim to reply within one month.</p>
    </div>

    <div id="delete">
      <h2>Delete your data</h2>
      <p>Your vault lives on your own devices, and you can delete what Sesame's server holds about you at any time.</p>
      <p>On a phone or computer, deleting the vault or uninstalling Sesame removes it from that device. Sesame's server never had a readable copy.</p>
      <p>To remove one device from Sync, open Sync in Settings on your computer and choose Remove next to the device. Your other devices get a new vault key, and the server deletes the copy of the vault key it held for the removed device. A record that the device was removed stays until you delete the synced vault or your account.</p>
      <p>To delete everything on Sesame's server, sign in to your Sesame account, choose Delete account on the Overview page, enter your password and type DELETE. This deletes the account at once with its sessions, licences, desktop links, security events and the synced vault with every linked device.</p>
      <p>You can also email <a href={`mailto:${privacyEmail}`}>{privacyEmail}</a> and we delete it for you and reply within one month.</p>
      <p>A support request you sent stays, with your email address and message, until you ask us to delete it. Account emails already in the mail queue are sent or dropped within 7 days, and the server deletes them 7 days after that. The staff audit log keeps the account's ID next to any action staff took on the account, because entries in that log can't be changed or removed. If we invited you to the beta, the invitation and its entry in the staff audit log keep your email address.</p>
    </div>

    <div id="contact">
      <h2>Contact and changes</h2>
      <p>Send privacy questions and requests to <a href={`mailto:${privacyEmail}`}>{privacyEmail}</a> or use the <a href="/support">support page</a>. Before a material change applies to existing accounts, we will publish the new version and highlight what changed.</p>
      <p class="doc-meta">Version {LEGAL_VERSION} · Updated {LEGAL_UPDATED}.</p>
    </div>
  </article>
</section>
