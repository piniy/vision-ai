import { useEffect, type Dispatch } from 'react'
import { ask } from '../chat/ask'
import { positionOf } from '../documents/shelf'
import { sharedVideos, type Action, type Session } from './session'

// Streams the open question. Stopping, editing or asking again aborts the previous request.
export function useAnswer(session: Session, dispatch: Dispatch<Action>) {
  const { reply, turns } = session
  const isStreaming = reply?.status === 'streaming'
  const id = reply?.id

  useEffect(() => {
    if (!isStreaming || id === undefined || !reply) return
    const controller = new AbortController()
    ask(
      { question: reply.question, turns },
      controller.signal,
      (block) => dispatch({ type: 'received', id, block }),
      answerTarget(session),
    ).then(
      () => dispatch({ type: 'finished', id }),
      () => {
        if (!controller.signal.aborted) dispatch({ type: 'broken', id })
      },
    )
    return () => controller.abort()
    // The question, history, videos and open page are fixed for the lifetime of one reply id.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isStreaming, dispatch])
}

function answerTarget(session: Session) {
  const { reply, documentId, shelf } = session
  if (reply?.isWeb) return { url: '/api/search' }
  if (!documentId) return { url: '/api/chat', videos: sharedVideos(session) }
  return { url: `/api/documents/${documentId}/ask`, page: positionOf(shelf).page + 1 }
}
