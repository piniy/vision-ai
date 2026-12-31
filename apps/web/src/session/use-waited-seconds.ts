import { useEffect, useState } from 'react'
import { waitedStepSeconds } from './answer-status'

// Seconds since this request began, in steps. It counts on while a menu or the panel is open.
export function useWaitedSeconds(id: number | undefined, isWaiting: boolean) {
  const [waited, setWaited] = useState({ id, seconds: 0 })
  useEffect(() => {
    if (!isWaiting) return
    const startedAtMs = performance.now()
    const timer = setInterval(() => {
      const steps = Math.round((performance.now() - startedAtMs) / 1_000 / waitedStepSeconds)
      setWaited({ id, seconds: steps * waitedStepSeconds })
    }, waitedStepSeconds * 1_000)
    return () => clearInterval(timer)
  }, [id, isWaiting])
  return waited.id === id ? waited.seconds : 0
}
