import {
  BadgeQuestionMark,
  CloudOff,
  FileText,
  FileWarning,
  Globe,
  MessageCircleX,
  SearchX,
  Sparkles,
  VideoOff,
  VolumeX,
  WandSparkles,
} from 'lucide-react'
import type { Source } from '../chat/blocks'
import { groupLabels, subgroupLabel } from '../keyboard/letter-groups'
import { DocumentCard } from '../documents/reader'
import { currentDocument } from '../documents/shelf'
import { VideoCard } from '../videos/video-card'
import { Timeline } from '../videos/timeline'
import { currentVideo, jumpRange, type Failure } from '../videos/videos'
import { AnswerPage } from './answer-page'
import type { Options } from './options'
import { Iris } from './progress-marks'
import { draftText, lastAnswer, replyPages, sharedVideos, webSourceOf, type Session } from './session'
import { Trouble } from './trouble'

const failureText: Record<Failure, string> = {
  embedding: 'Pemilik video tidak mengizinkan pemutaran di sini. Pilih video lain.',
  missing: 'Video ini sudah dihapus atau dibuat pribadi. Pilih video lain.',
  other: 'Periksa internet lalu coba lagi.',
}

export function ScreenContent({
  session,
  candidates,
  waiting,
}: {
  session: Session
  candidates: readonly string[]
  // What the open question is waiting for.
  waiting: string
}) {
  const { screen, path, reply, shelf, videos } = session
  const video = currentVideo(videos)
  const entry = currentDocument(shelf)
  const about = session.documentId && entry && <Hint>Tentang PDF: {entry.title}</Hint>

  switch (screen) {
    case 'type': {
      const word = candidates.at(0)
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
    case 'reviewMenu':
      return (
        <>
          {about}
          <Hint>
            {session.isSpeech
              ? 'Bacakan kalimat ini?'
              : session.documentId
                ? 'Kirim pertanyaan ini?'
                : 'Tanya AI, atau cari videonya?'}
          </Hint>
          <Draft text={draftText(session)} />
          {session.documentId && <Hint>Teks dari PDF ini ikut dikirim ke model AI.</Hint>}
          {!session.documentId && !session.isSpeech && (
            <Hint>Cari video mengirim teks ini ke YouTube.</Hint>
          )}
          <SharedVideos session={session} />
        </>
      )
    case 'speaking':
    case 'spoken':
      return (
        <>
          <Draft text={draftText(session)} />
          <Hint>{screen === 'speaking' ? 'Membacakan' : 'Sudah dibacakan'}</Hint>
        </>
      )
    case 'speechFailed':
      return (
        <Trouble
          icon={VolumeX}
          title="Suara tidak bisa dibuat"
          advice="Kalimatmu masih ada. Periksa apakah model suara sudah terpasang."
        >
          {draftText(session)}
        </Trouble>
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
          <Iris />
          <Question>{draftText(session)}</Question>
          <Hint>Menyusun kalimat</Hint>
        </>
      )
    case 'suggestions':
      return <Suggestion session={session} />
    case 'noSuggestion':
      return (
        <Trouble
          icon={WandSparkles}
          title={session.tidy?.hasFailed ? 'Usulan tidak didapat' : 'Tidak ada usulan lain'}
          advice={
            session.tidy?.hasFailed
              ? 'Kalimatmu tidak berubah. Periksa apakah model AI sedang berjalan.'
              : 'Kalimatmu tidak berubah.'
          }
        >
          {draftText(session)}
        </Trouble>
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
          <Iris />
          <Question>{reply?.question}</Question>
          <Hint>{waiting}</Hint>
        </>
      )
    case 'reading':
    case 'readingMenu':
      return <Answer session={session} />
    case 'failed':
      return reply?.isWeb ? (
        <Trouble
          icon={CloudOff}
          title="Web tidak bisa dicari"
          advice="Pertanyaanmu tersimpan. Periksa internet, kunci Tavily dan model AI."
        >
          {reply.question}
        </Trouble>
      ) : (
        <Trouble
          icon={MessageCircleX}
          title="Jawaban tidak didapat"
          advice="Pertanyaanmu tersimpan. Periksa apakah model AI sedang berjalan."
        >
          {reply?.question}
        </Trouble>
      )
    case 'panel':
      return <p className="text-3xl font-semibold">Panel kontrol</p>
    case 'settings':
      return <p className="text-3xl font-semibold">Setting</p>
    case 'sensitivity':
      return <p className="text-3xl font-semibold">Sensitivitas tatapan</p>
    case 'calibration':
      return <p className="text-3xl font-semibold">Kalibrasi</p>
    case 'trial':
      return (
        <>
          <p className="text-3xl font-semibold">Coba sensitivitas ini</p>
          <Hint>Lirik salah satu tombol. Kembali sendiri setelah 10 detik.</Hint>
        </>
      )
    case 'trialConfirm':
      return (
        <>
          <p className="text-3xl font-semibold">Pakai sensitivitas ini?</p>
          <Hint>Konfirmasi ini memakai sensitivitas lama.</Hint>
        </>
      )
    case 'words':
      return (
        <>
          <Draft text={session.words.join(' ')} openWord={session.open} />
          <Hint>Saran lain</Hint>
        </>
      )
    case 'digits':
      return (
        <>
          <Draft text={session.words.join(' ')} openWord={session.open} hasCaret />
          <Hint>Angka</Hint>
        </>
      )
    case 'menu':
      return <Hint>Menu</Hint>
    case 'quick':
      return (
        <>
          <p className="text-3xl font-semibold">Akses cepat</p>
          <Hint>
            {videos.opened || shelf.opened || lastAnswer(session)
              ? 'Lanjutkan yang terakhir dibuka'
              : 'Belum ada yang dibuka'}
          </Hint>
        </>
      )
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
        <Trouble
          icon={FileWarning}
          title="PDF tidak bisa dibuka"
          advice="Coba lagi, atau pilih PDF lain dari daftar."
        >
          {entry?.title}
        </Trouble>
      )
    // The reader fills the screen instead.
    case 'document':
    case 'documentMenu':
    case 'documentZoom':
      return null
    case 'videoSearching':
      return (
        <>
          <Iris />
          <Question>{videos.query}</Question>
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
        <Trouble icon={SearchX} title="Video tidak ditemukan" advice="Coba kata yang lebih umum.">
          {videos.query}
        </Trouble>
      )
    case 'videoSearchFailed':
      return (
        <Trouble
          icon={CloudOff}
          title="Pencarian video gagal"
          advice="Kata carianmu tersimpan. Periksa internet dan kunci YouTube."
        >
          {videos.query}
        </Trouble>
      )
    case 'playFailed':
      return (
        <Trouble
          icon={VideoOff}
          title="Video tidak bisa diputar"
          advice={failureText[videos.failure]}
        >
          {videos.opened?.title}
        </Trouble>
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

// One finished part at a time. Text that is being read never moves or grows.
function Answer({ session }: { session: Session }) {
  const { reply, page } = session
  const current = replyPages(session)[page]
  const { block } = current
  const isChoice = block.type === 'choices' || block.type === 'clarify'
  return (
    <article className={`grid w-full max-w-3xl gap-6 ${isChoice ? 'text-center' : 'text-start'}`}>
      {page === 0 && <p className="text-xl text-muted first-letter:uppercase">{reply?.question}</p>}
      <div key={page} className="grid animate-appear gap-6 motion-reduce:animate-none">
        <AnswerPage page={current} />
        <SourceLabel source={block.source} />
      </div>
    </article>
  )
}

function SharedVideos({ session }: { session: Session }) {
  if (sharedVideos(session).length === 0) return null
  return <Hint>Judul video dari pencarianmu ikut dikirim ke model AI.</Hint>
}

function SourceLabel({ source }: { source: Source | undefined }) {
  if (source === undefined) return null
  let Icon = Sparkles
  let label = 'Pengetahuan umum AI, tanpa sumber'
  if (source === 'unverified') {
    Icon = BadgeQuestionMark
    label = 'Belum terbukti, kutipannya tidak ditemukan'
  } else if (typeof source === 'number') {
    Icon = FileText
    label = `PDF, halaman ${source}`
  } else if (typeof source === 'object') {
    Icon = Globe
    label = `Web, ${source.site}`
  }
  return (
    <p
      className={`flex items-center gap-2.5 text-lg wrap-anywhere ${source === 'unverified' ? 'font-bold text-up' : 'text-muted'}`}
    >
      <Icon aria-hidden="true" className="size-5 shrink-0" />
      {label}
    </p>
  )
}

function WebSourceCard({ session }: { session: Session }) {
  const source = webSourceOf(session)
  if (!source) return null
  return (
    <article className="grid w-full max-w-3xl gap-5 text-start">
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

// What is being worked on, quieter than a draft that can still change.
function Question({ children }: { children: React.ReactNode }) {
  return (
    <p className="line-clamp-3 max-w-2xl text-3xl leading-snug font-semibold text-muted wrap-anywhere">
      {children}
    </p>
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
