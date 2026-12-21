export function watchScroll(onChange: (scrolled: boolean) => void) {
  if (typeof window === 'undefined') return () => {}

  let scrolled: boolean | null = null
  let queued = false
  const measure = () => {
    queued = false
    const next = window.scrollY > 12
    if (next === scrolled) return
    scrolled = next
    onChange(scrolled)
  }
  const onScroll = () => {
    if (queued) return
    queued = true
    requestAnimationFrame(measure)
  }

  measure()
  window.addEventListener('scroll', onScroll, { passive: true })
  return () => window.removeEventListener('scroll', onScroll)
}

export function followNavigation(nav: HTMLElement) {
  const active = nav.querySelector<HTMLElement>('[aria-current="page"]')
  if (!active) return
  const place = (link: HTMLElement) => {
    nav.style.setProperty('--nav-left', link.offsetLeft + 'px')
    nav.style.setProperty('--nav-width', link.offsetWidth + 'px')
  }
  const restore = () => place(nav.querySelector<HTMLElement>('a:focus-visible, a:hover') ?? active)
  const follow = (event: Event) => {
    if (event.target instanceof HTMLAnchorElement) place(event.target)
  }
  const resize = new ResizeObserver(restore)
  resize.observe(nav)
  for (const link of nav.children) resize.observe(link)
  restore()
  nav.classList.add('tracking')
  nav.addEventListener('pointerover', follow)
  nav.addEventListener('pointerleave', restore)
  nav.addEventListener('focusin', follow)
  nav.addEventListener('focusout', restore)
  return {
    destroy() {
      resize.disconnect()
      nav.removeEventListener('pointerover', follow)
      nav.removeEventListener('pointerleave', restore)
      nav.removeEventListener('focusin', follow)
      nav.removeEventListener('focusout', restore)
    },
  }
}

export function followSelection(group: HTMLElement, index: number) {
  function place() {
    const item = group.children[index]
    if (!(item instanceof HTMLElement)) return
    group.style.setProperty('--selected-y', item.offsetTop + 'px')
    group.style.setProperty('--selected-height', item.offsetHeight + 'px')
  }
  const resize = new ResizeObserver(place)
  for (const item of group.children) resize.observe(item)
  place()
  group.classList.add('following')
  return {
    update(next: number) {
      index = next
      place()
    },
    destroy() {
      resize.disconnect()
    },
  }
}
