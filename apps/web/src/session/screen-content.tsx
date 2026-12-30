import { offersGlances, type Source } from '../chat/blocks'
import { groupLabels, subgroupLabel } from '../keyboard/letter-groups'
import { DocumentCard } from '../documents/reader'
import { currentDocument } from '../documents/shelf'
import { VideoCard } from '../videos/video-card'
import { Timeline } from '../videos/timeline'
import { currentVideo, jumpRange, openedVideo, type Failure } from '../videos/videos'
import { AnswerPage } from './answer-page'
import { EyeMark } from './eye-mark'
import type { Options } from './options'
import { draftText, replyPages, sharedVideos, webSourceOf, type Session } from './session'

const failureText: Record<Failure, string> = {
  embedding: 'Pemilik video tidak mengizinkan pemutaran di sini. Pilih video lain.',
  missing: 'Video ini sudah dihapus atau dibuat pribadi. Pilih video lain.',
  other: 'Video tidak bisa diputar. Periksa internet lalu coba lagi.',
}

export function ScreenContent({
  session,
  candidates,
}: {
  session: Session
  candidates: readonly string[]
}) {
  const { screen, path, reply, shelf, videos } = session
  const video = currentVideo(videos)
  const entry = currentDocument(shelf)
  const about = session.isVideo ? (
    <Hint>Kueri video</Hint>
  ) : (
    session.documentId && entry && <Hint>Tentang PDF: {entry.title}</Hint>
  )

  switch (screen) {
    case 'type': {
      const word = candidates.at(session.suggestion % (candidates.length || 1))
      return (
        <>
          {about}
          <Draft text={session.words.join(' ')} openWord={session.open} hasCaret />
          {word && (
            <p className="text-xl text-muted">
              Saran <b className="text-3xl text-ink">{word}</b>
            </p>
          )}
          <Hint>
            {path.length === 0
              ? 'Tiga lirikan untuk satu huruf'
              : `Huruf di ${path.length === 1 ? groupLabels[path[0]] : subgroupLabel(path[0], path[1])}`}
          </Hint>
        </>
      )
    }
    case 'review':
      return (
        <>
          {session.documentId && about}
          <Hint>{session.isVideo ? 'Cari video ini?' : 'Kirim pertanyaan ini?'}</Hint>
          <Draft text={draftText(session)} />
          {session.documentId && <Hint>Teks dari PDF ini ikut dikirim ke model AI.</Hint>}
          {session.isVideo && <Hint>Kueri dikirim ke YouTube.</Hint>}
          <SharedVideos session={session} />
        </>
      )
    case 'searchReview':
      return (
        <>
          <Hint>Cari ini di web?</Hint>
          <Draft text={session.search?.query ?? ''} />
          <Hint>Kueri dikirim ke Tavily. Hasilnya dibaca model AI.</Hint>
        </>
      )
    case 'source':
      return <WebSourceCard session={session} />
    case 'tidying':
      return (
        <>
          <p className="max-w-2xl text-2xl text-muted">{draftText(session)}</p>
          <EyeMark />
          <Hint>Menyusun kalimat</Hint>
        </>
      )
    case 'suggestions':
      return <Suggestion session={session} />
    case 'noSuggestion':
      return (
        <>
          <Draft text={draftText(session)} />
          <Hint>
            {session.tidy?.hasFailed
              ? 'Usulan tidak didapat. Periksa apakah model AI sedang berjalan.'
              : 'AI tidak punya usulan lain untuk draf ini.'}{' '}
            Draf tidak berubah.
          </Hint>
        </>
      )
    case 'confirm':
      return (
        <>
          <Hint>Kirim pertanyaan ini?</Hint>
          <Draft text={session.proposal} />
          <SharedVideos session={session} />
        </>
      )
    case 'waiting':
    case 'waitingMenu':
      return (
        <>
          <p className="max-w-2xl text-2xl text-muted">{reply?.question}</p>
          <EyeMark />
          <Hint>{reply?.isWeb ? 'Mencari di web' : 'Menyiapkan jawaban'}</Hint>
        </>
      )
    case 'reading':
    case 'readingMenu':
    case 'clarifyMenu':
      return <Answer session={session} />
    case 'failed':
      return (
        <>
          <Draft text={reply?.question ?? ''} />
          <Hint>
            {reply?.isWeb
              ? 'Pencarian tidak berhasil. Periksa internet, kunci Tavily dan model AI.'
              : 'Jawaban tidak didapat. Periksa apakah model AI sedang berjalan.'}
          </Hint>
        </>
      )
    case 'menu':
    case 'moreMenu':
    case 'questionMenu':
    case 'tools':
      return <Hint>{screen === 'tools' ? 'Alat' : 'Menu'}</Hint>
    case 'shelf':
      return (
        entry && (
          <DocumentCard
            entry={entry}
            place={`PDF ${shelf.index + 1} dari ${shelf.library.length}`}
          />
        )
      )
    case 'documentFailed':
      return (
        <>
          <p className="text-3xl font-semibold">{entry?.title}</p>
          <Hint>PDF ini tidak bisa dibuka. Coba lagi atau pilih dokumen lain.</Hint>
        </>
      )
    // The reader fills the screen instead.
    case 'document':
    case 'documentMenu':
    case 'documentMore':
    case 'documentZoom':
      return null
    case 'videoSearching':
      return (
        <>
          <p className="max-w-2xl text-2xl text-muted">{videos.query}</p>
          <EyeMark />
          <Hint>Mencari video</Hint>
        </>
      )
    case 'videoResults':
    case 'videoMenu':
      return (
        video && (
          <VideoCard
            video={video}
            place={`Video ${videos.index + 1} dari ${videos.results.length}`}
          />
        )
      )
    case 'noVideos':
      return (
        <>
          <Draft text={videos.query} />
          <Hint>Video tidak ditemukan.</Hint>
        </>
      )
    case 'videoSearchFailed':
      return (
        <>
          <Draft text={videos.query} />
          <Hint>Pencarian video tidak berhasil. Periksa internet dan kunci YouTube.</Hint>
        </>
      )
    case 'playFailed':
      return (
        <>
          <p className="line-clamp-3 max-w-3xl text-3xl font-semibold">
            {openedVideo(videos)?.title}
          </p>
          <Hint>{failureText[videos.failure]}</Hint>
        </>
      )
    case 'player':
      return null
    case 'pausing':
      return <Hint>Menjeda video</Hint>
    case 'pauseFailed':
      return <Hint>Video belum terjeda.</Hint>
    case 'playBlocked':
      return (
        <Hint>
          Browser menahan suara. Putar tanpa suara, atau minta pendamping mengeklik video.
        </Hint>
      )
    case 'controls':
    case 'seek':
      return <Timeline videos={videos} />
    case 'jump':
      return <Timeline videos={videos} range={jumpRange(videos)} />
    case 'rest':
    case 'restMenu':
      return (
        <>
          <p className="text-3xl font-semibold">Istirahat</p>
          <Hint>Lirikan biasa tidak melakukan apa pun. Kamu bebas melihat ke mana saja.</Hint>
        </>
      )
  }
}

