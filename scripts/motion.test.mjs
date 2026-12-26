import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const read = (...parts) => readFile(new URL(`../src/${parts.join('/')}`, import.meta.url), 'utf8')

function screen(t, { reduced = false, height = 800 } = {}) {
  const preference = Object.assign(new EventTarget(), { matches: reduced })
  const watchers = []
  class IntersectionObserver {
    constructor(report) {
      this.report = report
      this.watching = false
      watchers.push(this)
    }
    observe() { this.watching = true }
    disconnect() { this.watching = false }
  }
  const globals = { window: new EventTarget(), matchMedia: () => preference, IntersectionObserver, innerHeight: height }
  const saved = new Map(Object.keys(globals).map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]))
  Object.assign(globalThis, globals)
  t.after(() => {
    for (const [key, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor)
      else delete globalThis[key]
    }
  })
  return { preference, watchers, window: globals.window }
}

function element(top, lines = []) {
  const classes = new Set()
  return {
    classes,
    classList: { add: name => classes.add(name), remove: name => classes.delete(name) },
    getBoundingClientRect: () => ({ top }),
    querySelectorAll: () => lines,
  }
}

const seen = (top, height, visible) => ({ isIntersecting: visible > 0, boundingClientRect: { top, height }, intersectionRect: { height: visible } })

test('a section below the screen waits and plays once when enough of it shows', async t => {
  const { watchers } = screen(t)
  const { arrive } = await import('../src/lib/arrive.ts')
  const node = element(1400)
  arrive(node, .5)
  assert.deepEqual([...node.classes], ['waiting'])
  watchers[0].report([seen(700, 400, 100)])
  assert.deepEqual([...node.classes], ['waiting'])
  watchers[0].report([seen(700, 400, 100), seen(560, 400, 240)])
  assert.deepEqual([...node.classes], ['arrived'])
  assert.equal(watchers[0].watching, false)
})

test('a section passed in one jump is not left waiting', async t => {
  const { watchers } = screen(t)
  const { arrive } = await import('../src/lib/arrive.ts')
  const node = element(1400)
  arrive(node)
  watchers[0].report([seen(-2000, 400, 0)])
  assert.deepEqual([...node.classes], ['arrived'])
})

test('a section that is already on screen or asked to stay still is never hidden', async t => {
  const visible = screen(t)
  const { arrive } = await import('../src/lib/arrive.ts')
  const node = element(300)
  assert.equal(arrive(node), undefined)
  assert.equal(node.classes.size + visible.watchers.length, 0)
  const still = screen(t, { reduced: true })
  const below = element(1400)
  assert.equal(arrive(below), undefined)
  assert.equal(below.classes.size + still.watchers.length, 0)
})

for (const [reason, stop] of [
  ['printing', ({ window }) => window.dispatchEvent(new Event('beforeprint'))],
  ['turning on reduced motion', ({ preference }) => preference.dispatchEvent(new Event('change'))],
]) {
  test(`${reason} shows a section that is still waiting`, async t => {
    const page = screen(t)
    const { arrive } = await import('../src/lib/arrive.ts')
    const node = element(1400)
    arrive(node)
    stop(page)
    assert.equal(node.classes.size, 0)
    assert.equal(page.watchers[0].watching, false)
  })
}

test('marked code lines light up in reading order, and stay marked with reduced motion', async t => {
  const page = screen(t)
  const { markLines } = await import('../src/lib/mark-lines.ts')
  const line = () => ({ animate: t.mock.fn() })
  const lines = [line(), line(), line()]
  const node = element(1400, lines)
  markLines(node)
  assert.deepEqual([...node.classes], ['unmarked'])
  page.watchers[0].report([seen(500, 400, 300)])
  assert.equal(node.classes.size, 0)
  const delays = lines.map(item => item.animate.mock.calls[0].arguments[1].delay)
  assert.ok(delays[0] < delays[1] && delays[1] < delays[2])
  screen(t, { reduced: true })
  const still = element(1400, [line()])
  markLines(still)
  assert.equal(still.classes.size, 0)
})

