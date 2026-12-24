export type RouteKey =
  | 'home'
  | 'security'
  | 'pricing'
  | 'roadmap'
  | 'releases'
  | 'support'
  | 'privacy'
  | 'terms'
  | 'cookies'
  | 'authorities'
  | 'not-found'

export type Route = {
  path: string
  key: RouteKey
  title: string
  description: string
  index: boolean
}

export const routes: Route[] = [
  {
    path: '/',
    key: 'home',
    title: 'Sesame: Open Source Password Manager for Windows and Linux',
    description: 'An open source password vault for Windows and Linux. Import passwords, 2FA codes, and recovery details. Sesame never receives your vault, and the app is free to download.',
    index: true,
  },
  {
    path: '/security',
    key: 'security',
    title: 'Security Model | Sesame Password Manager',
    description: 'How Sesame encrypts and protects your vault, the threats it cannot stop, and what still needs an independent audit.',
    index: true,
  },
  {
    path: '/pricing',
    key: 'pricing',
    title: 'Pricing | Sesame Password Manager',
    description: 'The app is free. Sesame Sync is planned at €1 a month or €10 a year, or run it yourself.',
    index: true,
  },
  {
    path: '/roadmap',
    key: 'roadmap',
    title: 'Roadmap | Sesame Password Manager',
    description: 'What works today and what is in progress for Sesame: desktop vaults, self-hosted and hosted Sync, Android beta, Sesame Mail, passkeys, and SSH agent.',
    index: true,
  },
  {
    path: '/releases',
    key: 'releases',
    title: 'Download and Releases | Sesame Password Manager',
    description: 'Official Sesame release downloads for Windows and Linux, SHA-256 checksums, and how to verify a download.',
    index: true,
  },
  {
    path: '/support',
    key: 'support',
    title: 'Support and Guides | Sesame Password Manager',
    description: 'Step-by-step guides, Discord community, and support for Sesame without sending passwords, vault files, 2FA secrets, or recovery codes.',
    index: true,
  },
  {
    path: '/privacy',
    key: 'privacy',
    title: 'Privacy Policy | Sesame',
    description: 'How the Sesame website, account service, Mail, browser extension, and Android app handle your data, and how long we keep it.',
    index: true,
  },
  {
    path: '/terms',
    key: 'terms',
    title: 'Terms of Use | Sesame',
    description: 'Terms for the Sesame website and hosted account service. The software itself is licensed under the AGPL.',
    index: true,
  },
  {
    path: '/cookies',
    key: 'cookies',
    title: 'Cookie Policy | Sesame',
    description: 'The first-party session and preference storage used by the Sesame website.',
    index: true,
  },
  {
    path: '/authorities',
    key: 'authorities',
    title: 'Information for Authorities | Sesame',
    description: 'Where the police, courts and other authorities send requests about Sesame, and what a request must say, in Lithuanian and English.',
    index: true,
  },
]

export const notFoundRoute: Route = {
  path: '/404',
  key: 'not-found',
  title: 'Page not found | Sesame',
  description: 'The requested Sesame page could not be found.',
  index: false,
}

export function routeForPath(path: string): Route {
  return routes.find((route) => route.path === path) ?? notFoundRoute
}
