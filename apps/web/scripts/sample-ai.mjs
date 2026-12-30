// Stand-in for the AI server, for judging the screens without a model.
// It returns the same handwritten answers, whatever is asked. A follow-up question with the word
// "itu" gets a clarification, and videos or PDF pages are used when the app offers them. Requests without
// streaming come from "Rapikan" and get handwritten sentences. `/search` stands in for Tavily
// and `/youtube` for the YouTube Data API. The videos themselves are real.
import { createServer } from 'node:http'
import { setTimeout as wait } from 'node:timers/promises'

const port = Number(process.env.PORT) || 11435
const sentences = [
  'Contoh usulan: besok saya ke dokter jam berapa?',
  'Contoh usulan: besok dokter datang jam berapa?',
]
const elements = [
  {
    type: 'text',
    title: 'Contoh jawaban: fase Bulan',
    body: 'Bulan tidak memancarkan cahaya sendiri. Kita melihat bagian yang disinari Matahari. Saat Bulan mengelilingi Bumi, bagian terang yang terlihat berubah. Satu putaran fase memakan waktu sekitar 29,5 hari.',
  },
  {
    type: 'steps',
    title: 'Urutan fase utama',
    steps: [
      'Bulan baru. Sisi yang menghadap Bumi gelap.',
      'Kuartal pertama. Separuh piringan terlihat terang.',
      'Purnama. Seluruh piringan terlihat terang.',
      'Kuartal ketiga. Separuh sisi lainnya terlihat terang.',
    ],
  },
  {
    type: 'comparison',
    title: 'Fase dan gerhana Bulan',
    first: 'Fase',
    second: 'Gerhana',
    rows: [
      { aspect: 'Penyebab', first: 'Sudut pandang dari Bumi', second: 'Bulan masuk bayangan Bumi' },
      { aspect: 'Waktu', first: 'Berulang tiap 29,5 hari', second: 'Hanya saat purnama tertentu' },
    ],
  },
  {
    type: 'choices',
    question: 'Mau lanjut ke mana?',
    options: [
      { label: 'Gerhana Bulan', ask: 'Bagaimana gerhana Bulan terjadi?' },
      { label: 'Pasang surut', ask: 'Apa hubungan Bulan dengan pasang surut?' },
      { label: 'Sisi jauh', ask: 'Kenapa kita hanya melihat satu sisi Bulan?' },
    ],
  },
]

const results = [
  {
    title: 'Contoh halaman: gerhana dan fase Bulan',
    url: 'https://contoh.example/fase-bulan',
    content: 'Ini teks contoh. Satu putaran fase Bulan berlangsung sekitar 29,5 hari.',
    score: 0.9,
  },
]
// The second quote is not in the result, to show how an unproven part looks.
const webElements = [
  {
    title: 'Contoh jawaban dari web',
    body: 'Satu putaran fase Bulan memakan waktu sekitar 29,5 hari.',
    result: 1,
    quote: 'Satu putaran fase Bulan berlangsung sekitar 29,5 hari.',
  },
  {
    title: 'Contoh klaim tanpa bukti',
    body: 'Bagian ini sengaja memakai kutipan yang tidak ada di hasil.',
    result: 1,
    quote: 'Kalimat ini tidak ada di halaman mana pun.',
  },
]

const videoElement = { type: 'video', number: 1, reason: 'Contoh alasan memilih video ini.' }
const passageElement = {
  type: 'document',
  number: 1,
  quote: 'Bulan tidak memancarkan cahaya sendiri.',
  reason: 'Contoh alasan membuka halaman ini.',
}
// The last option is not in the conversation, so the app must leave it out.
const clarifyElement = {
  type: 'clarify',
  question: 'Maksudmu yang mana?',
  options: [
    { label: 'Fase Bulan', refers: 'fase Bulan', ask: 'Kenapa fase Bulan terjadi?' },
    { label: 'Gerhana', refers: 'gerhana', ask: 'Kenapa gerhana terjadi?' },
    { label: 'Purnama', refers: 'purnama', ask: 'Kenapa purnama terjadi?' },
    { label: 'Komet', refers: 'komet', ask: 'Kenapa komet terjadi?' },
  ],
}
const documentElements = [
  {
    title: 'Contoh jawaban dari PDF',
    body: 'Bulan memantulkan cahaya Matahari.',
    page: 1,
    quote: 'Bulan tidak memancarkan cahaya sendiri.',
  },
]

function elementsFor(messages) {
  const prompt = JSON.stringify(messages.at(-1).content)
  const question = prompt.split('Pertanyaan: ').at(-1)
  const isFollowUp = messages.some(({ role }) => role === 'assistant')
  if (prompt.includes('<hasil>')) return webElements
  if (/\bitu\b/i.test(question) && (isFollowUp || prompt.includes('<dokumen>')))
    return [clarifyElement]
  if (prompt.includes('<dokumen>')) return documentElements
  return [
    elements[0],
    ...(prompt.includes('<video>') ? [videoElement] : []),
    ...(prompt.includes('<kutipan>') ? [passageElement] : []),
    ...elements.slice(1),
  ]
}

// Public videos that YouTube uses in its own API documentation.
const videos = ['M7lc1UVf-VE', 'ysz5S6PUM-U'].map((id, index) => ({
  id,
  snippet: { title: `Contoh video ${index + 1} dari dokumentasi YouTube`, channelTitle: 'Contoh' },
  contentDetails: { duration: 'PT1M40S' },
  status: { embeddable: true },
}))

createServer(async (request, response) => {
  let body = ''
  for await (const chunk of request) body += chunk
  if (request.url.startsWith('/youtube/')) {
    const isSearch = request.url.startsWith('/youtube/search')
    const items = isSearch ? videos.map(({ id }) => ({ id: { videoId: id } })) : videos
    response.writeHead(200, { 'Content-Type': 'application/json' })
    response.end(JSON.stringify({ items }))
    return
  }
  if (request.url === '/search') {
    response.writeHead(200, { 'Content-Type': 'application/json' })
    response.end(JSON.stringify({ results }))
    return
  }
  if (!JSON.parse(body || '{}').stream) {
    await wait(1_500)
    const message = { role: 'assistant', content: JSON.stringify({ sentences }) }
    response.writeHead(200, { 'Content-Type': 'application/json' })
    response.end(
      JSON.stringify({
        id: 'sample',
        created: 0,
        model: 'sample',
        choices: [{ index: 0, message, finish_reason: 'stop' }],
      }),
    )
    return
  }
  response.writeHead(200, { 'Content-Type': 'text/event-stream' })
  const send = (delta, finish_reason = null) =>
    response.write(
      `data: ${JSON.stringify({ id: 'sample', created: 0, model: 'sample', choices: [{ index: 0, delta, finish_reason }] })}\n\n`,
    )
  await wait(1_500)
  const answer = { elements: elementsFor(JSON.parse(body).messages) }
  for (const piece of JSON.stringify(answer).match(/.{1,24}/gs)) {
    if (response.destroyed) return
    send({ content: piece })
    await wait(40)
  }
  send({}, 'stop')
  response.end('data: [DONE]\n\n')
}).listen(port, '127.0.0.1', () => {
  console.log(`Jawaban contoh tersedia. Isi VISION_AI_BASE_URL=http://127.0.0.1:${port}/v1`)
})
