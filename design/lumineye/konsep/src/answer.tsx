import { BadgeQuestionMark, FileText, Globe, Sparkles } from 'lucide-react'
import { motion } from 'motion/react'
import { Scene } from './moon'
import { pdfs, question, videos, type Block, type Source } from './samples'
import { blocksOf, clock, type Session } from './screens'

// One finished part at a time. Text that is being read never moves or grows.
export function Answer({ session }: { session: Session }) {
  const { page } = session
  const block = blocksOf(session)[page]
  const isMenu = session.screen === 'readMenu'
  const isChoice = block.type === 'choices' || block.type === 'clarify'
  return (
    <motion.article
      className={`flex min-h-0 w-full max-w-3xl flex-1 flex-col justify-center gap-7 ${isChoice ? 'items-center text-center' : 'text-start'}`}
      initial={false}
      animate={{ opacity: isMenu ? 0.3 : 1 }}
      transition={{ duration: 0.18 }}
    >
      {page === 0 && (
        <p className="text-xl text-muted first-letter:uppercase">
          {session.asked.toLowerCase() || question}
        </p>
      )}
      <motion.div
        key={page}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.18 }}
        className="grid gap-6"
      >
        <Body block={block} />
        {block.source && <Origin source={block.source} />}
      </motion.div>
    </motion.article>
  )
}

function Body({ block }: { block: Block }) {
  switch (block.type) {
    case 'text':
      return (
        <>
          <Heading>{block.title}</Heading>
          <p className="text-3xl leading-relaxed">{block.body}</p>
        </>
      )
    case 'steps':
      return (
        <>
          <Heading>{block.title}</Heading>
          {/* The line shows that the order matters, unlike the points. */}
          <ol className="grid">
            {block.steps.map((step, i) => (
              <li key={i} className="relative flex gap-5 pb-5 text-2xl leading-snug last:pb-0">
                {i < block.steps.length - 1 && (
                  <span aria-hidden="true" className="absolute top-9 bottom-0 left-4.5 w-0.5 bg-ink/15" />
                )}
                <b className="grid size-9.5 shrink-0 place-items-center rounded-full bg-ink/10 text-xl tabular-nums">
                  {i + 1}
                </b>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </>
      )
    case 'points':
      return (
        <>
          <Heading>{block.title}</Heading>
          <dl className="grid gap-5 text-2xl leading-snug">
            {block.points.map(({ name, detail }) => (
              <div key={name} className="grid gap-1">
                <dt className="font-semibold">{name}</dt>
                <dd className="text-muted">{detail}</dd>
              </div>
            ))}
          </dl>
        </>
      )
    case 'comparison':
      return (
        <>
          <Heading>{block.title}</Heading>
          <table className="w-full table-fixed text-2xl leading-snug">
            <thead>
              <tr className="text-start">
                <td className="w-1/4" />
                <th scope="col" className="pb-3 text-start font-semibold">{block.first}</th>
                <th scope="col" className="pb-3 text-start font-semibold">{block.second}</th>
              </tr>
            </thead>
            <tbody>
              {block.rows.map(({ aspect, first, second }) => (
                <tr key={aspect} className="border-t border-ink/15">
                  <th scope="row" className="py-4 text-start text-xl font-normal text-muted">{aspect}</th>
                  <td className="py-4 pe-4">{first}</td>
                  <td className="py-4">{second}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )
    case 'video': {
      const { title, channel, seconds } = videos[block.video]
      return (
        <div className="grid grid-cols-[1.1fr_1fr] items-center gap-8">
          <div className="aspect-video">
            <Scene share={0.3} />
          </div>
          <div className="grid gap-3">
            <Heading>{title}</Heading>
            <p className="text-xl text-muted">
              {channel} · {clock(seconds)}
            </p>
            <p className="text-2xl leading-snug">{block.reason}</p>
          </div>
        </div>
      )
    }
    case 'document':
      return (
        <>
          <p className="flex items-center gap-3 text-xl text-muted">
            <FileText aria-hidden="true" className="size-6 shrink-0" />
            {pdfs[block.pdf].title}, halaman {block.page}
          </p>
          <blockquote className="text-3xl leading-relaxed">“{block.quote}”</blockquote>
        </>
      )
    case 'choices':
    case 'clarify':
      return (
        <>
          <Heading>{block.question}</Heading>
          <p className="text-xl text-muted">
            {block.type === 'clarify' ? 'Belum ada yang dikirim.' : 'Pilihanmu ditinjau dulu sebelum dikirim.'}
          </p>
        </>
      )
  }
}

function Origin({ source }: { source: Source }) {
  let Icon = Sparkles
  let label = 'Pengetahuan umum AI, tanpa sumber'
  if (source === 'unverified') {
    Icon = BadgeQuestionMark
    label = 'Belum terbukti, kutipannya tidak ditemukan'
  } else if (typeof source === 'object') {
    Icon = 'page' in source ? FileText : Globe
    label = 'page' in source ? `PDF, halaman ${source.page}` : `Web, ${source.site}`
  }
  return (
    <p
      className={`flex items-center gap-2.5 text-lg ${source === 'unverified' ? 'font-semibold text-up' : 'text-muted'}`}
    >
      <Icon aria-hidden="true" className="size-5 shrink-0" />
      {label}
    </p>
  )
}

function Heading({ children }: { children: string }) {
  if (!children) return null
  return <h2 className="text-4xl leading-tight font-semibold text-balance">{children}</h2>
}
