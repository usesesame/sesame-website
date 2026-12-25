import { setTimeout as sleep } from 'node:timers/promises'

const longestWait = 61 * 60_000

export async function latestRelease(repository, { request = fetch, wait = sleep, now = Date.now } = {}) {
  const ask = () => request(`https://api.github.com/repos/${repository}/releases/latest`, {
    headers: { accept: 'application/vnd.github+json' },
    signal: AbortSignal.timeout(30_000),
  })
  let response = await ask()
  if ([403, 429].includes(response.status) && response.headers.get('x-ratelimit-remaining') === '0') {
    const resetsAt = Number(response.headers.get('x-ratelimit-reset')) * 1000
    const pause = Math.min(Math.max(resetsAt - now(), 0) + 5_000, longestWait)
    console.log(`GitHub limits this address for now. Asking again in ${Math.ceil(pause / 60_000)} minutes.`)
    await wait(pause)
    response = await ask()
  }
  if (!response.ok) throw new Error(`GitHub returned ${response.status} for the latest release.`)
  return response.json()
}
