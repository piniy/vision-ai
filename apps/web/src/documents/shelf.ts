import { firstPosition, setZoom, turnPart, type PageSize, type Position } from './reading.ts'

export type DocumentEntry = {
  id: string
  title: string
  publisher: string
  difference: string
  pages: PageSize[]
  // False for scanned documents without text. They can be read but not asked about.
  isReadable: boolean
}
export type Shelf = {
  library: DocumentEntry[]
  index: number
  // The place in every document opened during this session.
  positions: Record<string, Position>
  // Where the reader was before opening a cited page.
  returnTo: Position | null
  view: PageSize
}
export type ShelfAction =
  | { type: 'loadLibrary'; library: DocumentEntry[] }
  | { type: 'browse'; by: 1 | -1 }
  | { type: 'measure'; view: PageSize }
  | { type: 'turnPart'; by: 1 | -1 }
  | { type: 'zoom'; by: 1 | -1 }
  | { type: 'openPage'; number: number }
  | { type: 'openCited'; id: string; number: number }
  | { type: 'returnToPlace' }

export const emptyShelf: Shelf = {
  library: [],
  index: 0,
  positions: {},
  returnTo: null,
  view: { width: 1_000, height: 700 },
}

export function currentDocument({ library, index }: Shelf): DocumentEntry | undefined {
  return library[index]
}

export function positionOf(shelf: Shelf): Position {
  return shelf.positions[currentDocument(shelf)?.id ?? ''] ?? firstPosition
}

export function hasPage({ library }: Shelf, id: string, number: number) {
  return library.some((entry) => entry.id === id && entry.pages[number - 1] !== undefined)
}

// What a step would lead to, so options and the reducer always agree about the limits.
export function stepped(shelf: Shelf, type: 'turnPart' | 'zoom', by: 1 | -1) {
  const pages = currentDocument(shelf)?.pages
  if (!pages) return null
  return (type === 'zoom' ? setZoom : turnPart)(positionOf(shelf), by, pages, shelf.view)
}

export function reduceShelf(shelf: Shelf, action: ShelfAction): Shelf {
  switch (action.type) {
    case 'loadLibrary':
      return { ...shelf, library: action.library }
    case 'browse': {
      const index = shelf.index + action.by
      return shelf.library[index] ? { ...shelf, index, returnTo: null } : shelf
    }
    case 'measure':
      return { ...shelf, view: action.view }
    case 'turnPart':
    case 'zoom':
      return moveTo(shelf, stepped(shelf, action.type, action.by))
    case 'openPage': {
      const page = action.number - 1
      if (!currentDocument(shelf)?.pages[page]) return shelf
      const position = positionOf(shelf)
      // A second citation must not replace the place the reader came from.
      const returnTo = shelf.returnTo ?? position
      return { ...moveTo(shelf, { ...position, page, top: 0 }), returnTo }
    }
    case 'openCited': {
      const { id, number } = action
      if (!hasPage(shelf, id, number)) return shelf
      const index = shelf.library.findIndex((entry) => entry.id === id)
      const isSame = index === shelf.index
      const opened = { ...shelf, index, returnTo: isSame ? shelf.returnTo : null }
      const next = reduceShelf(opened, { type: 'openPage', number })
      // A document that was never opened has no place to return to.
      return shelf.positions[id] ? next : { ...next, returnTo: null }
    }
    case 'returnToPlace':
      return { ...moveTo(shelf, shelf.returnTo), returnTo: null }
  }
}

function moveTo(shelf: Shelf, position: Position | null): Shelf {
  const id = currentDocument(shelf)?.id
  if (!id || !position) return shelf
  return { ...shelf, positions: { ...shelf.positions, [id]: position } }
}
