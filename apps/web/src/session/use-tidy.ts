import { useEffect, type Dispatch } from 'react'
import { tidy } from '../chat/tidy'
import { draftText, shownScreen, type Action, type Session } from './session'

// Leaving the waiting screen aborts the request, so a cancelled draft gets no suggestions.
export function useTidy(session: Session, dispatch: Dispatch<Action>) {
  const isTidying = shownScreen(session) === 'tidying'
  const id = session.tidy?.id
  const draft = draftText(session)

  useEffect(() => {
    if (!isTidying || id === undefined) return
    const controller = new AbortController()
    tidy(draft, controller.signal).then(
      (sentences) => dispatch({ type: 'tidied', id, sentences }),
      () => {
        if (!controller.signal.aborted) dispatch({ type: 'tidyFailed', id })
      },
    )
    return () => controller.abort()
  }, [isTidying, id, draft, dispatch])
}