test('opening a claim lights up its code, and closing it does not', async t => {
  screen(t)
  const { markWhenOpened } = await import('../src/lib/mark-lines.ts')
  const lines = [0, 1, 2].map(() => ({ animate: t.mock.fn() }))
  const excerpts = [element(0, lines.slice(0, 2)), element(0, lines.slice(2))]
  const claim = open => ({ currentTarget: { open, querySelectorAll: () => excerpts } })
  markWhenOpened(claim(false))
  assert.ok(lines.every(line => line.animate.mock.callCount() === 0))
  markWhenOpened(claim(true))
  const delays = lines.map(line => line.animate.mock.calls[0].arguments[1].delay)
  assert.ok(delays[0] < delays[1])
  assert.equal(delays[2], delays[0])
  screen(t, { reduced: true })
  markWhenOpened(claim(true))
  assert.ok(lines.every(line => line.animate.mock.callCount() === 1))
})

test('a lifted row covers the same part of the capture it came from', async () => {
  const { placeLift } = await import('../src/lib/lifts.ts')
  assert.deepEqual(placeLift([500, 100, 1000, 200], [2000, 1000]), {
    left: '25%', top: '10%', width: '50%', height: '20%', scale: '200%', shift: 'translate(-25%, -10%)',
  })
  const tour = await read('ProductTour.svelte')
  const views = [...tour.matchAll(/size: \[(\d+), (\d+)\], rows: (\[\[.*?\]\])/g)]
  assert.equal(views.length, 6)
  for (const [, width, height, rows] of views) {
    for (const [x, y, w, h] of JSON.parse(rows)) assert.ok(x >= 0 && y >= 0 && x + w <= +width && y + h <= +height, rows)
  }
})

test('rows are lifted from captures that still have the measured size', async () => {
  const size = async name => {
    const file = await readFile(new URL(`../public/screenshots/${name}.png`, import.meta.url))
    return [file.readUInt32BE(16), file.readUInt32BE(20)]
  }
  const tour = await read('ProductTour.svelte')
  for (const view of tour.split("label: '").slice(1)) {
    const shot = view.match(/shot: '([^']+)'/)[1]
    const wide = view.match(/wide: \{ size: (\[[^\]]+\])/)
    const narrow = view.match(/narrow: \{ size: (\[[^\]]+\])/)
    for (const theme of ['', '-dark']) {
      assert.deepEqual(await size(shot + theme), JSON.parse(wide[1]), shot + theme)
      if (narrow) assert.deepEqual(await size(`${shot}-narrow${theme}`), JSON.parse(narrow[1]), shot)
    }
  }
})

test('a spun orbit slows down and stops', async () => {
  const { coast } = await import('../src/lib/import-orbit.ts')
  let speed = .9
  let frames = 0
  while (speed && frames < 500) {
    const next = coast(speed, 16)
    assert.ok(next < speed && next >= 0)
    speed = next
    frames++
  }
  assert.ok(frames > 20 && frames < 200, String(frames))
  assert.ok(coast(-.5, 16) > -.5 && coast(-.5, 16) < 0)
  assert.equal(coast(.5, -10), .5)
})

test('the opt-in switch starts off, takes its name from the heading and never hides the list', async () => {
  const home = await read('pages', 'HomePage.svelte')
  assert.match(home, /let joined = \$state\(false\)/)
  assert.match(home, /class:apart=\{interactive && !joined\}/)
  assert.match(home, /role="switch" aria-checked=\{joined\} aria-labelledby="data-website-heading"/)
  const css = await read('site.css')
  const dimmed = css.match(/\.data-split\.apart \.data-side:last-child ul \{ opacity: ([\d.]+); \}/)
  assert.ok(+dimmed[1] >= .8)
})

test('the words that leave the promise stay readable at the end', async () => {
  const css = await read('site.css')
  const [, end] = css.match(/@keyframes word-leaves \{ to \{ opacity: ([\d.]+);/)
  assert.ok(+end >= .55, end)
})

test('the changelog shows exactly the releases it counts', async () => {
  const changelog = await read('Changelog.svelte')
  assert.deepEqual([...changelog.matchAll(/\{#each (\S+) as entry \(entry\.version\)\}\s*<li/g)].map(match => match[1]), ['newer'])
  assert.match(changelog, /\$\{newer\.length\} newer releases/)
  assert.match(changelog, /<li [^>]*out:stayBehind\|global>/)
})
