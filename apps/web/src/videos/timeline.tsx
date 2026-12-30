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
        {/* The part being split, with the two cuts that make its thirds. */}
        {range && videos.duration > 0 && (
          <span
            className="absolute inset-y-0 border-2 border-ink bg-[linear-gradient(90deg,transparent_calc(33.33%-1px),var(--color-ink)_33.33%,transparent_calc(33.33%+1px),transparent_calc(66.66%-1px),var(--color-ink)_66.66%,transparent_calc(66.66%+1px))]"
            style={{ left: share(range[0]), width: share(range[1] - range[0]) }}
          />
        )}
      </div>
    </div>
  )
}
