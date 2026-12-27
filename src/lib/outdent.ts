export function outdent(lines: string[]): string[] {
  const written = lines.filter(line => line.trim())
  const shared = written.length ? Math.min(...written.map(line => line.length - line.trimStart().length)) : 0
  return lines.map(line => line.slice(shared))
}
