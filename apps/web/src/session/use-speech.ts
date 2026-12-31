import { useEffect, type Dispatch } from 'react'
import { draftText, shownScreen, type Action, type Session } from './session'

// Plays the reviewed sentence. Leaving the speaking screen stops the request and the sound.
export function useSpeech(session: Session, dispatch: Dispatch<Action>) {
  const isSpeaking = shownScreen(session) === 'speaking'
  const id = session.speech
  const text = draftText(session)

  useEffect(() => {
    if (!isSpeaking) return
    const controller = new AbortController()
    const audio = new Audio()
    const fail = () => {
      if (!controller.signal.aborted) dispatch({ type: 'speechFailed', id })
    }
    async function play() {
      const response = await fetch('/api/speak', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text }),
        signal: controller.signal,
      })
      if (!response.ok) throw new Error(`speak ${response.status}`)
      const url = URL.createObjectURL(await response.blob())
      controller.signal.addEventListener('abort', () => URL.revokeObjectURL(url))
      if (controller.signal.aborted) return URL.revokeObjectURL(url)
      audio.src = url
      audio.onended = () => dispatch({ type: 'spoken', id })
      audio.onerror = fail
      await audio.play()
    }
    play().catch(fail)
    return () => {
      controller.abort()
      audio.pause()
    }
  }, [isSpeaking, id, text, dispatch])
}
