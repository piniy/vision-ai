import assert from 'node:assert/strict'
import test from 'node:test'
import { digitChoices, parentSet } from './digit-groups.ts'

test('every digit is at most three glances away', () => {
  const found: string[] = []
  function visit(set: string, depth: number) {
    for (const choice of digitChoices(set)) {
      assert.ok(depth <= 3)
      if (choice.length === 1) found.push(choice)
      else {
        assert.equal(parentSet(choice), set)
        visit(choice, depth + 1)
      }
    }
  }
  visit('', 1)
  assert.equal(found.sort().join(''), '0123456789')
})
