import type { Block, Page } from '../chat/blocks'
import { CitedPage } from '../documents/reader'
import { VideoCard } from '../videos/video-card'

// The only components an answer can produce. The model fills them and never decides controls.
export function AnswerPage({ page: { block, start } }: { page: Page }) {
  switch (block.type) {
    case 'text':
      return (
        <>
          <Title>{block.title}</Title>
          <p className="text-2xl leading-relaxed whitespace-pre-line lg:text-3xl lg:leading-relaxed">
            {block.body}
          </p>
        </>
      )
    case 'steps':
      return (
        <>
          <Title>{block.title}</Title>
          <ol start={start + 1} className="grid gap-5">
            {block.steps.map((step, index) => (
              <li key={index} className="flex items-baseline gap-5 text-2xl leading-snug">
                <span className="w-8 shrink-0 text-right text-3xl font-bold text-action tabular-nums">
                  {start + index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </>
      )
    case 'points':
      return (
        <>
          <Title>{block.title}</Title>
          <dl className="grid gap-5">
            {block.points.map((point, index) => (
              <div key={index} className="grid gap-1 text-2xl leading-snug">
                <dt className="font-bold">{point.name}</dt>
                <dd className="text-muted">{point.detail}</dd>
              </div>
            ))}
          </dl>
        </>
      )
    case 'comparison':
      return <Comparison block={block} />
    case 'video':
      return <VideoCard video={block.video} place="Dari hasil pencarianmu" reason={block.reason} />
    case 'document':
      return <CitedPage cited={block} />
    case 'clarify':
      return (
        <div className="grid justify-items-center gap-4 text-center">
          <Title>{block.question}</Title>
          <p className="text-xl text-muted">Pilih yang kamu maksud. Belum ada yang dikirim.</p>
        </div>
      )
    case 'choices':
      return (
        <div className="grid justify-items-center gap-4 text-center">
          <Title>{block.question}</Title>
          <p className="text-xl text-muted">Lirik ke salah satu pilihan. Kamu masih bisa batal.</p>
        </div>
      )
  }
}

function Comparison({ block }: { block: Extract<Block, { type: 'comparison' }> }) {
  return (
    <>
      <Title>{block.title}</Title>
      <table className="w-full table-fixed border-collapse text-left text-xl leading-snug lg:text-2xl">
        <thead>
          <tr className="border-b-2 border-action">
            <td className="w-3/10 sm:w-1/4" />
            <th scope="col" className="px-3 py-3 font-bold">
              {block.first}
            </th>
            <th scope="col" className="px-3 py-3 font-bold">
              {block.second}
            </th>
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, index) => (
            <tr key={index} className="border-b border-line align-top">
              <th
                scope="row"
                className="py-4 pr-3 text-base font-normal sm:text-lg wrap-break-word text-muted"
              >
                {row.aspect}
              </th>
              <td className="px-3 py-4 wrap-break-word">{row.first}</td>
              <td className="px-3 py-4 wrap-break-word">{row.second}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

function Title({ children }: { children: string }) {
  if (!children.trim()) return null
  return <h2 className="text-3xl font-bold text-balance lg:text-4xl">{children}</h2>
}
