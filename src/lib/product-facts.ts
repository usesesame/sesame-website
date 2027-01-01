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

export type HostedSync = 'unavailable' | 'closed' | 'invite' | 'public'

const hostedSyncSentences: Record<HostedSync, string> = {
  unavailable: 'Hosted Sync is not available yet, but Sync itself is in the latest desktop release.',
  closed: 'Hosted Sync is free for existing accounts. New sign-ups are closed.',
  invite: 'Hosted Sync is free and open by invitation while we test it.',
  public: 'Hosted Sync is free with a Sesame account.',
}

export type ProductFacts = {
  publicDownload: boolean
  syncAvailable: boolean
  hostedSync: HostedSync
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
  const hostedSync = syncAvailable ? status.registrationMode ?? 'invite' : 'unavailable'
  const syncAvailabilitySentence = hostedSyncSentences[hostedSync]

  if (status?.publicDownload) {
    return {
      publicDownload: true,
      syncAvailable,
      hostedSync,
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
    hostedSync,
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

export const pricingFaqEntries: PricingFaqEntry[] = [
  {
    question: 'What is free?',
    answer:
      'The whole app is free, including vault access, imports, 2FA, security checks, Windows Hello and PIN unlock, backup, restore, export, and recovery. It is open source under the AGPL.',
  },
  {
    question: 'Is Sync free too?',
    answer:
      'Yes. Hosted Sync on our servers is free, and this page shows if it is open. The Sync server is open source under the AGPL, so you can also host it yourself.',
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
