'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef } from 'react'
import type { Block } from '../chat/blocks'
import { pageHeight, zoomLevels, type PageSize } from './reading'
import { currentDocument, positionOf, stepped, type DocumentEntry, type Shelf } from './shelf'

// pdf.js needs browser APIs as soon as it loads.
const DocumentPage = dynamic(() => import('./document-page'), { ssr: false })

export function Reader({
  shelf,
  onMeasure,
  onFail,
}: {
  shelf: Shelf
  onMeasure: (view: PageSize) => void
  onFail: () => void
}) {
  const area = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!area.current) return
    const observer = new ResizeObserver(([{ contentRect }]) => {
      const { width, height } = contentRect
      if (width > 0 && height > 0) onMeasure({ width, height })
    })
    observer.observe(area.current)
    return () => observer.disconnect()
  }, [onMeasure])

  const entry = currentDocument(shelf)
  if (!entry) return null
  const { page, top, zoom } = positionOf(shelf)
  const height = pageHeight(entry.pages[page], shelf.view, zoom)
  // A page shorter than the area sits in the middle instead of at the top.
  const offset = height < shelf.view.height ? (shelf.view.height - height) / 2 : -top * height
  const previous = stepped(shelf, 'turnPart', -1)
  const seen = previous?.page === page ? previous.top * height + shelf.view.height : null
  const shown = Math.min(1, shelf.view.height / height)

  return (
    <section
      aria-label={`${entry.title}, halaman ${page + 1} dari ${entry.pages.length}`}
      className="absolute inset-x-[17%] top-[18dvh] bottom-28"
    >
      <div ref={area} className="h-full overflow-hidden">
        <div
          className="paper relative mx-auto w-fit border border-line bg-white"
          style={{ transform: `translateY(${offset}px)` }}
        >
          <DocumentPage
            id={entry.id}
            number={page + 1}
            width={Math.floor(shelf.view.width * zoomLevels[zoom]) - 2}
            onFail={onFail}
          />
          {/* Where the last part ended, so the eyes find the next line. */}
          {seen !== null && seen < height && (
            <span
              aria-hidden="true"
              className="absolute left-0 h-1 w-[4%] rounded-r-full bg-(--color-right)"
              style={{ top: seen }}
            />
          )}
        </div>
      </div>
      <p
        aria-hidden="true"
        className="absolute bottom-0 left-0 flex items-center gap-2 rounded bg-surface px-2 py-1 text-lg"
      >
        {/* A tiny page with a window over the part on screen. */}
        <span className="relative h-7 w-5 overflow-hidden rounded-sm border-2 border-frame">
          <span
            className="absolute inset-x-0 bg-ink/60"
            style={{ top: `${top * 100}%`, height: `${shown * 100}%` }}
          />
        </span>
        Hlm. {page + 1} dari {entry.pages.length}
      </p>
    </section>
  )
}

// One page that an answer points at, shown as published.
export function CitedPage({ cited }: { cited: Extract<Block, { type: 'document' }> }) {
  return (
    <article className={card}>
      <PageImage id={cited.id} number={cited.page} />
      <p className="text-lg font-bold text-up">PDF · hlm. {cited.page}</p>
      <h2 className="text-2xl leading-snug font-bold text-balance">{cited.title}</h2>
      <p className="text-lg text-muted">{cited.publisher}</p>
      {cited.quote && <blockquote className="text-xl leading-snug">“{cited.quote}”</blockquote>}
      {cited.reason && <p className="text-lg text-muted">{cited.reason}</p>}
    </article>
  )
}

export function DocumentCard({ entry, place }: { entry: DocumentEntry; place: string }) {
  return (
    <article className={card}>
      <PageImage id={entry.id} number={1} />
      <h2 className="text-3xl leading-snug font-bold text-balance">{entry.title}</h2>
      <p className="text-lg text-muted">
        {entry.publisher} · {entry.pages.length} halaman
      </p>
      <p className="line-clamp-2 text-xl leading-snug">
        {entry.difference || 'Pembeda belum tersedia'}
      </p>
      <p className="text-lg font-bold text-muted">{place}</p>
    </article>
  )
}

const card =
  'grid w-full max-w-xl justify-items-center gap-2 rounded-3xl bg-surface p-5 text-center'

// The top of the page, enough to recognize the document.
function PageImage({ id, number }: { id: string; number: number }) {
  return (
    <div
      aria-hidden="true"
      className="h-[20dvh] w-45 overflow-hidden rounded-lg border border-line bg-white"
    >
      <DocumentPage key={id} id={id} number={number} width={178} />
    </div>
  )
}
