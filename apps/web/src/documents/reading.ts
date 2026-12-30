export type PageSize = { width: number; height: number }
// `page` counts from 0. `top` is the first visible line, as a share of the page height, so the
// place survives a new zoom level or window size.
export type Position = { page: number; top: number; zoom: number }

// Page width as a share of the reading area. The page never becomes wider than the area, because
// three directions leave no gesture for moving sideways.
export const zoomLevels = [0.6, 0.8, 1]
export const firstPosition: Position = { page: 0, top: 0, zoom: 1 }
// Repeated between two parts, so the line being read is still there after moving.
const overlapPx = 56
const tolerance = 0.005

export function pageHeight(page: PageSize, view: PageSize, zoom: number) {
  return (view.width * zoomLevels[zoom] * page.height) / page.width
}

// Returns null at the start and the end of the document.
export function turnPart(
  position: Position,
  by: 1 | -1,
  pages: PageSize[],
  view: PageSize,
): Position | null {
  const height = pageHeight(pages[position.page], view, position.zoom)
  const step = Math.max(view.height - overlapPx, view.height / 2) / height
  const last = lastTop(pages[position.page], view, position.zoom)
  if (by === 1 && position.top < last - tolerance) {
    return { ...position, top: Math.min(last, position.top + step) }
  }
  if (by === -1 && position.top > tolerance) {
    return { ...position, top: Math.max(0, position.top - step) }
  }
  const page = position.page + by
  if (!pages[page]) return null
  return { ...position, page, top: by === 1 ? 0 : lastTop(pages[page], view, position.zoom) }
}

export function setZoom(
  position: Position,
  by: 1 | -1,
  pages: PageSize[],
  view: PageSize,
): Position | null {
  const zoom = position.zoom + by
  if (zoomLevels[zoom] === undefined) return null
  const top = Math.min(position.top, lastTop(pages[position.page], view, zoom))
  return { ...position, zoom, top }
}

function lastTop(page: PageSize, view: PageSize, zoom: number) {
  return Math.max(0, 1 - view.height / pageHeight(page, view, zoom))
}
