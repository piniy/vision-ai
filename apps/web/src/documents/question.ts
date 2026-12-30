import { z } from 'zod'
import { chatRequestSchema } from '../chat/chat-request.ts'

export const documentQuestionSchema = chatRequestSchema.extend({
  // The page that was open, counted from 1.
  page: z.number().int().positive(),
})
export type DocumentQuestion = z.infer<typeof documentQuestionSchema>
