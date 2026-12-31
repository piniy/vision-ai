export type Video = {
  id: string
  title: string
  channel: string
  // Null when YouTube reports no length, as for live streams.
  seconds: number | null
  thumbnail: string
}
export type PlayerStatus = 'loading' | 'playing' | 'paused' | 'ended'
export type Failure = 'embedding' | 'missing' | 'other'
// The player runs each command once. A new id makes the same command run again.
export type PlayerCommand = { id: number } & (
  { type: 'play' | 'playMuted' | 'pause' } | { type: 'seek'; seconds: number }
)
export type Range = [from: number, to: number]
export type Videos = {
  // Only the search with this id may deliver results.
  searchId: number
  query: string
  results: Video[]
  index: number
  // The last video that was played. A new search leaves it alone, so it can be resumed.
  opened: Video | null
  // The same video when it came from an answer, so the way back leads there.
  suggested: Video | null
  status: PlayerStatus
  seconds: number
  duration: number
  command: PlayerCommand | null
  // The parts of the timeline chosen while jumping, the narrowest last.
  jumps: Range[]
  failure: Failure
}
export type VideoScreen =
  | 'videoSearching'
  | 'videoResults'
  | 'videoMenu'
  | 'noVideos'
  | 'videoSearchFailed'
  // Watching. Only a long hold does anything.
  | 'player'
  // Waiting for the player to confirm the pause.
  | 'pausing'
  | 'pauseFailed'
  | 'controls'
  | 'seek'
  | 'jump'
  | 'playBlocked'
  | 'playFailed'
export type VideoAction =
  | { type: 'searchVideos'; query: string }
  | { type: 'videosFound'; id: number; results: Video[] }
  | { type: 'videosFailed'; id: number }
  | { type: 'browseVideos'; by: 1 | -1 }
  | { type: 'openVideo'; suggested?: Video | null }
  | { type: 'resumeVideo' }
  | { type: 'play' }
  | { type: 'playMuted' }
  | { type: 'pause' }
  | { type: 'pauseTimedOut' }
  | { type: 'seekBy'; seconds: number }
  | { type: 'startJump' }
  | { type: 'jump'; part: number }
  | { type: 'jumpBack' }
  | { type: 'playerChanged'; status: PlayerStatus; seconds: number; duration: number }
  | { type: 'playerBlocked' }
  | { type: 'playerFailed'; failure: Failure }

export const maxVideoQueryChars = 200
export const emptyVideos: Videos = {
  searchId: 0,
  query: '',
  results: [],
  index: 0,
  opened: null,
  suggested: null,
  status: 'loading',
  seconds: 0,
  duration: 0,
  command: null,
  jumps: [],
  failure: 'other',
}
// The player stays loaded on these screens, so pausing never loses the place.
export const playerScreens = [
  'player',
  'pausing',
  'pauseFailed',
  'controls',
  'seek',
  'jump',
  'playBlocked',
]

// A part this short is quicker to finish with the ten second steps.
const fineSeconds = 40

export function jumpRange({ jumps, duration }: Videos): Range {
  return jumps.at(-1) ?? [0, duration]
}

export function jumpParts(videos: Videos): Range[] {
  const [from, to] = jumpRange(videos)
  const width = (to - from) / 3
  return [0, 1, 2].map((part) => [from + part * width, from + (part + 1) * width])
}

export function currentVideo({ results, index }: Videos): Video | undefined {
  return results[index]
}

// Where the last video goes on. A finished one starts over.
export function resumeSeconds({ seconds, duration }: Videos) {
  return seconds < duration - 1 ? seconds : 0
}

export function playedShare({ seconds, duration }: Videos) {
  return duration > 0 ? Math.min(1, Math.max(0, seconds / duration)) : 0
}

// Null when the step would not move, so the option can be switched off at both ends.
export function seekTarget({ seconds, duration }: Videos, by: number): number | null {
  const target = Math.min(duration, Math.max(0, seconds + by))
  return Math.abs(target - seconds) < 1 ? null : target
}

