const versionLine = /^## (\d+\.\d+\.\d+)$/
const itemLine = /^(?:(-)|\d+\.) (.+)$/
const unsupported = /^\s*(?:#|```|~~~|>|\||!\[|<|[*+] )|^\s+(?:-|\d+\.) |^(?:-|\d+\.)\s*(?:$|```|~~~)/

function readBlocks(lines, version) {
  const groups = []
  let group
  let block
  const start = (heading) => { group = { ...(heading && { heading }), blocks: [] }; groups.push(group); block = undefined }
  const add = (next) => { if (!group) start(); group.blocks.push(next); block = next }

  let gap = false
  for (const line of lines) {
    if (!line.trim()) { gap = true; continue }
    if (line.startsWith('### ')) {
      start(line.slice(4).trim())
    } else if (unsupported.test(line)) {
      throw new Error(`${version} uses formatting the website cannot show: ${line}`)
    } else if (itemLine.test(line)) {
      const [, bullet, text] = itemLine.exec(line)
      const ordered = !bullet
      if (block?.kind !== 'list' || block.ordered !== ordered) add({ kind: 'list', ordered, items: [] })
      block.items.push(text.trim())
    } else if (/^\s/.test(line)) {
      if (block?.kind !== 'list' || gap) throw new Error(`${version} has an indented line outside a list: ${line}`)
      block.items.push(`${block.items.pop()} ${line.trim()}`)
    } else if (block?.kind === 'text' && !gap) {
      block.text += ` ${line.trim()}`
    } else {
      add({ kind: 'text', text: line.trim() })
    }
    gap = false
  }
  return groups
}

function withoutTitle(groups) {
  const [first] = groups
  if (first?.heading || first?.blocks[0]?.kind !== 'text' || !/^\*\*[^*]+\*\*$/.test(first.blocks[0].text)) return groups
  const blocks = first.blocks.slice(1)
  return blocks.length ? [{ ...first, blocks }, ...groups.slice(1)] : groups.slice(1)
}

export function parseChangelog(markdown, published) {
  const sections = []
  for (const line of markdown.split(/\r?\n/)) {
    const version = versionLine.exec(line)?.[1]
    if (version) sections.push({ version, lines: [] })
    else if (line.startsWith('## ')) throw new Error(`The changelog has a heading without a version: ${line}`)
    else sections.at(-1)?.lines.push(line)
  }

  const notes = {}
  let newest
  for (const { version, lines } of sections) {
    const groups = withoutTitle(readBlocks(lines, version))
    if (!groups.length || groups.some(group => !group.blocks.length)) throw new Error(`The changelog has an empty section in ${version}`)
    if (published.includes(version)) {
      notes[version] = groups
      newest = version
    } else if (newest) {
      notes[newest].push(...groups.map(({ heading, blocks }) => ({ heading: heading ? `${heading} in ${version}` : version, blocks })))
    }
  }

  const missing = published.filter(version => !notes[version])
  if (missing.length) throw new Error(`The changelog has no section for ${missing.join(', ')}`)
  return notes
}
