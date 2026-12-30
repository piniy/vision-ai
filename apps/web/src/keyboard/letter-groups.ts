import type { Direction } from '../interaction/select-gesture.ts'

// Three glances per character: a group of nine, then three, then one. 26 letters and the space
// make exactly 27.
export const groupLabels: Record<Direction, string> = { left: 'A–I', up: 'J–R', right: 'S–spasi' }

const subgroups: Record<Direction, Record<Direction, string>> = {
  left: { left: 'abc', up: 'def', right: 'ghi' },
  up: { left: 'jkl', up: 'mno', right: 'pqr' },
  right: { left: 'stu', up: 'vwx', right: 'yz ' },
}
const positions = ['left', 'up', 'right'] as const
const show = (character: string) => (character === ' ' ? '␣' : character.toUpperCase())

export function subgroupLabel(group: Direction, subgroup: Direction) {
  return Array.from(subgroups[group][subgroup], show).join(' ')
}

// What waits inside a group, shown so the next glance can be planned.
export function groupDetail(group: Direction) {
  return positions.map((side) => Array.from(subgroups[group][side], show).join('')).join(' ')
}

export function letterAt(group: Direction, subgroup: Direction, position: Direction) {
  return subgroups[group][subgroup][positions.indexOf(position)]
}

export function glancesFor(character: string): Direction[] {
  for (const group of positions) {
    for (const subgroup of positions) {
      const position = positions[subgroups[group][subgroup].indexOf(character)]
      if (position) return [group, subgroup, position]
    }
  }
  return []
}
