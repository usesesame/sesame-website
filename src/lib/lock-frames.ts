const lastFrame = 46

export function scrollFrame(offset: number, distance: number) {
  if (distance <= 0) return 0
  return Math.round(lastFrame * Math.max(0, Math.min(1, offset / distance)))
}

export function approachFrame(current: number, target: number, elapsed: number) {
  if (Math.abs(current - target) <= 2) return target
  const next = target + (current - target) * Math.exp(-elapsed / 26)
  return Math.abs(next - target) < .5 ? target : next
}

function position(index: number, rows: number) {
  const column = index % 4
  const row = Math.floor(index / 4)
  return column * 100 / 3 + '% ' + row * 100 / (rows - 1) + '%'
}

export function lockFrame(frame: number) {
  return {
    cylinder: frame > 0 ? position(Math.min(frame, 23), 6) : null,
    shackle: frame > 16 ? position(frame - 15, 8) : null,
  }
}

export function entranceFrame(elapsed: number) {
  if (!Number.isFinite(elapsed) || elapsed < 0 || elapsed >= 500) return null
  const index = Math.floor(elapsed * 60 / 1000)
  return (index % 6) * 20 + '% ' + Math.floor(index / 6) * 25 + '%'
}
