import { question } from './samples'
import { lettersOf, type Session } from './screens'

// For reviewers only: opens a state that is hard to reach on purpose.
const asked: Partial<Session> = { area: 'vision', purpose: 'chat', asked: question, draft: lettersOf(question, 0) }
const read: Partial<Session> = { ...asked, draft: [], screen: 'read', kind: 'chat', ready: 6, hasAnswer: true }
const watch: Partial<Session> = { ...asked, hasResults: true, openedVideo: 0, video: 0, seconds: 84 }
export const states: { group: string; items: [string, Partial<Session>][] }[] = [
  {
    group: 'Jawaban AI',
    items: [
      ['Akses cepat, terisi', { ...read, screen: 'quick', page: 1, openedPdf: 0, pdfPage: 1, openedVideo: 0, seconds: 84 }],
      ['Menunggu, normal', { ...asked, screen: 'waiting' }],
      ['Menunggu lama', { ...asked, screen: 'waiting', waited: 4, waitFor: 25 }],
      ['Masih disusun', { ...read, ready: 1 }],
      ['Penjelasan', read],
      ['Langkah', { ...read, page: 1 }],
      ['Perbandingan', { ...read, page: 2 }],
      ['Kartu video', { ...read, page: 3 }],
      ['Kutipan PDF', { ...read, page: 4 }],
      ['Pilihan lanjutan', { ...read, page: 5 }],
      ['Poin dari web', { ...read, kind: 'web', ready: 3 }],
      ['Belum terbukti', { ...read, kind: 'web', ready: 3, page: 1 }],
      ['Klarifikasi', { ...read, kind: 'clarify', ready: 1 }],
      ['Terputus di tengah', { ...read, ready: 2, page: 1, isCut: true }],
      ['Gagal', { ...asked, screen: 'failed', failed: 'waiting' }],
      ['Web gagal', { ...asked, screen: 'failed', failed: 'web', kind: 'web' }],
      ['Tanpa usulan', { ...asked, screen: 'failed', failed: 'noSuggestion' }],
    ],
  },
  {
    group: 'PDF',
    items: [
      ['Daftar', { screen: 'shelf' }],
      ['Membuka', { screen: 'pdfOpening' }],
      ['Membaca', { screen: 'pdf' }],
      ['Bagian kedua', { screen: 'pdf', part: 1 }],
      ['Satu halaman penuh', { screen: 'pdfZoom', zoom: 0, pdfPage: 1 }],
      ['Dibuka dari kutipan', { screen: 'pdf', pdfPage: 1, isCited: true }],
      ['Gagal dibuka', { screen: 'failed', failed: 'pdfOpening' }],
    ],
  },
  {
    group: 'Video',
    items: [
      ['Mencari', { ...watch, screen: 'searching' }],
      ['Hasil', { ...watch, screen: 'videos', video: 1 }],
      ['Menyiapkan', { ...watch, screen: 'playerOpening', seconds: 0 }],
      ['Memutar', { ...watch, screen: 'player' }],
      ['Internet tersendat', { ...watch, screen: 'buffering' }],
      ['Dijeda', { ...watch, screen: 'controls' }],
      ['Lompat', { ...watch, screen: 'jump' }],
      ['Selesai', { ...watch, screen: 'controls', seconds: 272 }],
      ['Tidak ditemukan', { ...watch, screen: 'failed', failed: 'noVideos' }],
      ['Pencarian gagal', { ...watch, screen: 'failed', failed: 'searching' }],
      ['Suara ditahan', { ...watch, screen: 'failed', failed: 'playBlocked' }],
      ['Tidak bisa diputar', { ...watch, screen: 'failed', failed: 'playerOpening' }],
    ],
  },
]