function Suggestion({ session }: { session: Session }) {
  if (!session.tidy) return null
  const { sentences, index } = session.tidy
  return (
    <>
      <Hint>Draf: {draftText(session)}</Hint>
      {/* Smaller than a draft, so the whole sentence is visible before it is accepted. */}
      <p
        key={index}
        className="max-w-3xl animate-appear text-3xl leading-snug font-bold wrap-break-word motion-reduce:animate-none"
      >
        {sentences[index]}
      </p>
      <Hint>
        Usulan {index + 1} dari {sentences.length}. Belum dikirim sebagai pertanyaan.
      </Hint>
    </>
  )
}

function Answer({ session }: { session: Session }) {
  const pages = replyPages(session)
  const { reply, page } = session
  const isLastPage = page >= pages.length - 1
  const { block } = pages[page]
  const isChoice = block.type === 'choices' || block.type === 'clarify'
  return (
    <article className={`grid w-full max-w-3xl gap-6 ${isChoice ? 'text-center' : 'text-left'}`}>
      {page === 0 && <p className="text-lg text-muted">{reply?.question}</p>}
      <div key={page} className="grid animate-appear gap-6 motion-reduce:animate-none">
        <AnswerPage page={pages[page]} />
      </div>
      <SourceLabel source={block.source} />
      <Hint>
        {reply?.status === 'streaming'
          ? `Bagian ${page + 1}, jawaban masih disusun`
          : `Bagian ${page + 1} dari ${pages.length}`}
        {page === 0 &&
          pages.length > 1 &&
          !offersGlances(block) &&
          '. Tahan lirikan ke kanan untuk lanjut'}
        {isLastPage && reply?.status === 'failed' && '. Jawaban terputus'}
        {isLastPage && reply?.status === 'stopped' && '. Dihentikan'}
      </Hint>
    </article>
  )
}

