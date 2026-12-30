import Image from 'next/image'
import { timeText, type Video } from './videos'

export function VideoCard({
  video,
  place,
  reason,
}: {
  video: Video
  place: string
  // Why the AI picked this video. Search results have none.
  reason?: string
}) {
  return (
    <article className="grid w-full max-w-xl justify-items-center gap-2 overflow-hidden rounded-3xl bg-surface pb-4 text-center">
      <Image
        key={video.id}
        src={video.thumbnail}
        alt=""
        width={360}
        height={270}
        // Served by YouTube as is, without a copy on this server.
        unoptimized
        loading="eager"
        className="aspect-video h-auto max-h-[30dvh] w-full animate-appear bg-line object-cover motion-reduce:animate-none"
      />
      <div className="grid gap-1 px-5">
        <h2 className="line-clamp-2 text-2xl leading-snug font-bold wrap-anywhere">
          {video.title}
        </h2>
        <p className="text-xl text-muted">
          {video.channel}
          {video.seconds !== null && ` · ${timeText(video.seconds)}`}
        </p>
        {reason && <p className="line-clamp-2 text-xl leading-snug">{reason}</p>}
        <p className="text-lg font-bold text-muted">{place}</p>
        <p className="text-base text-muted">
          Hasil dari YouTube.{' '}
          <a className="underline" href="https://www.youtube.com/t/terms" target="_blank">
            Ketentuan
          </a>{' '}
          dan{' '}
          <a className="underline" href="https://policies.google.com/privacy" target="_blank">
            privasi
          </a>
        </p>
      </div>
    </article>
  )
}
