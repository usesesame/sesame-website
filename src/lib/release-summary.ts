import type { ProductRelease } from './product'
import { isDownloadable } from './product-parse.ts'

export type ReleaseChannel = { release: ProductRelease | null; live: boolean; newer?: string }

export type ReleaseSummary = {
  platform: string
  version: string
  publishedOn: string
  releaseNotesUrl?: string
  live: boolean
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

const releaseNumber = /^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/

export function compareReleaseVersions(first: string, second: string): number | null {
  const left = releaseNumber.exec(first)
  const right = releaseNumber.exec(second)
  if (!left || !right) return null
  for (let index = 1; index <= 3; index += 1) {
    const difference = Number(left[index]) - Number(right[index])
    if (difference !== 0) return Math.sign(difference)
  }
  return 0
}

function fileList(release: ProductRelease): string {
  const artifacts = (release.artifacts ?? []).map((artifact) => `${artifact.name} ${artifact.url} ${artifact.sha256}`).sort()
  return JSON.stringify([release.url, release.sha256, artifacts])
}

export async function refreshChannel(current: ReleaseChannel, load: () => Promise<ProductRelease | null>): Promise<ReleaseChannel> {
  let answer: ProductRelease | null
  try {
    answer = await load()
  } catch {
    return current
  }
  if (!answer || !isDownloadable(answer) || !answer.version) return current
  const saved = current.release && isDownloadable(current.release) ? current.release : null
  if (!saved?.version) return releaseNumber.test(answer.version) ? { ...current, newer: answer.version } : current
  const order = compareReleaseVersions(answer.version, saved.version)
  if (order === 0 && fileList(answer) === fileList(saved)) return { ...current, live: true }
  if (order === 1) return { ...current, newer: answer.version }
  return current
}

export function summarizeRelease(channel: ReleaseChannel, platform: string): ReleaseSummary | null {
  const { release } = channel
  if (!release || !isDownloadable(release) || !release.version || !release.publishedAt) return null
  const publishedAt = new Date(release.publishedAt)
  if (Number.isNaN(publishedAt.getTime())) return null
  return {
    platform,
    version: release.version,
    publishedOn: dateFormat.format(publishedAt),
    releaseNotesUrl: release.releaseNotesUrl,
    live: channel.live,
  }
}

export function releaseSentence(summaries: ReleaseSummary[]): string {
  if (summaries.length === 0) return ''
  const groups = new Map<string, { version: string; publishedOn: string; platforms: string[] }>()
  for (const summary of summaries) {
    const key = `${summary.version}|${summary.publishedOn}`
    const group = groups.get(key) ?? { version: summary.version, publishedOn: summary.publishedOn, platforms: [] }
    group.platforms.push(summary.platform)
    groups.set(key, group)
  }
  const clauses = [...groups.values()].map((group) => `Sesame ${group.version} for ${group.platforms.join(' and ')}, released ${group.publishedOn}`)
  const joined = clauses.join('; ')
  return `${joined}.`
}

export function formatReleaseDate(isoDate: string): string {
  const date = new Date(isoDate)
  return Number.isNaN(date.getTime()) ? isoDate : dateFormat.format(date)
}

export function releasesSince<T extends { version: string }>(history: T[], version: string): T[] {
  const cutoff = history.findIndex(entry => entry.version === version)
  return cutoff < 0 ? history : history.slice(0, cutoff)
}
