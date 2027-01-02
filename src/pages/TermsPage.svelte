<script lang="ts">
  import { LEGAL_UPDATED, LEGAL_VERSION } from '../lib/legal'
  import { productFacts } from '../lib/product-facts'
  import { productState } from '../lib/product-state.svelte'
  import { accountUrl, operatorAddress, privacyEmail } from '../lib/runtime-config'

  const reportUrl = accountUrl('/report')

  const facts = $derived(productFacts(productState.status))
</script>

<section class="page-hero compact-page-hero legal-hero">
  <h1>Terms of use</h1>
  <p class="intro">These terms cover the Sesame website, your Sesame account, hosted Sync and Sesame Mail.</p>
  <p class="page-meta">Version {LEGAL_VERSION} · Updated {LEGAL_UPDATED}</p>
</section>
<section class="section document-section">
  <nav class="document-nav" aria-label="On this page">
    <strong>On this page</strong>
    <a href="#operator">Who runs Sesame</a>
    <a href="#accept">Acceptance</a>
    <a href="#beta">Beta and backups</a>
    <a href="#accounts">Accounts and use</a>
    <a href="#services">Sync and Mail</a>
    <a href="#restrictions">Restrictions</a>
    <a href="#complaints">Reports and complaints</a>
    <a href="#licence">Licence</a>
    <a href="#liability">Liability</a>
    <a href="#changes">Changes</a>
    <a href="#law">Law and courts</a>
  </nav>
  <article class="document-copy">
    <div id="operator"><h2>Who runs Sesame</h2>
      <p>Domantas Rutkauskas runs the Sesame website, accounts, hosted Sync and Sesame Mail. The postal address is {operatorAddress}.</p>
      <p>Email <a href={`mailto:${privacyEmail}`}>{privacyEmail}</a> or use the <a href="/support">support page</a>. Authorities can use the same email address. You can write in Lithuanian or English.</p>
    </div>
    <div id="accept"><h2>Acceptance</h2><p>Creating a Sesame website account requires you to agree to these Terms of Use and acknowledge the <a href="/privacy">Privacy Policy</a>. The account service records this document version and the server time of that action. If you do not agree, do not create an account{facts.termsAcceptSuffix}.</p></div>
    <div id="beta"><h2>Beta and backups</h2><p>{facts.betaSentence} It has not completed an independent security review and may change, fail, or be withdrawn. Keep an encrypted backup and do not rely on Sesame as your only recovery path until it is finished.</p></div>
    <div id="accounts"><h2>Accounts and acceptable use</h2>
      <p>You must be at least 14 to create an account. If you're under 18, you need permission from a parent or guardian.</p>
      <p>Keep your sign-in details safe. Never enter a vault password, recovery kit, backup code, authenticator secret or vault export on the website.</p>
      <p>Don't use Sesame to:</p>
      <ul>
        <li>send spam, phishing or malware</li>
        <li>harass someone or break the law</li>
        <li>get into an account that isn't yours</li>
        <li>overload or damage the service</li>
      </ul>
    </div>
    <div id="services"><h2>Hosted Sync and Mail</h2>
      <p>Hosted Sync and Mail are free. Mail is by invitation. Both have limits on storage and use, so they keep working for everyone.</p>
      <p>You can stop at any time and <a href="/privacy#delete">delete your account</a> without giving a reason.</p>
      <p>We can't promise to run them forever. If we close hosted Sync or Mail, we tell you at least 30 days before, unless the law or a serious security problem forces us to act sooner. Your vault stays on your devices, and you can run your own sync server.</p>
    </div>
    <div id="restrictions"><h2>When we restrict an account</h2>
      <p>We may limit or pause your outgoing mail or suspend your account if you break the rules above, if someone else seems to have taken it over, if the law requires it, or if you ask us to.</p>
      <p>We can't read a synced vault, so we don't check what is in it. Software checks incoming mail for spam. It can also pause your outgoing mail when you send too much at once, when too many messages go to addresses that don't exist, or when people report your mail as spam. A person reviews that if you ask. A person always decides before an account is suspended.</p>
      <p>We tell you when a restriction starts, with the reason and how to disagree. You get an email if your account has an address we can use, and we keep the notice in your account.</p>
      <p>Sometimes we can't give the reason, because of a security check, someone's safety or a legal duty. We still tell you about the restriction and when it ends, which is at most 48 hours later. We may extend it by up to 30 days at a time, and we tell you each time.</p>
    </div>
    <div id="complaints"><h2>Reports and complaints</h2>
      <p>Anyone can report illegal content or abuse {#if reportUrl}with the <a href={reportUrl}>report form</a> or by email to{:else}by email to{/if} <a href={`mailto:${privacyEmail}`}>{privacyEmail}</a>. A person reviews each report. If you gave an email address, we confirm that we got it and tell you what we decided.</p>
      <p>If you disagree with a decision or have another complaint, write to <a href="/support">support</a> or <a href={`mailto:${privacyEmail}`}>{privacyEmail}</a> and say what you want us to do. You don't need to be signed in. A person answers within 14 days, for free.</p>
      <p>If we can't agree, consumers can ask the <a href="https://vvtat.lrv.lt" rel="noreferrer">State Consumer Rights Protection Authority</a>, A. Goštauto g. 12, 01108 Vilnius, to settle the dispute out of court. For Mail, ask the <a href="https://rrt.lt" rel="noreferrer">Communications Regulatory Authority</a>, Mortos g. 14, 03219 Vilnius. It also takes complaints about restrictions and illegal content, as does the Digital Services Coordinator in your EU country. You can go to court at any time.</p>
    </div>
    <div id="licence"><h2>Licence and intellectual property</h2><p>The Sesame software is free software under the GNU Affero General Public License v3.0 or later. Your rights to use, study, modify, and share it come from that licence, and nothing in these terms reduces them. These terms govern this website and the hosted account service, not your use of the source.</p><p>One thing sits outside the licence. The Sesame name, logo, and publisher identity are not granted by the AGPL: a modified build or a modified hosted service must use its own product name and identity, which is what keeps "Sesame" meaning this project. Truthful compatibility statements remain fine.</p></div>
    <div id="liability"><h2>Liability</h2>
      <p>Hosted Sync and Mail are free and unfinished. As far as the law allows, we aren't responsible for indirect loss, or for lost data that an encrypted backup would have saved.</p>
      <p>Nothing in these terms limits our responsibility for harm we cause on purpose or through gross negligence, for injury or death, or for any other right the law gives you as a consumer.</p>
    </div>
    <div id="changes"><h2>Changes to these terms</h2>
      <p>We may change these terms when the law, the service or its security changes. We tell you about an important change by email or in your account at least 30 days before it applies, unless the law or a serious security problem requires it sooner. If you don't agree, you can delete your account before then.</p>
    </div>
    <div id="law"><h2>Law and courts</h2>
      <p>Lithuanian law applies to these terms. If you're a consumer in another country, you also keep the protections that its law doesn't let a contract take away.</p>
      <p>You can take us to court where you live or in Lithuania. If you're a consumer, we can take you to court only in the country where you live.</p>
      <p class="doc-meta">Version {LEGAL_VERSION} · Updated {LEGAL_UPDATED}.</p>
    </div>
  </article>
</section>
