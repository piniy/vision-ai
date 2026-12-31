import assert from 'node:assert/strict'
import test from 'node:test'
import { readingText, waitingText } from './answer-status.ts'

test('waiting names the work first, then how long it has taken', () => {
  assert.equal(waitingText(0, false), 'Menyiapkan jawaban')
  assert.equal(waitingText(0, true), 'Mencari di web')
  assert.equal(waitingText(5, false), 'Masih berjalan, 5 detik')
  assert.equal(waitingText(10, true), 'Masih berjalan, 10 detik. Tahan ke atas untuk pilihan')
})

test('a part that is still being followed never shows a final total', () => {
  assert.equal(readingText(0, 1, 'streaming'), 'Bagian berikutnya sedang disusun')
  assert.equal(readingText(0, 2, 'streaming'), 'Bagian 1')
  assert.equal(readingText(1, 3, 'done'), 'Bagian 2 dari 3')
})

test('an answer that ended early says so only where it ends', () => {
  assert.equal(readingText(0, 2, 'failed'), 'Bagian 1 dari 2')
  assert.equal(readingText(1, 2, 'failed'), 'Jawaban terputus di sini. Bagian ini tetap tersimpan')
  assert.equal(readingText(1, 2, 'stopped'), 'Dihentikan di sini')
})
