const repository = 'usesesame/sesame-desktop'
const workflows = {
  windows: '.github/workflows/release-early-access.yml',
  linux: '.github/workflows/release-linux-early-access.yml',
} as const

export type VerifiedPlatform = keyof typeof workflows

export const releaseIssuer = 'https://token.actions.githubusercontent.com'
export const verifierScriptPath = '/verify/verify-sesame-release.ps1'
export const verifierScriptSha256 = '756c735237827a2758c7084a2a52518b2c9eef61ca3988b47dde45c6cd014953'

export function releaseSigner(platform: VerifiedPlatform, version: string): string {
  return `https://github.com/${repository}/${workflows[platform]}@refs/tags/v${version}`
}
