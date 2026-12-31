import { playedShare, timeText, type Range, type Videos } from './videos'

export function Timeline({ videos, range }: { videos: Videos; range?: Range }) {
  const share = (seconds: number) => `${(seconds / videos.duration) * 100}%`
  return (
    <div className="grid w-full max-w-xl justify-items-center gap-3">
      <p className="text-2xl font-bold tabular-nums">
        {videos.status === 'ended' ? 'Selesai' : 'Dijeda'} · {timeText(videos.seconds)} dari{' '}
        {timeText(videos.duration)}
      </p>
      <div
        aria-hidden="true"
        className="relative h-2.5 w-full overflow-hidden rounded-full bg-line"
      >
        <div
          className="h-full w-(--played) rounded-full bg-right transition-[width] duration-150 motion-reduce:transition-none"
          style={{ '--played': `${playedShare(videos) * 100}%` } as React.CSSProperties}
        />
        {/* The part being split, each third in the colour of the direction that picks it. */}
        {range && videos.duration > 0 && (
          <span
            className="absolute inset-y-0 flex gap-0.5"
            style={{ left: share(range[0]), width: share(range[1] - range[0]) }}
          >
            <span className="flex-1 bg-(--color-left)" />
            <span className="flex-1 bg-(--color-up)" />
            <span className="flex-1 bg-(--color-right)" />
          </span>
        )}
      </div>
    </div>
  )
}
