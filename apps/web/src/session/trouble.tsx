import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

// What happened, the text that is still there, then what can be done. Never red: nothing is lost.
export function Trouble({
  icon: Icon,
  title,
  children,
  advice,
}: {
  icon: LucideIcon
  title: string
  // The person's own text. Seeing it proves that it was kept.
  children?: ReactNode
  advice: string
}) {
  return (
    <div role="alert" className="grid justify-items-center gap-4">
      <Icon aria-hidden="true" className="size-14 text-muted" strokeWidth={1.5} />
      <h2 className="text-4xl font-semibold text-balance">{title}</h2>
      {children && (
        <p className="line-clamp-3 max-w-2xl text-2xl font-semibold text-muted wrap-anywhere">
          {children}
        </p>
      )}
      <p className="max-w-xl text-2xl leading-snug text-balance text-muted">{advice}</p>
    </div>
  )
}
