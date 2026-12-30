const shortestQuote = 12

// Finds the text that really contains the quote. The number from the model is only a hint and,
// like the result, counts from 1. Zero without a quote means the model used no source.
export function locateQuote(
  quote: string,
  number: number,
  texts: readonly string[],
): number | 'general' | 'unverified' {
  if (!quote.trim()) return number === 0 ? 'general' : 'unverified'
  const wanted = plain(quote)
  if (wanted.length < shortestQuote) return 'unverified'
  if (texts[number - 1] !== undefined && plain(texts[number - 1]).includes(wanted)) return number
  const found = texts.findIndex((text) => plain(text).includes(wanted))
  return found < 0 ? 'unverified' : found + 1
}

// Whole words only, so "fase" is not found inside another word.
export function containsWords(text: string, words: string) {
  const wanted = plain(words)
  return wanted !== '' && ` ${plain(text)} `.includes(` ${wanted} `)
}

// Line breaks, hyphenation and typographic marks differ between a source and a copied quote.
function plain(text: string) {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/-\s*\n\s*/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}
