import type { ProductPlan, ProductStatus } from './product'

export const IMPORT_FORMAT_COUNT = 15

export type FeatureIconName = 'vault' | 'import' | 'card' | 'shield' | 'key' | 'archive' | 'lock' | 'monitor' | 'versions' | 'server' | 'cloud'
export type PlanFeature = { icon: FeatureIconName; label: string }

export const planFeatures: ReadonlyMap<string, PlanFeature[]> = new Map([
  [
    'free',
    [
      { icon: 'vault', label: 'Encrypted local vault' },
      { icon: 'import', label: `Import from ${IMPORT_FORMAT_COUNT} formats` },
      { icon: 'card', label: 'Nine item types' },
      { icon: 'shield', label: '2FA codes and recovery details' },
      { icon: 'key', label: 'Windows Hello and PIN unlock' },
      { icon: 'archive', label: 'Backup, restore, and export' },
      { icon: 'server', label: 'Sync with your own server' },
    ],
  ],
  [
    'sync',
    [
      { icon: 'cloud', label: 'Sync server run by us' },
      { icon: 'lock', label: 'End-to-end encryption' },
      { icon: 'monitor', label: 'Device approval' },
      { icon: 'versions', label: 'Conflict review' },
    ],
  ],
])

const planDescriptions: ReadonlyMap<string, string> = new Map([
  ['free', 'Every desktop feature, free and open source under the AGPL.'],
  ['sync', 'End-to-end encrypted sync across your approved devices, hosted on our servers.'],
])

export function withSiteWording(plan: ProductPlan): ProductPlan {
  const description = planDescriptions.get(plan.id)
  const features = planFeatures.get(plan.id)
  if (!description || !features) return plan
  return { ...plan, description, includes: features.map((feature) => feature.label) }
}

export const fallbackPlans: ProductPlan[] = [
  withSiteWording({ id: 'free', name: 'Sesame', price: '0', billing: 'none', available: true, description: '', includes: [] }),
  withSiteWording({
    id: 'sync',
    name: 'Sesame Sync',
    price: '0',
    billing: 'none',
    available: true,
    description: '',
    includes: [],
  }),
]

export type ProductFacts = {
  publicDownload: boolean
  syncAvailable: boolean
  signUpOpen: boolean
  syncAvailabilitySentence: string
  betaLabel: string
  betaSentence: string
  statusHeadline: string
  platformSummary: string
  accountPurposes: string[]
  termsAcceptSuffix: string
}

export function productFacts(status: ProductStatus | null): ProductFacts {
  const platforms = status?.platforms?.length ? status.platforms : ['windows']
  const platformSummary = platforms
    .map((platform) => `${platform.charAt(0).toUpperCase()}${platform.slice(1)}`)
    .join(', ')
  const accountPurposes = status?.accountPurposes ?? []
  const syncAvailable = status?.cloudSyncAvailable === true
  const signUpOpen = status?.registrationMode === 'public'
  const openSyncSentence = signUpOpen
    ? 'Hosted Sync is free with a Sesame account.'
    : 'Hosted Sync is free and open by invitation while we test it.'
  const syncAvailabilitySentence = syncAvailable
    ? openSyncSentence
    : 'Hosted Sync is not available yet, but Sync itself is in the latest desktop release.'

  if (status?.publicDownload) {
    return {
      publicDownload: true,
      syncAvailable,
      signUpOpen,
      syncAvailabilitySentence,
      betaLabel: 'Public beta',
      betaSentence: 'Sesame is a public beta.',
      statusHeadline: 'Public beta',
      platformSummary,
      accountPurposes,
      termsAcceptSuffix: '',
    }
  }

  return {
    publicDownload: false,
    syncAvailable,
    signUpOpen,
    syncAvailabilitySentence,
    betaLabel: 'Private beta',
    betaSentence: 'Sesame is a private beta.',
    statusHeadline: 'Private beta',
    platformSummary,
    accountPurposes,
    termsAcceptSuffix: ' or use an invite-only beta build',
  }
}

export type PricingFaqEntry = {
  question: string
  answer: string
  initiallyOpen?: boolean
}

export function pricingFaqEntries({ syncAvailable, signUpOpen }: Pick<ProductFacts, 'syncAvailable' | 'signUpOpen'>): PricingFaqEntry[] {
  const hostedSync = signUpOpen ? 'Hosted Sync on our servers is free with a Sesame account.' : 'Hosted Sync on our servers is free and open by invitation.'
  return [
    {
      question: 'What is free?',
      answer:
        'The whole app is free, including vault access, imports, 2FA, security checks, Windows Hello and PIN unlock, backup, restore, export, and recovery. It is open source under the AGPL.',
    },
    {
      question: 'Is Sync free too?',
      answer: `Yes. ${syncAvailable ? hostedSync : 'Hosted Sync on our servers is not open yet.'} The Sync server is open source under the AGPL, so you can also host it yourself.`,
    },
    {
      question: 'Will hosted Sync stay free?',
      answer:
        'We cannot promise that, because running servers costs money. If it changes, we will tell you first, and you can move to your own server for free.',
    },
    {
      initiallyOpen: true,
      question: 'What happens if Sesame shuts down?',
      answer:
        'Your vault stays on your computer and keeps working offline with your master password, recovery kit, PIN, or Windows Hello.',
    },
  ]
}
