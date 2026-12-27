import { extensionPackage, extensionVersion } from './source-links.ts'

export type SupportGuide = { key: string; title: string; summary: string; steps: string[]; note?: string; next?: string }
export type SupportGroup = { key: string; title: string; guides: SupportGuide[] }

export const supportGroups: SupportGroup[] = [
  {
    key: 'unlock',
    title: 'Unlocking your vault',
    guides: [
      {
        key: 'forgot-master-password',
        title: 'What if I forgot my master password?',
        summary: 'Your recovery kit opens the vault and lets you set a new password.',
        steps: [
          'Choose "Use recovery kit instead" on the unlock screen. If you see a PIN prompt, choose "Use master password or recovery kit".',
          'Enter your current recovery kit and choose "Unlock vault".',
          'Open Settings, then Security. Choose "Change" next to Master password.',
          'Choose "Forgot it? Use your recovery kit instead". Enter your kit again, set a new master password and save the new recovery kit.',
        ],
        note: 'If you also lost your kit, try your PIN or Windows Hello on the computer where you set it up. We cannot reset your master password for you.',
      },
      {
        key: 'lost-recovery-kit',
        title: 'How do I replace a lost recovery kit?',
        summary: 'Your new kit is ready 72 hours after you request it.',
        steps: [
          'Unlock the vault with your master password.',
          'Open Settings, then Security, and ask for a new recovery kit.',
          'Wait 72 hours. Every unlock warns you until then, so you can cancel a request you did not make.',
          'Connect to the internet when the wait ends, because Sesame checks the time with two independent servers before it issues the kit.',
        ],
        note: 'Backups made before the new kit still open with the old one, so delete them or keep them offline.',
      },
      {
        key: 'pin-or-hello',
        title: 'My PIN or Windows Hello stopped working',
        summary: 'A PIN and Windows Hello only work on the computer where you set them up. Your master password works everywhere.',
        steps: [
          'Unlock with your master password or your recovery kit.',
          'Open Settings, then Security, and set the PIN or Windows Hello up again.',
          'On Linux, install gnome-keyring or kwallet first, because PIN unlock needs a Secret Service wallet.',
        ],
        note: 'A PIN and a Windows Hello setup stay on the device that created them, so a new computer needs its own.',
      },
    ],
  },
  {
    key: 'install',
    title: 'Installing and updating',
    guides: [
      {
        key: 'smartscreen',
        title: 'Why does Windows warn me about the installer?',
        summary: 'The installer is not Authenticode signed yet, so check its checksum before you run it.',
        steps: [
          'Open PowerShell in your downloads folder and run Get-FileHash with the name of the installer.',
          'Compare the result with the SHA-256 for that file on the releases page. Letter case does not matter.',
          'If they match, choose More info in the warning and then Run anyway.',
          'If they differ, delete the file and download it again from the releases page.',
        ],
      },
      {
        key: 'linux-checksum',
        title: 'Check a Linux download',
        summary: 'Every package on the releases page lists its SHA-256.',
        steps: [
          'Run sha256sum with the name of the package you downloaded.',
          'Compare the result with the SHA-256 for that file on the releases page.',
          'For the AppImage, mark the file executable and run it. It needs GLib 2.80 or newer.',
        ],
      },
      {
        key: 'update',
        title: 'Update Sesame',
        summary: 'On Windows, update in the app. On Linux, download the latest package.',
        steps: [
          'On Windows, open Settings and choose About Sesame. Choose Install and restart when an update is ready, or Check now to look for one.',
          'On Linux, download the new package from the releases page and install it over the old one.',
          'After you replace an AppImage, start it once so it refreshes the browser helper.',
        ],
      },
    ],
  },
  {
    key: 'browser',
    title: 'Browser extension',
    guides: [
      {
        key: 'install-extension',
        next: 'pair-browser',
        title: 'Install the extension in Chrome or Edge',
        summary: `Use the Chrome Web Store if it lists ${extensionVersion}. Otherwise, use the Chromium ZIP.`,
        steps: [
          'On Linux, use a browser from your system packages or its vendor. Snap and Flatpak browsers cannot reach Sesame.',
          `For a manual install, download ${extensionPackage} from the GitHub release and unzip it into a folder you can keep.`,
          'Open the extensions page in your browser, turn on Developer mode and choose Load unpacked. Select the folder you unzipped.',
        ],
        note: 'The store updates automatically. For a ZIP update, close the browser, replace the files in the same folder and reopen the same profile. On the extensions page, choose Reload next to Sesame.',
      },
      {
        key: 'pair-browser',
        next: 'login-button',
        title: 'Pair a browser profile with Sesame',
        summary: 'Each Chrome or Edge profile needs its own pairing.',
        steps: [
          'Unlock Sesame on this computer. Open Settings, choose Browser and select Pair browser.',
          'Within two minutes, open the extension options and choose Pair with desktop.',
          'Compare all three groups of characters in both windows. Cancel if any group differs.',
          'If they match, approve in Sesame and choose Codes match in the extension.',
          'On a sign-in page for a saved login, open the extension and choose Fill login. Check the site in Sesame before you approve.',
        ],
        note: 'To revoke access for every profile, choose Disconnect all in Browser settings. After changing your vault key, disconnect all profiles and pair them again.',
      },
      {
        key: 'login-button',
        title: 'Show Fill with Sesame beside login fields',
        summary: 'The button is optional. You can fill from the toolbar without website access.',
        steps: [
          'Open the extension options and turn on Show Sesame on websites.',
          'Allow access to all HTTPS sites when the browser asks.',
          'Click the username or password field. If the site is paused, open Sesame in the toolbar and choose Resume.',
        ],
      },
      {
        key: 'extension-cannot-reach',
        title: 'The extension cannot reach Sesame',
        summary: 'The extension talks to the installed desktop app on the same computer.',
        steps: [
          'Start the installed Sesame app and unlock it.',
          'In Sesame, open Settings, then Browser, and read what Browser autofill setup says. Choose Recheck desktop setup if it reports an incomplete installation.',
          'Close any second copy of Sesame, because only one can serve the extension, and then restart the one you use.',
          'On Linux, use the deb or rpm build of Sesame and a browser from your system packages or its vendor. A Snap or Flatpak browser cannot reach desktop apps.',
        ],
      },
      {
        key: 'nothing-fills',
        title: 'Nothing fills when I choose Fill',
        summary: 'Every fill waits for your approval in the Sesame window.',
        steps: [
          'If the app is closed, choose Open Sesame and fill login. If it is locked, choose Unlock and fill login.',
          'Unlock within a minute. You can let the popup close. In Sesame, check the site and approve only if it matches the page you meant to fill.',
          'Wait a moment before you click, because an approval ignores clicks for the first 750 milliseconds.',
          'Check the Browser filling rule of the login. A login set to This address only does not fill on another address of the same site.',
        ],
        note: 'On Windows and Linux, press Alt+Shift+L to fill. Leaving the page cancels the request. Use Back to return to the login page, then fill again.',
      },
    ],
  },
  {
    key: 'moving',
    title: 'Imports, backups and Sync',
    guides: [
      {
        key: 'new-computer',
        title: 'Move Sesame to a new computer',
        summary: 'An encrypted backup contains your whole vault.',
        steps: [
          'On the old computer, open Backups and choose Export backup. Save the file to a drive you can carry.',
          'Install Sesame on the new computer.',
          'On the welcome screen, choose Restore from a backup and pick the file.',
          'Have your recovery kit at hand, because you need it when a vault moves to a different computer.',
        ],
      },
      {
        key: 'import-missing',
        title: 'Why is my import missing items?',
        summary: 'Sesame shows what it will add before it saves anything.',
        steps: [
          'Read the list in Check this import. It counts what is added and what Sesame cannot import yet.',
          'Keep anything that was not added in your old manager until you have saved it somewhere else.',
          'For Bitwarden, export JSON instead of CSV, because the JSON export also carries notes, cards, identities, and SSH keys.',
          'Delete the export file when you are done, because exports are usually readable plaintext.',
        ],
      },
      {
        key: 'backup-drill',
        title: 'How can I check that a backup works?',
        summary: 'A recovery drill opens a backup without changing your vault.',
        steps: [
          'Open Backups and choose Test a backup.',
          'Pick the backup file. Sesame opens it and leaves your vault as it is.',
          'Keep two copies of the backup in separate places.',
        ],
      },
    ],
  },
  {
    key: 'linux',
    title: 'Linux',
    guides: [
      {
        key: 'linux-lock',
        title: 'Why does Sesame lock while I use another app?',
        summary: 'Many Linux desktops do not say that you are still there.',
        steps: [
          'On GNOME, using any app keeps your vault open.',
          'On other desktops Sesame only sees what you do in its own window, so it locks once you leave that alone for the time you chose.',
          'If that is too soon, choose a longer time for Lock automatically in Settings.',
        ],
      },
      {
        key: 'wayland-shortcut',
        title: 'The quick access shortcut does nothing',
        summary: 'Wayland has no global shortcut.',
        steps: [
          'Open quick access from the tray icon.',
          'Or start Sesame with GDK_BACKEND=x11 to get the shortcut back. The AppImage always starts that way.',
        ],
      },
    ],
  },
]

type Reference = { text?: string; href: string; label: string; keywords?: string }

export function searchSupport(query: string, references: Record<string, Reference[]>) {
  const searching = query.trim().length > 0
  const alternatives = query.toLowerCase().split(/\s+or\s+/).map(phrase => {
    const words = phrase.split(/[^a-z0-9]+/).filter(Boolean)
    const terms = words.filter(word => !['a', 'an', 'been', 'can', 'do', 'does', 'had', 'has', 'i', 'is', 'my', 'now', 'on', 'sesame', 'the', 'there', 'what', 'where', 'which', 'yet'].includes(word))
    return terms.length ? terms : words
  })
  function matches(...parts: (string | undefined)[]) {
    const text = parts.join(' ').toLowerCase()
    return alternatives.some(terms => terms.every(word => text.includes(word)))
  }
  return supportGroups.map(group => ({
    ...group,
    references: searching
      ? (references[group.key] ?? []).filter(item => matches(item.text, item.label, item.keywords))
      : (references[group.key] ?? []).map(({ href, label }): Reference => ({ href, label })),
    guides: group.guides.filter(guide => matches(guide.title, guide.summary, ...guide.steps, guide.note)),
  })).filter(group => group.guides.length || group.references.length)
}
