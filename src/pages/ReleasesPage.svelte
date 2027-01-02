<script lang="ts">
  import { onMount, tick } from 'svelte'
  import Changelog from '../Changelog.svelte'
  import type { ProductRelease } from '../lib/product'
  import PlatformIcon from '../PlatformIcon.svelte'
  import { chromeExtensionNeeds, extensionState } from '../lib/extension.svelte'
  import { isDownloadable } from '../lib/product-parse'
  import { loadLatestRelease, productState } from '../lib/product-state.svelte'
  import { summarizeRelease } from '../lib/release-summary'
  import { cosignVersion, cosignWindowsUrl, releaseIssuer, releaseSigner, verifierScriptPath, verifierScriptSha256 } from '../lib/release-verifier'
  import { siteOrigin } from '../lib/runtime-config'
  import { extensionVersion, pairedExtensionUrl, releaseFeedPath, selfHostingUrl, releasesUrl } from '../lib/source-links'

  type FileRow = { key: string; label: string; detail: string; name: string; url: string; sha256: string }
  type Group = { platform: 'windows' | 'linux'; title: string; version: string; files: FileRow[] }

  const extension = $derived(extensionState())
  const windows = $derived(productState.release)
  const linux = $derived(productState.linuxRelease)
  const anyAvailable = $derived([windows, linux].some((release) => isDownloadable(release)))
  const latest = $derived(summarizeRelease({ release: windows, live: productState.releaseLive.windows }, 'Windows') ?? summarizeRelease({ release: linux, live: productState.releaseLive.linux }, 'Linux'))
  const releaseNotesUrl = $derived(latest?.releaseNotesUrl)
  const newer = $derived(productState.releaseNewer.windows ?? productState.releaseNewer.linux)
  let dialog: HTMLDialogElement | undefined = $state()
  let trigger: HTMLElement | null = null
  let cancelButton: HTMLButtonElement | undefined = $state()
  let pending = $state<{ platform: Group['platform']; file: FileRow } | null>(null)
  let toCheck = $state('')

  async function askBeforeDownload(event: MouseEvent, platform: Group['platform'], file: FileRow) {
    event.preventDefault()
    trigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : null
    pending = { platform, file }
    if (!dialog?.open) dialog?.showModal()
    await tick()
    cancelButton?.focus()
  }

  function closeDialog() {
    dialog?.close()
  }

  function startDownload() {
    if (pending?.file.sha256) toCheck = pending.file.key
    closeDialog()
  }

  function closeFromBackdrop(event: MouseEvent) {
    if (event.target === dialog) closeDialog()
  }

  function restoreTrigger() {
    trigger?.focus()
  }

  const linuxPackageOrder = ['deb', 'rpm', 'appimage'] as const

  function fileName(url: string): string {
    return decodeURIComponent(url.split('/').pop() ?? url)
  }

  function linuxPackageDetail(format: string): string {
    switch (format) {
      case 'deb':
        return 'Debian and Ubuntu, x86_64'
      case 'rpm':
        return 'Fedora and RPM-based Linux, x86_64'
      case 'appimage':
        return 'Needs glibc 2.39 or newer. Mark it executable and run it.'
      default:
        return format.toUpperCase()
    }
  }

  function orderLinuxArtifacts(artifacts: NonNullable<ProductRelease['artifacts']>): NonNullable<ProductRelease['artifacts']> {
    return [...artifacts].sort((first, second) => linuxPackageOrder.indexOf(first.format as 'deb') - linuxPackageOrder.indexOf(second.format as 'deb'))
  }

  const groups = $derived.by((): Group[] => {
    const result: Group[] = []
    if (windows && isDownloadable(windows) && windows.url) {
      result.push({
        platform: 'windows',
        title: 'Windows',
        version: windows.version ?? '',
        files: [{ key: 'windows', label: 'Installer', detail: 'Windows 10 and 11, 64-bit', name: fileName(windows.url), url: windows.url, sha256: windows.sha256 ?? '' }],
      })
    }
    if (linux && isDownloadable(linux) && linux.artifacts?.length) {
      result.push({
        platform: 'linux',
        title: 'Linux',
        version: linux.version ?? '',
        files: orderLinuxArtifacts(linux.artifacts).map((artifact) => ({
          key: artifact.name,
          label: artifact.format === 'appimage' ? 'AppImage' : artifact.format.toUpperCase(),
          detail: linuxPackageDetail(artifact.format),
          name: artifact.name,
          url: artifact.url,
          sha256: artifact.sha256,
        })),
      })
    }
    else if (linux && isDownloadable(linux) && linux.url) {
      result.push({
        platform: 'linux',
        title: 'Linux',
        version: linux.version ?? '',
        files: [{ key: 'linux', label: 'Package', detail: 'Linux, x86_64', name: fileName(linux.url), url: linux.url, sha256: linux.sha256 ?? '' }],
      })
    }
    return result
  })

  function hashGroups(hash: string): string[] {
    return hash.match(/.{1,8}/g) ?? []
  }

  const windowsVersion = $derived(windows && isDownloadable(windows) && windows.version ? windows.version : '<version>')
  const windowsInstaller = $derived(windows && isDownloadable(windows) && windows.url ? fileName(windows.url) : 'Sesame_<version>_x64-setup.exe')
  const linuxVersion = $derived(linux && isDownloadable(linux) && linux.version ? linux.version : '<version>')
  const linuxPackage = $derived(linux && isDownloadable(linux) && linux.artifacts?.length ? orderLinuxArtifacts(linux.artifacts)[0].name : linux && isDownloadable(linux) && linux.url ? fileName(linux.url) : 'Sesame_<version>_amd64.deb')
  const verifierUrl = `${siteOrigin}${verifierScriptPath}`

  onMount(() => {
    void loadLatestRelease()
  })
