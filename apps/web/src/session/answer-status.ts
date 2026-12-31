import type { Reply } from './session.ts'

export const waitedStepSeconds = 5

// A changing number near the resting point pulls the eyes, so the caller updates it in steps.
export function waitingText(waitedSeconds: number, isWeb: boolean) {
  if (waitedSeconds >= waitedStepSeconds * 2)
    return `Masih berjalan, ${waitedSeconds} detik. Tahan ke atas untuk pilihan`
  if (waitedSeconds >= waitedStepSeconds) return `Masih berjalan, ${waitedSeconds} detik`
  return isWeb ? 'Mencari di web' : 'Menyiapkan jawaban'
}

export function readingText(page: number, pageCount: number, status: Reply['status']) {
  const isLast = page >= pageCount - 1
  if (isLast && status === 'streaming') return 'Bagian berikutnya sedang disusun'
  if (isLast && status === 'failed') return 'Jawaban terputus di sini. Bagian ini tetap tersimpan'
  if (isLast && status === 'stopped') return 'Dihentikan di sini'
  // The total is unknown until the answer is complete.
  return status === 'streaming' ? `Bagian ${page + 1}` : `Bagian ${page + 1} dari ${pageCount}`
}
