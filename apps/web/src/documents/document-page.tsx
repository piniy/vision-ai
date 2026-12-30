'use client'

import { Document, Page, pdfjs } from 'react-pdf'

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/legacy/build/pdf.worker.min.mjs',
  import.meta.url,
).toString()

// Draws one page as published. Scripts and links inside the file stay inactive.
export default function DocumentPage({
  id,
  number,
  width,
  onFail,
}: {
  id: string
  number: number
  width: number
  onFail?: () => void
}) {
  const message = <p className="p-6 text-center text-xl text-muted">Membuka dokumen</p>
  return (
    <Document
      file={`/documents/${id}.pdf`}
      loading={message}
      error={null}
      onLoadError={onFail}
      onSourceError={onFail}
    >
      <Page
        pageNumber={number}
        width={width}
        loading={message}
        error={null}
        renderTextLayer={false}
        renderAnnotationLayer={false}
        onRenderError={onFail}
      />
    </Document>
  )
}
