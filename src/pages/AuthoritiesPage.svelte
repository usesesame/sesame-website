<script lang="ts">
  import { accountUrl, operator } from '../lib/runtime-config'

  const reportUrl = accountUrl('/report')
</script>

<section class="page-hero compact-page-hero legal-hero">
  <h1>Information for authorities</h1>
  <p class="intro" lang="lt">Čia aprašyta, kaip policija, teismai ir kitos institucijos gali pateikti prašymą.</p>
  <p class="intro">How the police, courts and other authorities can send us a request.</p>
</section>
<section class="section document-section">
  <nav class="document-nav" aria-label="On this page">
    <strong>On this page</strong>
    <a href="#lietuviskai" lang="lt">Lietuviškai</a>
    <a href="#english">English</a>
  </nav>
  <article class="document-copy">
    <div id="lietuviskai" lang="lt">
      <h2>Institucijoms</h2>
      <p>Prašymus, nurodymus ir teismo nutartis siųskite adresu <a href={`mailto:${operator.legalEmail}`}>{operator.legalEmail}</a>. Rašykite lietuvių arba anglų kalba. Prašymus priimame bet kuriuo paros metu.</p>
      <p>Paslaugų teikėjas: {operator.name}, įmonės kodas {operator.code}, {operator.address}.</p>
      <h3>Ką nurodyti prašyme</h3>
      <ul>
        <li>Prašymo sudarymo datą ir laiką.</li>
        <li>Instituciją, pareigūno vardą, pavardę, pareigas ir kontaktus.</li>
        <li>Teisinį pagrindą, tai yra teisės aktą ir jo straipsnį. Jeigu reikalinga teismo nutartis, pridėkite ją.</li>
        <li>Tikslą, kuriam reikia duomenų.</li>
        <li>Laikotarpį, už kurį prašote duomenų.</li>
        <li>Kokių duomenų prašote ir su kokiu Sesame Mail adresu, naudotojo vardu ar paskyros kodu jie susiję.</li>
      </ul>
      <p>Jeigu prašyme nenurodytas teisinis pagrindas arba trūksta kitos informacijos, duomenų nepateiksime ir parašysime, ko trūksta. Prieš pateikdami duomenis, siuntėją patikriname viešai skelbiamu institucijos telefono numeriu.</p>
      <h3>Ko negalime pateikti</h3>
      <p>Negalime perskaityti saugyklų turinio ir iššifruoti laiškų, kuriuos saugome užšifruotus. Kokius duomenis saugome ir kiek laiko, aprašyta <a href="/privacy">privatumo politikoje</a> anglų kalba.</p>
      <h3>Jeigu jums reikia pagalbos</h3>
      <p>Šis adresas skirtas tik institucijoms. Dėl savo paskyros kreipkitės <a href="/support">pagalbos puslapyje</a>. Jeigu kam nors gresia pavojus, skambinkite 112.</p>
      {#if reportUrl}<p>Apie piktnaudžiavimą praneškite <a href={reportUrl}>pranešimo formoje</a>.</p>{/if}
    </div>
    <div id="english">
      <h2>For authorities</h2>
      <p>Send requests, orders and court rulings to <a href={`mailto:${operator.legalEmail}`}>{operator.legalEmail}</a>. Write in Lithuanian or English. We accept requests at any hour.</p>
      <p>The service provider is {operator.name}, company code {operator.code}, {operator.address}.</p>
      <h3>What a request must say</h3>
      <ul>
        <li>The date and time it was written.</li>
        <li>The authority, and the officer's name, position and contact details.</li>
        <li>Its legal basis, meaning the law and the article. If it needs a court ruling, attach the ruling.</li>
        <li>What the data is needed for.</li>
        <li>The period it covers.</li>
        <li>Which data you want, and the Sesame Mail address, username or account code it's about.</li>
      </ul>
      <p>If a request doesn't name its legal basis or leaves out something else, we won't give any data and we'll tell you what is missing. Before we give data, we confirm the sender through the authority's published phone number.</p>
      <h3>What we can't give</h3>
      <p>We can't read what's in a vault, and we can't decrypt mail that we store encrypted. The <a href="/privacy">privacy policy</a> lists what we store and for how long.</p>
      <h3>If you need help</h3>
      <p>This address is only for authorities. For help with your account, go to the <a href="/support">support page</a>. If someone is in danger, call 112.</p>
      {#if reportUrl}<p>To report abuse, use the <a href={reportUrl}>report form</a>.</p>{/if}
    </div>
  </article>
</section>
