import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { z } from 'zod'
import { choosePassages } from '../documents/evidence'

const catalogSchema = z.array(
  z.object({ id: z.string(), title: z.string(), publisher: z.string(), isReadable: z.boolean() }),
)

export async function readTexts(id: string) {
  // Also keeps the path inside the documents folder.
  if (!/^[a-z0-9-]+$/.test(id) || id === 'catalog' || id === 'library') return null
  const content = await readDocumentFile(`${id}.json`).catch(() => null)
  return content === null ? null : z.array(z.string()).parse(JSON.parse(content))
}

// An answer still works without the catalog, so a missing file only means no PDF is offered.
export async function findPassages(question: string) {
  try {
    const catalog = catalogSchema.parse(JSON.parse(await readDocumentFile('library.json')))
    const documents = await Promise.all(
      catalog
        .filter(({ isReadable }) => isReadable)
        .map(async (entry) => ({ ...entry, texts: (await readTexts(entry.id)) ?? [] })),
    )
    return choosePassages(documents, question)
  } catch {
    console.error('Vision AI chat: katalog PDF tidak terbaca')
    return []
  }
}

function readDocumentFile(name: string) {
  return readFile(path.join(process.cwd(), 'public', 'documents', name), 'utf8')
}
