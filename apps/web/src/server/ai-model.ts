import { createOpenAICompatible } from '@ai-sdk/openai-compatible'
import { wrapLanguageModel } from 'ai'

// Any OpenAI-compatible server works. The default keeps text on this computer.
const provider = createOpenAICompatible({
  name: 'vision',
  baseURL: process.env.VISION_AI_BASE_URL || 'http://127.0.0.1:11434/v1',
  apiKey: process.env.VISION_AI_API_KEY || undefined,
  supportsStructuredOutputs: true,
})

export const aiModel = provider(process.env.VISION_AI_MODEL || 'qwen3:4b')

// Qwen3 4B sometimes closes the list of answer parts right after opening it. Output.array has no
// setting for a minimum, so it is added to the schema that the server uses to limit the model.
export const answerModel = wrapLanguageModel({
  model: aiModel,
  middleware: {
    specificationVersion: 'v4',
    async transformParams({ params }) {
      const { responseFormat } = params
      if (responseFormat?.type !== 'json') return params
      const elements = responseFormat.schema?.properties?.elements
      if (typeof elements !== 'object') return params
      const schema = {
        ...responseFormat.schema,
        properties: {
          ...responseFormat.schema?.properties,
          elements: { ...elements, minItems: 1 },
        },
      }
      return { ...params, responseFormat: { ...responseFormat, schema } }
    },
  },
})
