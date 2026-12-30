import MiniSearch from 'minisearch'

export type Passage = {
  id: string
  title: string
  publisher: string
  // Counts from 1.
  page: number
  text: string
}
const maxPassages = 2
const shortestTerm = 4
// Words that say how something is asked, not what it is about. Shorter ones are skipped by length.
const askingWords = new Set(
  (
    'adalah apakah bagaimana beda begini begitu berapa bisa buat cara dalam dari dengan gimana ' +
    'jelaskan kamu kapan kenapa lebih mana membuat mengapa pada perbedaan saya siapa tentang ' +
    'tolong untuk yang'
  ).split(' '),
)
// One shared word is not enough when the question is mostly about something else.
const minSharedTerms = 0.5

// The pages of all documents that share words with the question, best first.
export function choosePassages(
  documents: readonly { id: string; title: string; publisher: string; texts: string[] }[],
  question: string,
): Passage[] {
  const pages = documents.flatMap(({ id, title, publisher, texts }) =>
    texts.map((text, index) => ({ id, title, publisher, page: index + 1, text })),
  )
  const index = new MiniSearch<{ id: number; title: string; text: string }>({
    fields: ['title', 'text'],
    processTerm: subjectTerm,
  })
  index.addAll(pages.map(({ title, text }, id) => ({ id, title, text })))
  const asked = new Set(
    question.split(/[^\p{L}\p{N}]+/u).flatMap((term) => subjectTerm(term) ?? []),
  )
  return index
    .search(question)
    .filter(({ queryTerms }) => new Set(queryTerms).size >= asked.size * minSharedTerms)
    .slice(0, maxPassages)
    .map(({ id }) => pages[Number(id)])
}

// Null for words that do not tell what a question is about.
function subjectTerm(term: string) {
  const word = term.toLowerCase()
  return word.length < shortestTerm || askingWords.has(word) ? null : word
}

// Page numbers, in reading order, that fit the budget. A document that fits is sent whole.
export function choosePages(
  texts: readonly string[],
  question: string,
  openPage: number,
  maxChars: number,
): number[] {
  const all = texts.map((_, index) => index + 1)
  if (texts.join('').length <= maxChars) return all

  const index = new MiniSearch<{ id: number; text: string }>({ fields: ['text'] })
  index.addAll(texts.map((text, i) => ({ id: i + 1, text })))
  const matches = index.search(question, { fuzzy: 0.2, prefix: true }).map(({ id }) => Number(id))
  const chosen: number[] = []
  let used = 0
  // The open page comes first, because questions often point at what is being read.
  for (const page of new Set([openPage, ...matches, ...all])) {
    const text = texts[page - 1]
    if (text === undefined || (used > 0 && used + text.length > maxChars)) continue
    chosen.push(page)
    used += text.length
  }
  return chosen.sort((a, b) => a - b)
}
