export type NoteBlock = { kind: 'text'; text: string } | { kind: 'list'; ordered: boolean; items: string[] }
export type NoteGroup = { heading?: string; blocks: NoteBlock[] }
export type ReleaseNotes = Readonly<Record<string, NoteGroup[]>>
export type NotePart = { kind: 'text' | 'strong' | 'code'; text: string } | { kind: 'link'; text: string; href: string }

let notes: ReleaseNotes = {}

export async function loadReleaseNotes(): Promise<void> {
  notes = (await import('./release-notes.json')).default as ReleaseNotes
}

export function releaseNotes(): ReleaseNotes {
  return notes
}

const marked = /\*\*(?<strong>[^*]+)\*\*|`(?<code>[^`]+)`|\[(?<label>[^\]]+)\]\((?<href>https:\/\/[^\s)]+)\)/g

export function noteParts(source: string): NotePart[] {
  const parts: NotePart[] = []
  let from = 0
  for (const match of source.matchAll(marked)) {
    if (match.index > from) parts.push({ kind: 'text', text: source.slice(from, match.index) })
    const { strong, code, label, href } = match.groups ?? {}
    if (strong) parts.push({ kind: 'strong', text: strong })
    else if (code) parts.push({ kind: 'code', text: code })
    else parts.push({ kind: 'link', text: label, href })
    from = match.index + match[0].length
  }
  if (from < source.length) parts.push({ kind: 'text', text: source.slice(from) })
  return parts
}
