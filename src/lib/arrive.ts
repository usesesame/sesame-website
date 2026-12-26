export function arrive(node: HTMLElement, share = .35) {
  if (typeof IntersectionObserver === 'undefined') return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  if (reduced.matches || node.getBoundingClientRect().top < innerHeight) return
  const watch = new IntersectionObserver(entries => {
    const { boundingClientRect: box, intersectionRect: seen } = entries[entries.length - 1]
    if (box.top > 0 && seen.height < Math.min(box.height, innerHeight) * share) return
    settle()
    node.classList.add('arrived')
  }, { threshold: Array.from({ length: 21 }, (_, index) => index / 20) })
  function settle() {
    watch.disconnect()
    reduced.removeEventListener('change', settle)
    window.removeEventListener('beforeprint', settle)
    node.classList.remove('waiting')
  }
  node.classList.add('waiting')
  watch.observe(node)
  reduced.addEventListener('change', settle)
  window.addEventListener('beforeprint', settle)
  return { destroy: settle }
}
