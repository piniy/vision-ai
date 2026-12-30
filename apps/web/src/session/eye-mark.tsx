// Shown while waiting. It rehearses the three glances and holds still when motion is reduced.
export function EyeMark() {
  return (
    <svg viewBox="0 0 96 56" aria-hidden="true" className="w-36 text-action">
      <path
        d="M4 28C18 10 32 4 48 4s30 6 44 24C78 46 64 52 48 52S18 46 4 28Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle
        cx="48"
        cy="28"
        r="12"
        fill="currentColor"
        className="animate-look motion-reduce:animate-none"
      />
    </svg>
  )
}
