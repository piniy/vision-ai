import { z } from 'zod'
import { videoSchema } from '../videos/youtube.ts'

export const maxTextChars = 8_000
export const maxTurns = 6
export const maxSharedVideos = 5

export const chatRequestSchema = z.object({
  question: z.string().trim().min(1).max(1_000),
  turns: z
    .array(z.object({ question: z.string().max(1_000), answer: z.string().max(maxTextChars) }))
    .max(maxTurns),
})
// The chat can also show the videos that the user has already found.
export const chatQuestionSchema = chatRequestSchema.extend({
  videos: z.array(videoSchema).max(maxSharedVideos).default([]),
})
export type ChatRequest = z.infer<typeof chatRequestSchema>
export type Turn = ChatRequest['turns'][number]
