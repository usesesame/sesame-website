<script lang="ts">
  import { LEGAL_UPDATED, LEGAL_VERSION } from '../lib/legal'
  import { productFacts } from '../lib/product-facts'
  import { productState } from '../lib/product-state.svelte'
  import { operatorAddress, privacyEmail, siteHost } from '../lib/runtime-config'

  const facts = $derived(productFacts(productState.status))
</script>

<section class="page-hero compact-page-hero legal-hero">
  <h1>Privacy policy</h1>
  <p class="intro">Sesame keeps your vault on your devices. If you turn on Sync, your server also receives an encrypted copy. This policy explains what the website, your account, hosted Sync and Sesame Mail store, what the browser extension and the Android app do, and your rights under the GDPR, UK GDPR, and similar laws.</p>
  <p class="page-meta">Version {LEGAL_VERSION} · Updated {LEGAL_UPDATED} · Applies to {siteHost}, the Sesame website account, hosted Sync, Sesame Mail, the Sesame browser extension, and the Sesame Android app</p>
</section>
<section class="section document-section">
  <nav class="document-nav" aria-label="On this page">
    <strong>On this page</strong>
    <a href="#controller">Who we are</a>
    <a href="#data">Data we process</a>
    <a href="#sync">Hosted Sync</a>
    <a href="#mail">Sesame Mail</a>
    <a href="#extension">Browser extension</a>
    <a href="#android">Android app</a>
    <a href="#basis">Purposes and legal bases</a>
    <a href="#retention">How long we keep it</a>
    <a href="#companies">Who handles it</a>
    <a href="#transfers">International transfers</a>
    <a href="#children">Children</a>
    <a href="#rights">Your rights</a>
    <a href="#delete">Delete your data</a>
    <a href="#contact">Contact and changes</a>
  </nav>
  <article class="document-copy">
    <div id="controller">
      <h2>Who is responsible</h2>
      <p>Domantas Rutkauskas runs Sesame and the website at {siteHost}, and is the data controller for your website account, hosted Sync and Sesame Mail. The postal address is {operatorAddress}. Send privacy requests to <a href={`mailto:${privacyEmail}`}>{privacyEmail}</a>. Once the company that will run Sesame is registered, its name and address will be here.</p>
    </div>

    <div id="data">
      <h2>What we process</h2>
      <p>The desktop app keeps your vault entries, unlock material, imported exports, 2FA seeds, backup codes, and recovery notes on your device. The website and the account service are not built to receive them. If you turn on Sync, the desktop app sends an encrypted copy of your vault to the sync server you choose. {facts.syncAvailable ? 'That is a server you run or Sesame\'s hosted Sync.' : 'That is a server you run, because hosted Sync is not available yet.'} The copy is encrypted on your device, so the server holds data it cannot read.</p>
      <p>The desktop app asks GitHub whether a new version exists when it starts, once a day, and once an hour after a check that could not get through. The request carries no account or vault details, and GitHub sees your IP address and the time of each check. You can turn it off in Settings under About Sesame. While Sync is on, Sesame also reads the same update information from GitHub before it syncs, at most once an hour or every five minutes after a failed try, to learn the oldest version Sync accepts, and that switch does not stop it.</p>
      <p>A desktop linked to a Sesame account asks the account service whether the link still works and whether Sync is open, and for the account email and the Sync plan after you unlock it and each time you open Account in Settings. The request carries the desktop link token and nothing from the vault. A desktop paired with your own server does not make it.</p>
      <p>If you create a website account, the account service handles this data:</p>
      <ul>
        <li>Your username or email address, a recovery email if you add one, whether an address is verified, a salted password hash if you set a password, the Terms and Privacy Policy versions you accepted, and whether you were invited to Sesame Mail.</li>
        <li>Your licence records, and the name, app version, system and last use of each desktop you connect.</li>
        <li>The public keys and names of your passkeys.</li>
        <li>If you turn on two-step sign-in, the secret you share with your authenticator app, when you turned it on, which code you used last, and how many wrong codes were tried. We store the secret encrypted, but our server has the key, because it needs the secret to check your codes. If you choose to sign in only with a passkey, we record that choice.</li>
        <li>A hash of your recovery code, if you have one.</li>
        <li>Session, CSRF, and passkey tokens, a token for a sign-in that waits for its code, sign-in times, the day a session was last used, a browser and system label such as "Firefox on Linux", and short-lived rate-limit data derived from network information.</li>
        <li>A record of account security events, such as sign-ins and changes, and copies of the security emails, warnings, and notices about paused mail or a suspended account that we sent you or kept in your account.</li>
        <li>The text you send through the support form, which takes no attachments and rejects likely secrets before sending.</li>
        <li>A diagnostics report, only when you send one from the desktop app. It holds the app version, your system, the state of Sync and a list of event codes, and nothing from the vault.</li>
        <li>Abuse reports, with the address you reported, what you wrote, and your name and email if you gave them.</li>
      </ul>
      <p>To create an account, you have to give a username or email address and a password. Without them we can't open the account. A recovery email is optional.</p>
      <p>Sesame has no advertising, behavioural analytics, profiling, session replay, or third-party trackers, and it does not sell or rent personal data.</p>
    </div>

    <div id="sync">
      <h2>Hosted Sync</h2>
      <p>If you turn on Sync and choose Sesame's server, it stores:</p>
      <ul>
        <li>Up to two encrypted copies of your vault. Your devices hold the key, so we can't read them.</li>
        <li>Each device's public keys, the time it was added, and its name in encrypted form.</li>
        <li>A copy of the vault key for each device that still has to receive it, which only that device can open. We keep it until the device confirms that it has the key, the key changes again, or the synced vault is deleted.</li>
        <li>A signed list of devices you added or removed and of key changes, and up to 10,000 change records. A record holds the time, the device, the size of the vault copy and a signature.</li>
        <li>The latest change each device has seen, and when.</li>
      </ul>
      <p>So we can see how many devices you have, when they sync and how large the encrypted vault is. We can't see your logins, the sites they're for, or how many there are. The synced vault is stored under a code made from your account, and our server can link the two.</p>
      <p>Only a device that is already in Sync can let a new one in. If you lose every device, we can't recover the vault for you, and the copy on the server can't be opened. An encrypted backup you saved yourself still opens with its master password or recovery kit.</p>
    </div>

    <div id="mail">
      <h2>Sesame Mail</h2>
      <p>If you use Sesame Mail, our servers also store:</p>
      <ul>
        <li>Your address, aliases, custom domains and Mail settings.</li>
        <li>Your public key. When you make a key in Mail, we also store a copy of your private key, locked with your Mail passphrase before it leaves your browser. We never receive the passphrase, and turning off "Open on other devices" in Mail settings deletes the copy.</li>
        <li>A list of the keys Mail remembers for people you exchange encrypted mail with, encrypted in your browser so we can't read it.</li>
        <li>Hashes of app passwords, with their names and the day they were last used.</li>
        <li>Counts of the mail you sent over the last 30 days, and whether your sending is paused or limited. We use them to stop spam.</li>
        <li>Your messages and folders.</li>
      </ul>
      <h3>Which messages we can read</h3>
      <p>New mail arrives at our server in readable form unless the sender encrypted it. The server checks it for spam, then encrypts the text, attachments and subject with your public key and stores that copy. We can't decrypt it. If the sender signed the mail, its subject stays readable. Without a working key, new mail to you is turned away and the sender's server tries again later. In rare cases, such as a key that expires during delivery, a message is stored readable.</p>
      <p>Most mail you send isn't encrypted on its way, so the server can read it while sending it. If you have a Mail key, Mail encrypts the copy in your Sent folder. When it can't, it asks you before sending. Mail you send from another app can be readable in Sent. Mail from before you had a key stays readable until you encrypt it in Mail settings. When every recipient has a key and yours is unlocked, Mail encrypts the message in your browser, so the server can't read the text or attachments at all.</p>
      <p>If you have a Mail key, Mail encrypts drafts in your browser. A file you add to a draft while your mail is locked can stay readable on the server for about a day. Without a key, drafts are readable on the server. The server can always see who a draft is addressed to.</p>
      <p>Encryption doesn't cover everything. For all mail, the server can see who sent it, who receives it and when. It can also see the subject of mail in your Sent folder, of encrypted mail stored before we began hiding subjects, and of most mail while it arrives.</p>
      <p>Mail keeps an encrypted cache in your browser. It doesn't load remote images until you say yes.</p>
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
      <p>For users in the EEA and the UK, we rely on contract to provide the account, hosted Sync, Mail, licences, sessions, desktop connections, and recovery. We rely on legitimate interests to prevent abuse, protect the service, keep backups, and answer support requests. We rely on legal obligation when the law requires us to keep data or give it to an authority.</p>
      <p>You must agree to the Terms to create an account. Acknowledging this policy does not give permission for marketing or tracking. We don't make automated decisions with a legal or similarly serious effect on you. Mail can pause your outgoing mail by itself when you send too much at once, when too many messages go to addresses that don't exist, or when people report your mail as spam. A person reviews it if you ask. The desktop vault does not need a website account.</p>
    </div>

    <div id="retention">
      <h2>How long we keep it</h2>
      <ul>
        <li><strong>Account records</strong> stay until you delete the account or the beta closes.</li>
        <li><strong>A synced vault</strong> stays until you delete it, delete your account, or the last device leaves Sync. A new copy replaces the older of the two. After a device is removed or leaves, or you change the vault key, the next upload deletes all older copies.</li>
        <li><strong>The beta list</strong> keeps an email address we invited until you ask us to remove it. Deleting an account with that verified address removes it too.</li>
        <li><strong>Website sessions</strong> last up to 30 days unless you sign out or revoke them sooner. A CSRF token lasts up to one hour. A passkey token, and a sign-in that waits for its code, last up to ten minutes.</li>
        <li><strong>Two-step sign-in data</strong> is deleted when you turn it off, use your recovery code instead of a code, or delete your account. A setup you don't finish is deleted within two hours.</li>
        <li><strong>Account security events</strong>, such as sign-ins, stay for 90 days. Copies of security emails, warnings and notices stay for 180 days, and a notice about a suspension or paused mail stays longer while your account is suspended.</li>
        <li><strong>Connected desktops</strong> are removed after 90 days without use.</li>
        <li><strong>Diagnostics reports</strong> are deleted after 30 days, or after 7 days when no account sent them.</li>
        <li><strong>Support requests</strong> are deleted 90 days after they close. A request waiting for your reply closes after 14 days, and any other closes after 60 days without activity.</li>
        <li><strong>Abuse reports</strong> follow the same periods. A report we passed to the authorities stays until we release it, even if you delete your account.</li>
        <li><strong>Mail</strong> stays until you delete it. Trash is emptied after 30 days.</li>
        <li><strong>Usernames and Mail addresses on Sesame's own domains</strong> are never given to someone else, so we keep a hash of each claimed name for good. This doesn't cover addresses on a domain you bring yourself.</li>
        <li><strong>The mail server's log</strong> is deleted after 90 days. It holds the connecting IP address, the sender and recipient addresses and the time, and no subject or text.</li>
        <li><strong>The account service's log</strong> holds the time, the kind of request and the result, without your name, address or IP address. It's deleted when it reaches a size limit, not after a fixed time.</li>
        <li><strong>Backups</strong> are made every night and encrypted. The 14 newest stay on our servers. Copies stored elsewhere are deleted within 92 days, so something you delete can stay in a backup for that long. We also make an encrypted backup before each server update. We delete those after 90 days, except the three newest and any we still need to undo an update.</li>
      </ul>
    </div>

    <div id="companies">
      <h2>Who handles it</h2>
      <p>These companies work for us:</p>
      <ul>
        <li>Hetzner Online GmbH in Germany hosts our servers, including the account database, Mail, and the relay that sends account email. The relay logs the recipient and time of each account email.</li>
        <li>Backblaze, Inc. in the United States stores copies of our backups in its EU region. We encrypt the backups first, and Backblaze doesn't have the key.</li>
        <li>Cloudflare, Inc. in the United States provides DNS for our domains.</li>
      </ul>
      <p>To check incoming mail for spam, our mail server looks things up in public blocklists. They can see the IP addresses of the servers and computers the message passed through, any IP address, domain or link in it, and hashes of email addresses in it. They don't get the message. The lists are run by Spamhaus, SpamCop, Barracuda, Mailspike, Validity, SpamEatingMonkey, VirusFree, blocklist.de, DNSWL, SURBL, URIBL, and MSBL.</p>
      <p>If a message has a shortened link, our server opens the link to see where it leads. The company behind the short link sees that visit from our server.</p>
      <p>Mail you send to another provider goes to that provider.</p>
    </div>

    <div id="transfers">
      <h2>International transfers</h2>
      <p>Accounts and mail are stored in Germany, and mail to our contact addresses arrives on our own server there.</p>
      <p>Backblaze and Cloudflare are established in the United States. Backblaze stores the encrypted backups inside the EU. For Cloudflare we rely on its data processing terms, including the European Commission's standard contractual clauses. Some blocklists are run from outside the EEA, and they get only the lookups described above.</p>
    </div>

    <div id="children">
      <h2>Children</h2>
      <p>You must be at least 14 to create an account. If you think a younger child has one, write to <a href={`mailto:${privacyEmail}`}>{privacyEmail}</a> and we delete it.</p>
    </div>

    <div id="rights">
      <h2>Your rights</h2>
      <p>Under applicable law you can ask for access to your data, correction, deletion, restriction, and a portable copy, and you can object to processing based on legitimate interests. Email <a href={`mailto:${privacyEmail}`}>{privacyEmail}</a> to use these rights. You can also complain to the data protection authority where you live or work. In Lithuania that is the <a href="https://vdai.lrv.lt" rel="noreferrer">State Data Protection Inspectorate</a>, L. Sapiegos g. 17, 10312 Vilnius. Where the GDPR applies, we aim to reply within one month.</p>
    </div>

    <div id="delete">
      <h2>Delete your data</h2>
      <p>Your vault lives on your own devices, and you can delete your account at any time.</p>
      <p>On a phone or computer, deleting the vault or uninstalling Sesame removes it from that device. Sesame's server never had a readable copy.</p>
      <p>To remove one device from Sync, open Sync in Settings on your computer and choose Remove next to the device. Your other devices get a new vault key, and the next upload deletes the older copies of your vault. The removed device's public keys, its encrypted name and the record of its removal stay until the synced vault is deleted. When the last device leaves Sync, the whole synced vault is deleted.</p>
      <p>To delete your account, sign in to it, choose Delete account on the Overview page, type DELETE and confirm with your password, or with your passkey if you have no password. If two-step sign-in is on, you also enter a code. This deletes the account at once with its sessions, licences, desktop links, security events and the synced vault with every linked device. It also deletes your support requests, including ones you sent from your verified address without signing in.</p>
      <p>If you use Sesame Mail, your messages, addresses and keys are deleted too, normally within a day.</p>
      <p>You can also email <a href={`mailto:${privacyEmail}`}>{privacyEmail}</a> and we delete it for you and reply within one month.</p>
      <p>An abuse report we passed to the authorities stays until we release it. Account emails already in the mail queue are sent or dropped within 7 days, and the server deletes them 7 days after that. The staff audit log keeps the account's ID next to any action staff took on the account, because entries in that log can't be changed or removed. If we invited you to the beta, an older entry in that log can still hold your email address.</p>
    </div>

    <div id="contact">
      <h2>Contact and changes</h2>
      <p>Send privacy questions and requests to <a href={`mailto:${privacyEmail}`}>{privacyEmail}</a> or use the <a href="/support">support page</a>. Before a material change applies to existing accounts, we will publish the new version and highlight what changed.</p>
      <p>This version adds our postal address, what hosted Sync stores, the age limit, and where to complain in Lithuania. It also says that we never give a used username to someone else.</p>
      <p class="doc-meta">Version {LEGAL_VERSION} · Updated {LEGAL_UPDATED}.</p>
    </div>
  </article>
</section>
