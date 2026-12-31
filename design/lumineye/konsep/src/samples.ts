// Made-up content. Nothing here comes from a model, a search or a real device.
export const words = [
  'apa', 'bagaimana', 'bentuk', 'berubah', 'bulan', 'fase', 'jelaskan', 'kenapa', 'saya', 'siapa',
  'terima', 'tolong',
]
export const question = 'Kenapa bentuk bulan berubah?'
export const tidied = [question, 'Mengapa bulan terlihat berubah bentuk?']
export const videos = [
  { title: 'Fase bulan untuk pemula', channel: 'Kanal contoh', seconds: 272 },
  { title: 'Mengapa bulan berubah bentuk?', channel: 'Kanal contoh', seconds: 415 },
  { title: 'Bulan, Bumi dan Matahari', channel: 'Kanal contoh', seconds: 638 },
]
export const pdfs = [
  { title: 'Mengenal fase bulan', about: 'Penjelasan singkat dengan diagram' },
  { title: 'Tata surya untuk pemula', about: 'Berisi latihan di akhir bab' },
]
export const quote = 'Sudut antara Matahari, Bulan dan Bumi berubah setiap hari.'
export const pdfPages: { heading: string; body: string[]; hasFigure?: boolean }[] = [
  {
    heading: '1. Dari mana cahaya Bulan?',
    body: [
      'Bulan tidak memancarkan cahaya sendiri. Cahaya yang kita lihat adalah sinar Matahari yang dipantulkan permukaannya.',
      'Separuh permukaan Bulan selalu terkena sinar Matahari. Separuh lainnya gelap, seperti siang dan malam di Bumi.',
      'Karena itu, bentuk Bulan sebenarnya tidak pernah berubah. Yang berubah hanya bagian terang yang menghadap ke arah kita.',
      'Bagian berikut menjelaskan mengapa bagian terang itu berganti dari malam ke malam.',
    ],
  },
  {
    heading: '2. Mengapa tampak berubah?',
    body: [
      quote,
      'Akibatnya, bagian terang yang terlihat dari Bumi ikut berubah. Gambar di bawah menunjukkan urutannya.',
      'Dari kiri ke kanan, bagian terang membesar sampai purnama lalu mengecil lagi.',
    ],
    hasFigure: true,
  },
  {
    heading: '3. Satu putaran penuh',
    body: [
      'Urutannya dimulai dari bulan baru, bulan sabit, bulan separuh, lalu bulan purnama, kemudian menyusut kembali.',
      'Jarak dari satu bulan baru ke bulan baru berikutnya sekitar 29,5 hari.',
      'Latihan: lihat Bulan pada jam yang sama selama satu minggu, lalu gambar bentuknya setiap malam.',
    ],
  },
]

export type Source = 'general' | 'unverified' | { page: number } | { site: string }
type Option = { label: string; ask: string }
// Mirrors the blocks in apps/web/src/chat/blocks.ts.
export type Block = { source?: Source } & (
  | { type: 'text'; title: string; body: string }
  | { type: 'steps'; title: string; steps: string[] }
  | { type: 'points'; title: string; points: { name: string; detail: string }[] }
  | {
      type: 'comparison'
      title: string
      first: string
      second: string
      rows: { aspect: string; first: string; second: string }[]
    }
  | { type: 'video'; video: number; reason: string }
  | { type: 'document'; pdf: number; page: number; quote: string }
  | { type: 'choices' | 'clarify'; question: string; options: Option[] }
)
const next: Block = {
  type: 'choices',
  question: 'Mau lanjut ke mana?',
  options: [
    { label: 'Gerhana', ask: 'Kenapa gerhana bulan bisa terjadi?' },
    { label: 'Pasang surut', ask: 'Apa hubungan bulan dengan pasang surut?' },
    { label: 'Nama fase', ask: 'Apa saja nama fase bulan?' },
  ],
}
const cited: Block = { type: 'document', pdf: 0, page: 2, quote }
export const answers = {
  chat: [
    {
      type: 'text',
      title: 'Bulan tidak berubah bentuk',
      body: 'Separuh Bulan selalu terang karena sinar Matahari. Yang berubah adalah seberapa banyak bagian terang itu terlihat dari Bumi.',
      source: 'general',
    },
    {
      type: 'steps',
      title: 'Urutan fase bulan',
      steps: [
        'Bulan baru, sisi terang membelakangi kita',
        'Bulan sabit, bagian terang mulai terlihat',
        'Bulan purnama, seluruh sisi terang terlihat',
        'Menyusut kembali menjadi bulan baru',
      ],
      source: 'general',
    },
    {
      type: 'comparison',
      title: 'Bulan baru dan purnama',
      first: 'Bulan baru',
      second: 'Purnama',
      rows: [
        { aspect: 'Terlihat', first: 'Hampir tidak', second: 'Bulat penuh' },
        { aspect: 'Terbit', first: 'Sekitar pagi', second: 'Sekitar petang' },
        { aspect: 'Posisi', first: 'Searah Matahari', second: 'Berlawanan arah' },
      ],
      source: 'general',
    },
    { type: 'video', video: 0, reason: 'Menunjukkan perubahan fase dari hari ke hari.' },
    cited,
    next,
  ],
  web: [
    {
      type: 'points',
      title: 'Tiga fase yang mudah dikenali',
      points: [
        { name: 'Sabit', detail: 'Hanya tepi Bulan yang terang.' },
        { name: 'Separuh', detail: 'Setengah lingkaran terang.' },
        { name: 'Purnama', detail: 'Seluruh lingkaran terang.' },
      ],
      source: { site: 'contoh.id' },
    },
    {
      type: 'text',
      title: '',
      body: 'Satu putaran fase berlangsung sekitar 29,5 hari.',
      source: 'unverified',
    },
    next,
  ],
  pdf: [
    {
      type: 'text',
      title: 'Karena sudutnya berubah',
      body: 'Bulan mengelilingi Bumi, jadi sudutnya terhadap Matahari berganti setiap hari. Bagian terang yang terlihat ikut berganti.',
      source: { page: 2 },
    },
    cited,
    next,
  ],
  clarify: [
    {
      type: 'clarify',
      question: 'Bulan yang mana maksudmu?',
      options: [
        { label: 'Bulan di langit', ask: 'Kenapa bentuk bulan di langit berubah?' },
        { label: 'Bulan di kalender', ask: 'Kenapa jumlah hari tiap bulan berbeda?' },
      ],
    },
  ],
} satisfies Record<string, Block[]>
export type Kind = keyof typeof answers
