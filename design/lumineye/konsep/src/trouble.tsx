import {
  CloudOff,
  FileWarning,
  MessageCircleX,
  SearchX,
  VideoOff,
  VolumeX,
  WandSparkles,
  type LucideIcon,
} from 'lucide-react'
import { Asked, Draft } from './center'
import type { Fallible, Session } from './screens'

// What happened, then what is safe or can be done. Never red: nothing is lost and nobody is blamed.
const sent: Fallible[] = ['waiting', 'web', 'searching', 'noVideos']
const troubles: Record<Fallible, [LucideIcon, string, string]> = {
  waiting: [MessageCircleX, 'Jawaban tidak didapat', 'Pertanyaanmu tersimpan. Model AI mungkin belum berjalan.'],
  web: [CloudOff, 'Web tidak bisa dicari', 'Pertanyaanmu tersimpan. Periksa sambungan internet.'],
  tidying: [WandSparkles, 'Usulan tidak didapat', 'Kalimatmu tidak berubah. Model AI mungkin belum berjalan.'],
  speaking: [VolumeX, 'Suara tidak bisa dibuat', 'Kalimatmu masih ada.'],
  noSuggestion: [WandSparkles, 'Tidak ada usulan lain', 'Kalimatmu tidak berubah.'],
  pdfOpening: [FileWarning, 'PDF tidak bisa dibuka', 'Coba lagi, atau pilih PDF lain dari daftar.'],
  noVideos: [SearchX, 'Video tidak ditemukan', 'Coba kata yang lebih umum.'],
  searching: [CloudOff, 'Pencarian video gagal', 'Kata carianmu tersimpan. Periksa sambungan internet.'],
  playBlocked: [VolumeX, 'Suara ditahan browser', 'Putar tanpa suara dulu, atau minta pendamping mengeklik layar.'],
  playerOpening: [VideoOff, 'Video ini tidak bisa diputar', 'Pemiliknya tidak mengizinkan. Hasil lain masih ada.'],
}

export function Trouble({ session }: { session: Session }) {
  const [Icon, title, advice] = troubles[session.failed]
  return (
    <div role="alert" className="grid justify-items-center gap-4">
      <Icon aria-hidden="true" className="size-14 text-muted" strokeWidth={1.5} />
      <h2 className="text-4xl font-semibold text-balance">{title}</h2>
      {/* Seeing the text proves that it is still there. */}
      {sent.includes(session.failed) ? (
        <Asked text={session.asked} />
      ) : (
        !session.failed.startsWith('p') && <Draft session={session} />
      )}
      <p className="max-w-lg text-2xl leading-snug text-balance text-muted">{advice}</p>
    </div>
  )
}