function SharedVideos({ session }: { session: Session }) {
  if (sharedVideos(session).length === 0) return null
  return <Hint>Judul video dari pencarianmu ikut dikirim ke model AI.</Hint>
}

function SourceLabel({ source }: { source: Source | undefined }) {
  if (source === undefined) return null
  if (typeof source === 'number') return <p className="text-lg font-bold">PDF · hlm. {source}</p>
  if (typeof source === 'object')
    return <p className="text-lg font-bold wrap-anywhere">Web · {source.site}</p>
  return (
    <p className="text-lg font-bold">
      {source === 'general'
        ? 'Pengetahuan umum, tanpa sumber'
        : 'Belum terbukti. Kutipannya tidak ditemukan di sumber'}
    </p>
  )
}

function WebSourceCard({ session }: { session: Session }) {
  const source = webSourceOf(session)
  if (!source) return null
  return (
    <article className="grid w-full max-w-3xl gap-5 text-left">
      <p className="text-lg font-bold wrap-anywhere">Web · {source.site}</p>
      <h2 className="line-clamp-2 text-3xl leading-snug font-bold text-balance">{source.title}</h2>
      <blockquote className="line-clamp-5 text-2xl leading-relaxed">“{source.quote}”</blockquote>
      <p className="line-clamp-2 text-lg text-muted wrap-anywhere">{source.url}</p>
    </article>
  )
}

function Draft({
  text,
  openWord = '',
  hasCaret = false,
}: {
  text: string
  openWord?: string
  hasCaret?: boolean
}) {
  return (
    // Long drafts keep their newest lines in view.
    <div className="flex max-h-[45dvh] w-full max-w-3xl flex-col justify-end overflow-hidden">
      <p className="text-4xl leading-snug font-bold wrap-break-word sm:text-5xl sm:leading-snug">
        {text}{' '}
        {openWord && (
          <span className="text-action underline decoration-4 underline-offset-8">{openWord}</span>
        )}
        {hasCaret && <span aria-hidden="true" className="ml-1 border-l-4 border-ink" />}
      </p>
    </div>
  )
}

function Hint({ children }: { children: React.ReactNode }) {
  return <p className="text-xl text-muted">{children}</p>
}

// Near the center, where the eyes return, instead of at the edge they are leaving.
export function armedLabel(
  options: Options,
  progress: { direction: 'left' | 'up' | 'right'; armed: 'none' | 'short' | 'long' } | undefined,
) {
  if (!progress || progress.armed === 'none') return ''
  const label = options[progress.armed][progress.direction]?.label
  return label ? `${label} siap. Lihat ke tengah.` : ''
}
