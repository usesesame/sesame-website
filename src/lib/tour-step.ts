export function tourStep(offset: number, stride: number, count: number, previous: number) {
  if (stride <= 0) return 0
  const position = offset / stride
  if (Math.abs(position - previous) < .55) return previous
  return Math.max(0, Math.min(count - 1, Math.round(position)))
}
