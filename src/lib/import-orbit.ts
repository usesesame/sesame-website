export function orbitAngle(index: number, count: number) {
  return index * 360 / count - 82
}

export function dragAngle(distance: number, width: number) {
  return width > 0 && Math.abs(distance) > 5 ? distance * 180 / width : 0
}

export function orbit(node: HTMLElement) {
  const events = new AbortController()
  const { signal } = events
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let rotation = 0
  let drag: { id: number; x: number; start: number } | null = null
  let moved = false

  function position() {
    const rect = node.getBoundingClientRect()
    if (rect.bottom < 0 || rect.top > innerHeight) return
    const progress = (rect.top + rect.height / 2 - innerHeight / 2) / innerHeight
    const drift = reduced.matches ? 0 : Math.max(-1, Math.min(1, progress)) * 52
    node.style.setProperty('--spin', rotation + drift + 'deg')
  }

  function release(event: PointerEvent) {
    if (event.pointerId !== drag?.id) return
    drag = null
    node.classList.remove('dragging')
  }

  node.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    drag = { id: event.pointerId, x: event.clientX, start: rotation }
    moved = false
  }, { signal })
  node.addEventListener('pointermove', event => {
    if (!drag && event.pointerType === 'mouse' && !reduced.matches && node.clientWidth > 540) {
      const rect = node.getBoundingClientRect()
      node.style.setProperty('--lean', ((event.clientX - rect.left) / rect.width - .5) * 9 + 'deg')
      node.style.setProperty('--pitch', ((event.clientY - rect.top) / rect.height - .5) * 10 + 'deg')
    }
    if (!drag || drag.id !== event.pointerId) return
    const angle = dragAngle(event.clientX - drag.x, node.clientWidth)
    if (!angle && !moved) return
    if (!moved) {
      node.setPointerCapture(event.pointerId)
      node.classList.add('dragging')
      moved = true
    }
    rotation = drag.start + angle
    position()
  }, { signal })
  node.addEventListener('click', event => {
    if (moved && event.detail) event.stopPropagation()
  }, { capture: true, signal })
  window.addEventListener('pointerup', release, { signal })
  window.addEventListener('pointercancel', release, { signal })
  node.addEventListener('lostpointercapture', event => {
    if (event.target === node) release(event)
  }, { signal })
  function resetTilt() {
    node.style.removeProperty('--lean')
    node.style.removeProperty('--pitch')
  }
  node.addEventListener('pointerleave', resetTilt, { signal })
  reduced.addEventListener('change', resetTilt, { signal })
  window.addEventListener('scroll', position, { passive: true, signal })
  window.addEventListener('resize', position, { signal })
  reduced.addEventListener('change', position, { signal })
  position()
  return { destroy: () => events.abort() }
}
