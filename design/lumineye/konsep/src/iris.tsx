import { motion } from 'motion/react'

// The one loading sign. It waits 0.3 s, so quick work never flashes it.
// Slow on purpose: it sits where the eyes rest.
export function Iris({ className = 'size-12' }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={`text-ink ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ duration: 0.25, delay: 0.3 }}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    >
      <circle cx="24" cy="24" r="20" opacity="0.15" />
      <circle className="iris-light" cx="24" cy="24" r="20" pathLength="100" strokeDasharray="22 78" />
    </motion.svg>
  )
}

// Where the reader is. A pulsing last mark means more is still being written.
export function Parts({ total, at, isGrowing }: { total: number; at: number; isGrowing?: boolean }) {
  return (
    <span aria-hidden="true" className="flex items-center gap-1.5">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-1.5 w-7 rounded-full transition-colors duration-200 ${i === at ? 'bg-ink' : 'bg-ink/20'}`}
        />
      ))}
      {isGrowing && <span className="breathe h-1.5 w-7 rounded-full bg-ink/40" />}
    </span>
  )
}
