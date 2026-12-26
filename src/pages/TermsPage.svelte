<script lang="ts">
  import { LEGAL_UPDATED, LEGAL_VERSION } from '../lib/legal'
  import { productFacts } from '../lib/product-facts'
  import { productState } from '../lib/product-state.svelte'
  import { accountUrl, operator, privacyEmail } from '../lib/runtime-config'

  const supportFormUrl = accountUrl('/support')
  const facts = $derived(productFacts(productState.status))
</script>

<section class="page-hero compact-page-hero legal-hero">
  <h1>Terms of use</h1>
  <p class="intro">These terms govern your use of the Sesame website, your Sesame account and Sesame Mail. By using them, you agree to what follows.</p>
  <p class="page-meta">Version {LEGAL_VERSION} · Updated {LEGAL_UPDATED}</p>
</section>
<section class="section document-section">
  <nav class="document-nav" aria-label="On this page">
    <strong>On this page</strong>
    <a href="#accept">Acceptance</a>
    <a href="#beta">Beta &amp; warranty</a>
    <a href="#accounts">Accounts &amp; use</a>
    <a href="#restrictions">Restrictions</a>
    <a href="#complaints">Complaints</a>
    <a href="#licence">Licence &amp; IP</a>
    <a href="#liability">Liability</a>
    <a href="#law">Operator &amp; law</a>
  </nav>
  <article class="document-copy">
    <div id="accept"><h2>Acceptance</h2><p>Creating a Sesame website account requires you to agree to these Terms of Use and acknowledge the <a href="/privacy">Privacy Policy</a>. The account service records this document version and the server time of that action. If you do not agree, do not create an account{facts.termsAcceptSuffix}.</p></div>
    <div id="beta"><h2>Beta and backups</h2><p>{facts.betaSentence} It has not completed an independent security review and may change, fail, or be withdrawn. Keep an encrypted backup and do not rely on Sesame as your only recovery path until it is finished.</p></div>
    <div id="accounts"><h2>Accounts and acceptable use</h2><p>A website account manages licence records, sessions, and connected desktop devices. It is not a vault account, so do not enter a vault password, recovery kit, backup code, TOTP seed, or vault export on the website. Keep your account credentials secure and use Sesame only lawfully and for accounts you are authorised to use.</p></div>
    <div id="restrictions"><h2>When we restrict an account</h2>
      <p>We may pause your outgoing mail or suspend your account if:</p>
      <ul>
        <li>it sends spam, phishing or malware</li>
        <li>it's used to harass someone or to break the law</li>
        <li>someone else seems to have taken it over</li>
        <li>we suspect payment fraud</li>
        <li>the law requires it</li>
        <li>you ask us to</li>
      </ul>
      <p>When only outgoing mail is paused, mail sent to you still arrives. While your account is suspended, it isn't delivered. If the suspension ends within 48 hours, that mail may still arrive later.</p>
      <p>A person decides on each of these restrictions. We tell you when it starts, with the reason and how to disagree. You get an email if your account has an address we can use, and we keep the notice in your account. If your account is suspended, you see the notice when you sign in.</p>
      <p>Sometimes we can't give the reason, because of a security check, someone's safety or a legal duty. We still tell you about the restriction in the same way, with the time it ends. That is at most 48 hours later. If we have to extend it, we tell you the new time. Each extension is at most 30 days. We can extend it more than once, and there is no fixed total limit.</p>
      <p>Our system can also pause outgoing mail by itself, when an address sends too much at once. Nobody reviews that pause before it starts. Contact support and a person will review it.</p>
    </div>
    <div id="complaints"><h2>If you disagree</h2>
      <p>Write to {#if supportFormUrl}<a href={supportFormUrl}>support</a>{:else}<a href={`mailto:${privacyEmail}`}>{privacyEmail}</a>{/if} and say what you want us to look at again. You don't need to be signed in. A person reviews it and answers in writing within 14 days.</p>
      <p>You can also complain to the Communications Regulatory Authority of Lithuania (RRT), to the Digital Services Coordinator in your EU country, or go to court.</p>
    </div>
    <div id="licence"><h2>Licence and intellectual property</h2><p>The Sesame software is free software under the GNU Affero General Public License v3.0 or later. Your rights to use, study, modify, and share it come from that licence, and nothing in these terms reduces them. These terms govern this website and the hosted account service, not your use of the source.</p><p>One thing sits outside the licence. The Sesame name, logo, and publisher identity are not granted by the AGPL: a modified build or a modified hosted service must use its own product name and identity, which is what keeps "Sesame" meaning this project. Truthful compatibility statements remain fine.</p></div>
    <div id="liability"><h2>Liability</h2><p>To the extent allowed by applicable law, Sesame is not responsible for indirect or consequential loss, or loss caused by using an unfinished beta without an independent backup. Nothing in these Terms excludes rights or liability that cannot lawfully be excluded, including mandatory consumer protections.</p></div>
    <div id="law"><h2>Operator and applicable law</h2><p>{operator.name}, company code {operator.code}, {operator.address}, runs the Sesame website, the account service and Sesame Mail. The mandatory protections of the country you live in still apply. Contact <a href="/support">support</a> with questions. Authorities can find our contact details on a <a href="/authorities">page for them</a>.</p><p class="doc-meta">Version {LEGAL_VERSION} · Updated {LEGAL_UPDATED}.</p></div>
  </article>
</section>
