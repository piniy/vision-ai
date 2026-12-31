// A sample picture that changes with time, so moving through a video is visible.
// phase: 0 is new, 0.5 is full, 1 is new again.
export function Moon({ phase, className }: { phase: number; className?: string }) {
  const isWaning = phase > 0.5
  const turn = Math.cos(2 * Math.PI * (isWaning ? 1 - phase : phase))
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true" className={className}>
      <circle r="46" fill="#2a3650" />
      <path
        transform={isWaning ? 'scale(-1 1)' : undefined}
        d={`M0 -46A46 46 0 0 1 0 46A${Math.abs(turn) * 46} 46 0 0 ${turn > 0 ? 0 : 1} 0 -46`}
        fill="#f3ead2"
      />
    </svg>
  )
}

export function Scene({ share, isDim }: { share: number; isDim?: boolean }) {
  return (
    <div
      className="grid h-full w-full place-items-center rounded-2xl bg-linear-to-b from-[#0b1220] to-[#1c2a48]"
    >
      <Moon phase={0.08 + share * 0.84} className={`h-[58%] transition-opacity duration-300 ${isDim ? 'opacity-30' : ''}`} />
    </div>
  )
}
