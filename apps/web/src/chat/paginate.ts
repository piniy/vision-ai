// Pages break between sentences, then words, so no text is lost or repeated.
export function paginate(text: string, maxChars: number): string[] {
  const pages: string[] = []
  let page = ''

  for (const paragraph of text.split(/\n+/)) {
    let separator = '\n'
    for (const piece of splitToFit(paragraph.trim(), maxChars)) {
      if (page && page.length + separator.length + piece.length > maxChars) {
        pages.push(page)
        page = ''
      }
      page += (page ? separator : '') + piece
      separator = ' '
    }
  }
  if (page) pages.push(page)
  return pages
}

function splitToFit(paragraph: string, maxChars: number): string[] {
  return paragraph
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean)
    .flatMap((sentence) => {
      if (sentence.length <= maxChars) return [sentence]
      return sentence.split(/\s+/).flatMap((word) => {
        const parts: string[] = []
        for (let i = 0; i < word.length; i += maxChars) parts.push(word.slice(i, i + maxChars))
        return parts
      })
    })
}
