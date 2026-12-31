// The one loading sign: light circles the point where the eyes rest. It appears after 0.3 s, so
// quick work never flashes it.
export function Iris() {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="size-16 animate-appear-late"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    >
      <circle cx="24" cy="24" r="20" className="opacity-15" />
      <circle
        cx="24"
        cy="24"
        r="20"
        pathLength="100"
        strokeDasharray="22 78"
        className="origin-center animate-orbit motion-reduce:animate-breathe"
      />
      <circle cx="24" cy="24" r="5" fill="currentColor" stroke="none" />
    </svg>
  )
}

// Where the reader is. A breathing last mark means more is still being written.
export function PageMarks({
  count,
  page,
  isGrowing,
}: {
  count: number
  page: number
  isGrowing: boolean
}) {
  return (
    <span aria-hidden="true" className="flex flex-wrap items-center gap-1.5">
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className={`h-1.5 w-7 rounded-full ${index === page ? 'bg-ink' : 'bg-frame/40'}`}
        />
      ))}
      {isGrowing && <span className="h-1.5 w-7 animate-breathe rounded-full bg-frame" />}
    </span>
  )
}
