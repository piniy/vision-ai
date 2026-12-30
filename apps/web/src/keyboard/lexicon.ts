export type Lexicon = {
  // Words that finish what has been typed, most common first.
  complete(prefix: string): string[]
}

const maxCompletions = 6

export function createLexicon(wordsByFrequency: readonly string[]): Lexicon {
  const words = [...new Set(wordsByFrequency)].filter((word) => /^[a-z]+$/.test(word))

  function complete(prefix: string) {
    if (!prefix) return []
    const found: string[] = []
    for (const word of words) {
      if (word.length > prefix.length && word.startsWith(prefix)) found.push(word)
      if (found.length === maxCompletions) break
    }
    return found
  }

  return { complete }
}