export function reduceVideos<Screen extends string>(
  videos: Videos,
  screen: Screen,
  action: VideoAction,
): { videos: Videos; screen: Screen | VideoScreen } {
  switch (action.type) {
    case 'searchVideos': {
      const { query } = action
      const searchId = videos.searchId + 1
      return {
        videos: { ...videos, searchId, query, results: [], index: 0, suggested: null },
        screen: 'videoSearching',
      }
    }
    case 'videosFound':
    case 'videosFailed': {
      // Cancelled and replaced searches may still answer.
      if (screen !== 'videoSearching' || action.id !== videos.searchId) return { videos, screen }
      if (action.type === 'videosFailed') return { videos, screen: 'videoSearchFailed' }
      const { results } = action
      return {
        videos: { ...videos, results },
        screen: results.length > 0 ? 'videoResults' : 'noVideos',
      }
    }
    case 'browseVideos': {
      const index = videos.index + action.by
      return { videos: videos.results[index] ? { ...videos, index } : videos, screen }
    }
    case 'openVideo': {
      const suggested = action.suggested ?? null
      const opened = suggested ?? currentVideo(videos)
      if (!opened) return { videos, screen }
      const isSame = opened.id === videos.opened?.id
      return {
        videos: {
          ...videos,
          opened,
          suggested,
          status: 'loading',
          seconds: isSame ? resumeSeconds(videos) : 0,
          duration: isSame ? videos.duration : (opened.seconds ?? 0),
          command: null,
        },
        screen: 'player',
      }
    }
    case 'resumeVideo': {
      if (!videos.opened) return { videos, screen }
      const seconds = resumeSeconds(videos)
      return { videos: { ...videos, status: 'paused', seconds }, screen: 'controls' }
    }
    case 'play':
    case 'playMuted':
      // Until the player reports back, a pause must wait for its confirmation again.
      return {
        videos: { ...command(videos, { type: action.type }), status: 'loading' },
        screen: 'player',
      }
    case 'pause':
      // A video that already stopped sends no new confirmation.
      if (videos.status === 'paused' || videos.status === 'ended')
        return { videos, screen: 'controls' }
      return { videos: command(videos, { type: 'pause' }), screen: 'pausing' }
    case 'pauseTimedOut':
      return { videos, screen: screen === 'pausing' ? 'pauseFailed' : screen }
    case 'seekBy': {
      const seconds = seekTarget(videos, action.seconds)
      if (seconds === null) return { videos, screen }
      const next = command(videos, { type: 'seek', seconds })
      return { videos: { ...next, status: 'paused', seconds }, screen }
    }
    case 'startJump':
      return { videos: { ...videos, jumps: [] }, screen: 'jump' }
    case 'jump': {
      const range = jumpParts(videos)[action.part]
      const [seconds, to] = range
      const next = command(videos, { type: 'seek', seconds })
      return {
        videos: { ...next, status: 'paused', seconds, jumps: [...videos.jumps, range] },
        screen: to - seconds < fineSeconds ? 'seek' : 'jump',
      }
    }
    case 'jumpBack':
      return { videos: { ...videos, jumps: videos.jumps.slice(0, -1) }, screen }
    case 'playerChanged':
      return followPlayer(videos, screen, action)
    case 'playerBlocked':
      return { videos, screen: isPlayerScreen(screen) ? 'playBlocked' : screen }
    case 'playerFailed':
      return isPlayerScreen(screen)
        ? { videos: { ...videos, failure: action.failure }, screen: 'playFailed' }
        : { videos, screen }
  }
}

// The screen follows what the player really does, also when a companion clicks inside it.
function followPlayer<Screen extends string>(
  videos: Videos,
  screen: Screen,
  { status, seconds, duration }: Extract<VideoAction, { type: 'playerChanged' }>,
): { videos: Videos; screen: Screen | VideoScreen } {
  if (!isPlayerScreen(screen)) return { videos, screen }
  // While choosing a time, the target on screen is newer than what the player reports.
  const isAiming = screen === 'seek' || screen === 'jump'
  const isChoosing = isAiming && status !== 'playing'
  const next = { ...videos, status, duration, seconds: isChoosing ? videos.seconds : seconds }
  if (status === 'playing')
    return { videos: next, screen: screen === 'pausing' ? screen : 'player' }
  const hasStopped = status === 'paused' || status === 'ended'
  return { videos: next, screen: hasStopped && !isAiming ? 'controls' : screen }
}

function isPlayerScreen(screen: string) {
  return playerScreens.includes(screen)
}

function command(
  videos: Videos,
  next: { type: 'play' | 'playMuted' | 'pause' } | { type: 'seek'; seconds: number },
): Videos {
  return { ...videos, command: { ...next, id: (videos.command?.id ?? 0) + 1 } }
}

export function timeText(seconds: number) {
  const total = Math.floor(seconds)
  const parts = [Math.floor(total / 60) % 60, total % 60]
  const hours = Math.floor(total / 3_600)
  const text = parts.map((part) => String(part).padStart(2, '0')).join(':')
  return hours > 0 ? `${hours}:${text}` : text.replace(/^0/, '')
}
