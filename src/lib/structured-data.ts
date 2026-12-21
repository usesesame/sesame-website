import { IMPORT_FORMAT_COUNT, pricingFaqEntries } from './product-facts'
import { isDownloadable, parseProductRelease, parseProductStatus } from './product-parse'
import { discordUrl, sourceOrg } from './source-links'
import { supportGroups } from './support-guides'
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
  const questions = supportGroups.flatMap(group => group.guides).filter(guide => guide.title.endsWith('?'))
  return {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbList(origin, '/support', 'Support'),
      {
        '@type': 'FAQPage',
        mainEntity: questions.map(guide => ({
          '@type': 'Question',
          name: guide.title,
          acceptedAnswer: { '@type': 'Answer', text: [guide.summary, ...guide.steps, guide.note].filter(Boolean).join(' ') },
        })),
      },
    ],
  }
}