</script>

<section class="page-hero compact-page-hero release-hero">
  {#if anyAvailable && latest}
    <h1>Sesame <span class="mono">{latest.version}</span></h1>
    <p class="intro">Latest release, published on {latest.publishedOn}. {#if releaseNotesUrl}<a href={releaseNotesUrl} rel="noreferrer">Read the release notes</a> or <a href={releaseFeedPath}>follow the Atom feed</a>.{:else}<a href={releaseFeedPath}>Follow the Atom feed</a>.{/if}</p>
    {#if newer}<p class="release-newer">Sesame <span class="mono">{newer}</span> is out on GitHub. This page updates on the next site deploy. <a href={`${releasesUrl}/tag/v${newer}`} rel="noreferrer">See {newer} on GitHub</a>.</p>{/if}
  {:else}
    <h1>Releases</h1>
    <p class="intro">No desktop release is available to download yet. <a href={releaseFeedPath}>Follow the Atom feed</a>.</p>
    {#if newer}<p class="release-newer">Sesame <span class="mono">{newer}</span> is out on GitHub. This page updates on the next site deploy. <a href={`${releasesUrl}/tag/v${newer}`} rel="noreferrer">See {newer} on GitHub</a>.</p>{/if}
  {/if}
  <a class="text-link" href="#changelog">See the desktop changelog</a>
</section>

<section class="section release-section">
  {#if anyAvailable && latest}
    <aside class="upgrade-guide" aria-labelledby="before-update">
      <h2 id="before-update">Before you update</h2>
      <p>Back up your vault first.</p>
      <p>If you have 0.8.1 or older, most of your settings start fresh, so check your lock and clipboard times after you update. To keep them all, install 0.8.2 and open it once first.</p>
      <p>If your quick access shortcut stops working, choose a new one in Settings. It needs Ctrl, Alt or the Windows key with a letter, a digit or F1 to F12. Type function keys out, like Ctrl+Alt+F9. On Linux, your desktop decides which keys an app gets.</p>
      <p>If you use Sync, update Sesame on all your devices. If one has left Sync, the others may ask you to take a new vault key. You need your master password, and each device gives you a new recovery kit to save.</p>
      <p>If you run your own server, <a href={selfHostingUrl} rel="noreferrer">update it to 0.7.5 or later</a> first. Older servers cannot answer the new identity check.</p>
      <p>{chromeExtensionNeeds} <a href="/support#pair-browser">Pair each browser profile once</a> to fill and save passwords. For passkeys, turn on Show Sesame on websites and then Use Sesame for passkeys in the extension settings.</p>
    </aside>
    <div class="release-downloads">
      <h2>Downloads</h2>

      {#each groups as group (group.platform)}
        <div class="release-group" id={group.platform}>
          <div class="release-group-head">
            <PlatformIcon name={group.platform} size={34} />
            <h3>{group.title}{#if group.version && group.version !== latest?.version} <span class="mono">{group.version}</span>{/if}</h3>
          </div>
          <ul class="release-files">
            {#each group.files as file (file.key)}
              <li>
                <div class="release-file-main">
                  <strong>{file.label}</strong>
                  <span>{file.detail}</span>
                </div>
                <div class="release-file-hash">
                  <span>{file.name}</span>
                  <code class:to-check={toCheck === file.key}>{#each hashGroups(file.sha256) as part, index (index)}{#if index > 0}<wbr />{/if}<span>{part}</span>{/each}</code>
                </div>
                <a class="button button-sm button-soft" href={file.url} onclick={(event) => askBeforeDownload(event, group.platform, file)}>Download</a>
              </li>
            {/each}
          </ul>
        </div>
      {/each}

      <div class="release-group" id="browser">
        <div class="release-group-head">
          <PlatformIcon name="extension" size={34} />
          <h3>Extension</h3>
        </div>
        <ul class="release-files">
          <li>
            <div class="release-file-main">
              <strong>Chrome and Edge</strong>
              <span>{extensionVersion} prerelease</span>
            </div>
            <div class="release-file-hash">
              <p>
                {#if extension.status === 'published'}The <a href={extension.listingUrl} rel="noreferrer">Chrome Web Store</a> version updates itself, but it may still be older than {extensionVersion}. {/if}
                The ZIP is {extensionVersion}, and you update it yourself. <a href="/support#install-extension">Installation guide</a>
              </p>
            </div>
            <a class="button button-sm button-soft" href={pairedExtensionUrl} rel="noreferrer">Get {extensionVersion}</a>
          </li>
        </ul>
      </div>
    </div>
  {/if}

  <div class="release-verify" id="check-a-download">
    <h2>Check a download</h2>
    <p class="release-note">Use the steps and signer on this page, not the ones on the GitHub release. Anyone who could change a release could change its instructions too, and this site is published separately.</p>

    <div class="release-group">
      <div class="release-group-head">
        <PlatformIcon name="windows" size={34} />
        <h3>Windows</h3>
      </div>
      <ol class="release-steps">
        <li>
          <p>Download every file of the release into an empty folder.</p>
          <pre><code>gh release download v{windowsVersion} --repo usesesame/sesame-desktop</code></pre>
        </li>
        <li>
          <p>Download Cosign {cosignVersion} into its own empty folder and add only that folder to the path for this window. The script refuses any other Cosign.</p>
          <pre><code>$tools = New-Item -ItemType Directory -Path "$env:TEMP\sesame-cosign-$(Get-Random)"
curl.exe -L -o "$tools\cosign.exe" {cosignWindowsUrl}
$env:Path = "$tools;$env:Path"</code></pre>
        </li>
        <li>
          <p>Download the <a href={verifierScriptPath}>verification script</a> from this site into the release folder and check its SHA-256.</p>
          <pre><code>Invoke-WebRequest {verifierUrl} -OutFile verify-sesame-release.ps1
(Get-FileHash .\verify-sesame-release.ps1).Hash.ToLower()</code></pre>
          <p>It must print <code class="release-inline-hash">{verifierScriptSha256}</code>.</p>
        </li>
        <li>
          <p>Run it in that folder. A pass ends with "Sigstore release workflow verified for Sesame {windowsVersion}."</p>
          <pre><code>Unblock-File .\verify-sesame-release.ps1
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned -Force
.\verify-sesame-release.ps1 -Installer .\{windowsInstaller} -EvidenceDirectory .</code></pre>
          <p>The policy change lasts only for this window.</p>
        </li>
      </ol>
    </div>

    <div class="release-group">
      <div class="release-group-head">
        <PlatformIcon name="linux" size={34} />
        <h3>Linux</h3>
      </div>
      <ol class="release-steps">
        <li>
          <p>Download the package and its <span class="mono">.sigstore.json</span> file from the release, then check them with Cosign. Use the same command with the name of the RPM or the AppImage to check those.</p>
          <pre><code>cosign verify-blob {linuxPackage} \
  --bundle {linuxPackage}.sigstore.json \
  --certificate-identity {releaseSigner('linux', linuxVersion)} \
  --certificate-oidc-issuer {releaseIssuer}</code></pre>
          <p>A pass prints "Verified OK".</p>
        </li>
      </ol>
    </div>

    <dl class="release-signers">
      <div><dt>Windows signer</dt><dd><code>{releaseSigner('windows', windowsVersion)}</code></dd></div>
      <div><dt>Linux signer</dt><dd><code>{releaseSigner('linux', linuxVersion)}</code></dd></div>
      <div><dt>Issuer</dt><dd><code>{releaseIssuer}</code></dd></div>
    </dl>
    <p class="release-note">For another version, change the version after <span class="mono">refs/tags/v</span>. The script works out the Windows signer the same way from the version it checks.</p>
  </div>

  <div class="release-history" id="changelog">
    <Changelog />
  </div>
</section>

<dialog class="download-dialog" bind:this={dialog} aria-labelledby="download-dialog-title" onclick={closeFromBackdrop} onclose={restoreTrigger}>
  {#if pending}
    <div class="download-dialog-panel">
      <h2 id="download-dialog-title">Back up your vault first</h2>
      <p>An older build may refuse a vault this release has resealed, so keep a backup before you install. {pending.platform === 'windows' ? 'The beta installer is not Authenticode signed, so Windows shows an unknown-publisher warning. ' : ''}Check the SHA-256 after you download.</p>
      <div class="download-dialog-actions">
        <button class="button button-soft" type="button" bind:this={cancelButton} onclick={closeDialog}>Cancel</button>
        <a class="button" href={pending.file.url} onclick={startDownload}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path class="falling" d="M12 2.5v10M8 8.5l4 4 4-4" />
            <path d="M4.5 16v2.5A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5V16" />
          </svg>
          Download
        </a>
      </div>
    </div>
  {/if}
</dialog>

<style>
  .release-file-hash code > span { position: relative; z-index: 0; }
  .release-file-hash code > span::before { position: absolute; z-index: -1; inset: 0 -.12ch; border-radius: 2px; background: color-mix(in srgb, var(--gold) 26%, transparent); content: ''; opacity: 0; }
  .release-file-hash .to-check > span::before { opacity: 1; }
  @media (prefers-reduced-motion: no-preference) {
    @keyframes read-group { from { clip-path: inset(0 100% 0 0); } }
    .falling { transition: transform var(--t-mid) var(--glide); }
    .button:is(:hover, :focus-visible) .falling { transform: translateY(4px); }
    .button:active .falling { transform: translateY(5.5px); transition-duration: var(--t-press); }
    .release-file-hash code > span::before { clip-path: inset(0); transition: opacity var(--t-fast) ease; }
    .release-file-hash .to-check > span::before { animation: read-group .08s .28s linear backwards; transition: none; }
    .to-check > span:nth-of-type(2)::before { animation-delay: .36s; }
    .to-check > span:nth-of-type(3)::before { animation-delay: .44s; }
    .to-check > span:nth-of-type(4)::before { animation-delay: .52s; }
    .to-check > span:nth-of-type(5)::before { animation-delay: .64s; }
    .to-check > span:nth-of-type(6)::before { animation-delay: .72s; }
    .to-check > span:nth-of-type(7)::before { animation-delay: .8s; }
    .to-check > span:nth-of-type(8)::before { animation-delay: .88s; }
  }
</style>
