import { glideTo, stopGlide } from './glide.ts'

export function chapterStops(top: number, height: number, available: number) {
  if (available <= 0) return []
  const overflow = height - available
  if (overflow <= 0) return [top + overflow / 2]
  if (overflow <= 28) return [top]
  const steps = Math.ceil(overflow / (available * .85))
  return Array.from({ length: steps + 1 }, (_, index) => top + overflow * index / steps)
}

export function nextStop(stops: number[], y: number, direction: 1 | -1) {
  const ordered = direction > 0 ? stops : [...stops].reverse()
  return ordered.find(stop => (stop - y) * direction > 2)
}

function destinations(unlock: number) {
  const header = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0
  const inset = 18
  const available = innerHeight - header - 2 * inset
  if (available < 160) return []
  const bottom = document.documentElement.scrollHeight - innerHeight
  const stops = [0, bottom]
  for (const section of document.querySelectorAll<HTMLElement>('main > section, .site-footer')) {
    if (section.id === 'intro') {
      if (unlock) stops.push(unlock)
      else if (section.offsetHeight > available) stops.push(section.offsetHeight - available)
      continue
    }
    if (section.matches('.tour.pinned')) {
      const start = section.offsetTop - parseFloat(section.style.getPropertyValue('--stage-top'))
      const travel = parseFloat(section.style.getPropertyValue('--travel'))
      const views = section.querySelectorAll('.tour-view')
      views.forEach((_, index) => stops.push(start + travel * index / (views.length - 1)))
      continue
    }
    const items = section.matches('.tour') ? section.querySelectorAll<HTMLElement>('.tour-view') : [section]
    for (const item of items) {
      const style = getComputedStyle(item)
      const padding = parseFloat(style.paddingTop)
      const height = item.offsetHeight - padding - parseFloat(style.paddingBottom)
      const top = item.getBoundingClientRect().top + scrollY + padding - header - inset
      stops.push(...chapterStops(top, height, available))
    }
  }
  return stops.filter(y => y >= 0 && y <= bottom).sort((a, b) => a - b)
}

export function landingFlow(unlock: () => number) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const events = new AbortController()
  const { signal } = events

  function page(event: KeyboardEvent) {
    if (event.defaultPrevented) return
    stopGlide()
    if (event.key !== 'PageDown' && event.key !== 'PageUp') return
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    if (reduced.matches || document.querySelector('dialog[open], .mobile-menu[open]')) return
    if (event.target !== document.body && event.target !== document.querySelector('main')) return
    const target = nextStop(destinations(unlock()), scrollY, event.key === 'PageDown' ? 1 : -1)
    if (target === undefined) return
    event.preventDefault()
    glideTo(target)
  }

  window.addEventListener('wheel', stopGlide, { passive: true, signal })
  window.addEventListener('touchstart', stopGlide, { passive: true, signal })
  window.addEventListener('keydown', page, { signal })
  window.addEventListener('pointerdown', stopGlide, { signal })
  window.addEventListener('resize', stopGlide, { signal })
  reduced.addEventListener('change', stopGlide, { signal })
  return () => {
    stopGlide()
    events.abort()
  }
}
