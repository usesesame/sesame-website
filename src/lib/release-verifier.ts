const repository = 'usesesame/sesame-desktop'
const workflows = {
  windows: '.github/workflows/release-early-access.yml',
  linux: '.github/workflows/release-linux-early-access.yml',
} as const

export type VerifiedPlatform = keyof typeof workflows

export const releaseIssuer = 'https://token.actions.githubusercontent.com'
export const verifierScriptPath = '/verify/verify-sesame-release.ps1'
export const verifierScriptSha256 = '6d1bcc2d8586da1fd89534c82aa75bac4ee4aa001ea35452178cb7efa9caa2cb'
export const cosignVersion = 'v3.1.6'
export const cosignWindowsSha256 = '0a5abb35f16b18266d6f3991cb69f8933c4449c1eafb475ae57bde554b273ddf'
export const cosignWindowsUrl = `https://github.com/sigstore/cosign/releases/download/${cosignVersion}/cosign-windows-amd64.exe`

export function releaseSigner(platform: VerifiedPlatform, version: string): string {
  return `https://github.com/${repository}/${workflows[platform]}@refs/tags/v${version}`
}
