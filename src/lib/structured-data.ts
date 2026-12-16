import { IMPORT_FORMAT_COUNT, pricingFaqEntries, productFacts } from './product-facts'
import { isDownloadable, parseProductRelease, parseProductStatus } from './product-parse'
import { discordUrl, sourceOrg } from './source-links'
import rawRelease from './latest-release.json'
import rawStatus from './product-status.json'

const release = parseProductRelease(rawRelease)
const releasedVersion = isDownloadable(release) ? release?.version : undefined
const status = parseProductStatus(rawStatus)

export function ldJson(value: unknown): string {
  return JSON.stringify(value).replaceAll('<', '\\u003c')
}

export function homeGraph(origin: string, email: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${origin}/#organization`,
        name: 'Sesame',
        url: `${origin}/`,
        email,
        sameAs: [sourceOrg, discordUrl],
      },
      {
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        name: 'Sesame',
        url: `${origin}/`,
        inLanguage: 'en-GB',
        publisher: { '@id': `${origin}/#organization` },
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${origin}/#desktop-app`,
        name: 'Sesame',
        applicationCategory: 'SecurityApplication',
        applicationSubCategory: 'Password Manager',
        operatingSystem: 'Windows 10, Windows 11, Linux',
        url: `${origin}/`,
        screenshot: `${origin}/screenshots/vault-window.png`,
        ...(releasedVersion ? { softwareVersion: releasedVersion } : {}),
        downloadUrl: 'https://github.com/usesesame/sesame-desktop/releases/latest',
        releaseNotes: 'https://github.com/usesesame/sesame-desktop/releases',
        description:
          'An open source password, 2FA, and recovery vault for Windows and Linux. The vault is encrypted on your device and never sent to a server.',
        featureList: [
          'Encrypted local vault',
          `${IMPORT_FORMAT_COUNT} import formats`,
          'Nine record types',
          'TOTP two-factor codes',
          'Windows Hello and PIN unlock',
          'Linux packages: deb, rpm, and AppImage',
          'Recovery details',
          'Backup, restore, and export',
        ],
        publisher: { '@id': `${origin}/#organization` },
        license: 'https://www.gnu.org/licenses/agpl-3.0.html',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', availability: 'https://schema.org/InStock' },
      },
    ],
  }
}

export function breadcrumbList(origin: string, path: string, label: string) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Sesame', item: `${origin}/` },
      { '@type': 'ListItem', position: 2, name: label, item: `${origin}${path}` },
    ],
  }
}

export function pageGraph(origin: string, path: string, label: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [breadcrumbList(origin, path, label)],
  }
}

export function pricingFaqPage(origin: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbList(origin, '/pricing', 'Pricing'),
      {
        '@type': 'FAQPage',
        mainEntity: pricingFaqEntries(status?.cloudSyncAvailable === true).map((entry) => ({
          '@type': 'Question',
          name: entry.question,
          acceptedAnswer: { '@type': 'Answer', text: entry.answer },
        })),
      },
    ],
  }
}

export function supportFaqPage(origin: string) {
  const facts = productFacts(status)
  const entries = [
    { question: 'Can I download Sesame now?', answer: facts.supportDownloadAnswer },
    {
      question: 'Does Sesame run on my computer?',
      answer: 'Sesame runs on 64-bit Windows 10 and 11, and on Linux through deb, rpm, and AppImage packages. The releases page lists every official installer with its checksum.',
    },
    {
      question: 'What can I import?',
      answer: `Sesame imports ${IMPORT_FORMAT_COUNT} formats from Bitwarden, 1Password, the major browsers, and other password managers.`,
    },
    {
      question: 'Does Sync work yet?',
      answer: facts.syncAvailable
        ? 'Yes. Sesame Sync is available for accounts that have it enabled.'
        : 'Yes, on your own server. Sync is built into the desktop app and stays off until you enable it. Hosted Sync is not open yet.',
    },
    { question: 'Where is my vault stored?', answer: 'Your vault is a file on your computer.' },
    { question: 'Has Sesame been independently reviewed?', answer: 'Not yet. See the security page for our threat model and known limits.' },
  ]
  return {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbList(origin, '/support', 'Support'),
      {
        '@type': 'FAQPage',
        mainEntity: entries.map((entry) => ({
          '@type': 'Question',
          name: entry.question,
          acceptedAnswer: { '@type': 'Answer', text: entry.answer },
        })),
      },
    ],
  }
}
