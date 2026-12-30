// Reads public/documents/catalog.json and each <id>.pdf next to it. Writes the page sizes that the
// reader needs to library.json, and the page texts that answers must quote to <id>.json.
import { readFile, writeFile } from 'node:fs/promises'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'

const folder = new URL('../public/documents/', import.meta.url)
const catalog = JSON.parse(await readFile(new URL('catalog.json', folder), 'utf8'))
const library = []

for (const entry of catalog) {
  if (!/^[a-z0-9-]+$/.test(entry.id)) throw new Error(`ID "${entry.id}" hanya boleh a-z, 0-9 dan -`)
  if (!entry.licence) throw new Error(`Isi licence untuk ${entry.id} di catalog.json`)
  const data = new Uint8Array(await readFile(new URL(`${entry.id}.pdf`, folder)))
  const task = getDocument({ data, isEvalSupported: false, verbosity: 0 })
  const pdf = await task.promise
  const pages = []
  const texts = []
  for (let number = 1; number <= pdf.numPages; number += 1) {
    const page = await pdf.getPage(number)
    const { width, height } = page.getViewport({ scale: 1 })
    pages.push({ width: Math.round(width), height: Math.round(height) })
    const { items } = await page.getTextContent()
    const text = items.map((item) => item.str + (item.hasEOL ? '\n' : '')).join('')
    texts.push(text.replace(/[ \t]+/g, ' ').trim())
  }
  await task.destroy()
  const empty = texts.flatMap((text, index) => (text ? [] : index + 1))
  if (empty.length > 0) console.warn(`${entry.id}: tidak ada teks di halaman ${empty.join(', ')}`)
  library.push({ ...entry, pages, isReadable: empty.length < texts.length })
  await writeFile(new URL(`${entry.id}.json`, folder), JSON.stringify(texts, null, 2) + '\n')
}
await writeFile(new URL('library.json', folder), JSON.stringify(library, null, 2) + '\n')
console.log(`${library.length} dokumen siap.`)
