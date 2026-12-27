import { readFile, writeFile } from 'node:fs/promises'
import { parseChangelog } from './parse-changelog.mjs'

const source = 'https://raw.githubusercontent.com/usesesame/sesame-desktop/main/CHANGELOG.md'
const file = new URL('../src/lib/release-notes.json', import.meta.url)
const history = JSON.parse(await readFile(new URL('../src/lib/release-history.json', import.meta.url), 'utf8'))
const check = process.argv.includes('--check')
const local = process.argv.slice(2).find(argument => !argument.startsWith('--'))

async function download() {
  const response = await fetch(source)
  if (!response.ok) throw new Error(`${source} answered ${response.status}`)
  return response.text()
}

const markdown = local ? await readFile(local, 'utf8') : await download()
const notes = `${JSON.stringify(parseChangelog(markdown, history.map(entry => entry.version)), null, 2)}\n`

if (!check) {
  await writeFile(file, notes)
  console.log(`Wrote the notes of ${history.length} releases from ${local ?? source}.`)
} else if (notes === await readFile(file, 'utf8')) {
  console.log(`The notes of ${history.length} releases match ${local ?? source}.`)
} else {
  console.error(`src/lib/release-notes.json differs from ${local ?? source}. Run npm run notes:refresh.`)
  process.exit(1)
}
