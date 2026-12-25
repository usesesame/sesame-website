import assert from 'node:assert/strict'
import { test } from 'node:test'

import { latestRelease } from './latest-release.mjs'

const reply = (status, headers = {}, body = {}) => new Response(JSON.stringify(body), { status, headers })
const limited = (reset) => reply(403, { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': String(reset) })

function setup(replies, now = 1_000_000) {
  const waits = []
  let asked = 0
  return {
    waits,
    asked: () => asked,
    options: { request: async () => replies[asked++], wait: async (pause) => waits.push(pause), now: () => now },
  }
}

test('a limited address waits for the reset and asks once more', async () => {
  const run = setup([limited(1_600), reply(200, {}, { tag_name: 'v1.2.3' })])
  assert.equal((await latestRelease('example/app', run.options)).tag_name, 'v1.2.3')
  assert.deepEqual(run.waits, [605_000])
  assert.equal(run.asked(), 2)
})

test('the wait never outlasts the job', async () => {
  const run = setup([limited(999_999_999), reply(200)])
  await latestRelease('example/app', run.options)
  assert.deepEqual(run.waits, [61 * 60_000])
})

test('a second refusal, a plain refusal and a missing release all fail', async () => {
  await assert.rejects(latestRelease('example/app', setup([limited(1_600), limited(1_600)]).options), /returned 403/)
  for (const status of [403, 404, 500]) {
    const run = setup([reply(status)])
    await assert.rejects(latestRelease('example/app', run.options), new RegExp(`returned ${status}`))
    assert.deepEqual(run.waits, [])
  }
})
