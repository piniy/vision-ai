// Digits in the same three way steps as the letters: a range, then a smaller one, then one digit.
const splits: Record<string, string[]> = {
  '': ['0123', '456', '789'],
  '0123': ['01', '2', '3'],
}

export function digitChoices(set: string): string[] {
  return splits[set] ?? Array.from(set)
}

export function parentSet(set: string): string {
  return set === '01' ? '0123' : ''
}
