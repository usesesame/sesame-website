function sweep(container: Element) {
  container.querySelectorAll('.excerpt-line.marked').forEach((line, index) => {
    line.animate(
      [{ backgroundSize: '0 100%' }, { backgroundSize: '100% 100%' }],
      { duration: 620, delay: 140 + index * 110, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' },
    )
  })
}

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function markWhenOpened({ currentTarget }: { currentTarget: HTMLDetailsElement }) {
  if (currentTarget.open && !still()) currentTarget.querySelectorAll('pre').forEach(sweep)
}

export function markLines(container: HTMLElement) {
  if (typeof IntersectionObserver === 'undefined' || still()) return
  if (container.getBoundingClientRect().top < innerHeight) {
    sweep(container)
    return
  }
  container.classList.add('unmarked')
  const watch = new IntersectionObserver(entries => {
    const entry = entries[entries.length - 1]
    if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return
    watch.disconnect()
    container.classList.remove('unmarked')
    sweep(container)
  }, { rootMargin: '0px 0px -30% 0px' })
  watch.observe(container)
  return { destroy: () => watch.disconnect() }
}
