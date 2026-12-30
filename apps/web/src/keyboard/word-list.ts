import { startingWords } from './words-id.ts'

const shortWords = new Set(['ac', 'di', 'ke', 'ku', 'oh', 'ok', 'si', 'ya'])
// Subtitles rank question words such as "fase" too low. Placing the starter list after the
// very common words puts them within reach, at little cost to everyday words.
const wordsBeforeStarters = 150

// Reads "word count" lines, most common first, and drops codes, letters and spelling debris.
export function mergeWordList(list: string): string[] {
  const words = list
    .split('\n')
    .map((line) => line.split(' ', 1)[0])
    .filter(
      (word) =>
        /^[a-z]+$/.test(word) &&
        // Scanned subtitles turn a capital I into l, as in "lni" for "Ini".
        !/^l[^aeiou]/.test(word) &&
        /[aeiou]/.test(word) &&
        (word.length > 2 || shortWords.has(word)),
    )
    // "tv" and "hp" have no vowel but are everyday words.
    .concat('tv', 'hp')
  return [
    ...words.slice(0, wordsBeforeStarters),
    ...startingWords,
    ...words.slice(wordsBeforeStarters),
  ]
}

export async function loadWords(signal: AbortSignal): Promise<string[]> {
  const response = await fetch('/lexicon/id_50k.txt', { signal })
  if (!response.ok) throw new Error(`Word list HTTP ${response.status}`)
  return mergeWordList(await response.text())
}
