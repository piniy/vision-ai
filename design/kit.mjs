// Building blocks for design/build.mjs. Colors match apps/web/src/app/globals.css.
import { waveBox, waveFor, wavePath } from '../apps/web/src/session/wave.ts'

export const W = 1440
export const H = 900
export const colors = {
  Halaman: ['#f9f9f7', 'Latar semua layar. Terang, supaya wajah ikut tersinari untuk webcam.'],
  Permukaan: ['#ffffff', 'Kartu pilihan'],
  Tinta: ['#14202e', 'Teks utama dan kartu yang siap'],
  Redup: ['#4a5a6e', 'Petunjuk dan keterangan'],
  Garis: ['#d3dce8', 'Pembatas di dalam isi'],
  Bingkai: ['#8192ab', 'Tepi kartu dan penanda baca'],
  Aksi: ['#174587', 'Kata yang sedang ditulis dan tombol pendamping'],
  Gelombang: ['#a9dcff', 'Tatapan: perintah siap'],
  'Gelombang muda': ['#d2ecff', 'Tatapan: arah terbaca'],
  Malam: ['#0d1620', 'Latar video'],
}
export const c = (name) => ({ $var: name })
const font = { fontFamily: 'Inter' }

export function text(content, size, weight = 400, fill = 'Tinta', extra = {}) {
  const { width, name, align = 'left', x, y, lineHeight = '140%', ...props } = extra
  return {
    type: 'text',
    text: content,
    name: name ?? content.slice(0, 40),
    ...(width && { width }),
    ...(x !== undefined && { x, y }),
    props: {
      ...font,
      fontSize: size,
      fontWeight: weight,
      fill: c(fill),
      textAlign: align,
      lineHeight,
      ...props,
    },
  }
}
export function box(name, layout, gap, children, props = {}, size = {}) {
  return {
    type: 'frame',
    name,
    width: 100,
    height: 100,
    ...size,
    props: {
      fill: 'none',
      clip: false,
      layout,
      gap,
      sizingH: size.width ? 'fixed' : 'hug',
      sizingV: size.height ? 'fixed' : 'hug',
      ...props,
    },
    children,
  }
}
const shape = (type, name, x, y, width, height, props) => ({
  type,
  name,
  x,
  y,
  width,
  height,
  props,
})
const plain = (name, width, height, children, props = {}, at = {}) => ({
  type: 'frame',
  name,
  width,
  height,
  ...at,
  props: { fill: 'none', clip: true, ...props },
  children,
})

// ---- What a screen can hold in the middle ----
const zone = 780
export const title = (t, align = 'left') =>
  text(t, 40, 700, 'Tinta', { width: zone, align, lineHeight: '125%' })
export const para = (t) => text(t, 28, 400, 'Tinta', { width: zone, lineHeight: '155%' })
export const hint = (t, align = 'left') => text(t, 21, 400, 'Redup', { width: zone, align })
export const ready = (t) =>
  text(`${t} siap. Lihat ke tengah.`, 24, 700, 'Aksi', {
    width: zone,
    align: 'center',
    name: 'Status siap',
  })
export const say = (big, small) => [title(big, 'center'), ...(small ? [hint(small, 'center')] : [])]
export function draft(done, open = '') {
  const parts = []
  if (done) parts.push(text(done, 52, 700, 'Tinta', { name: 'Draf' }))
  if (open)
    parts.push(text(open, 52, 700, 'Aksi', { name: 'Kata terbuka', textDecoration: 'underline' }))
  return box('Draf', 'horizontal', 14, parts)
}
export const steps = (items, start = 1) =>
  box(
    'Urutan',
    'vertical',
    20,
    items.map((item, i) =>
      box(`Langkah ${start + i}`, 'horizontal', 22, [
        text(String(start + i), 30, 700, 'Aksi', { width: 32, align: 'right' }),
        text(item, 26, 400, 'Tinta', { width: 700 }),
      ]),
    ),
  )
export const points = (items) =>
  box(
    'Hal',
    'vertical',
    20,
    items.map(([name, detail]) =>
      box(name, 'vertical', 4, [
        text(name, 26, 700),
        text(detail, 24, 400, 'Redup', { width: zone }),
      ]),
    ),
  )
export function table(first, second, rows) {
  const row = (cells, head) =>
    box(
      cells[0] || 'Judul kolom',
      'horizontal',
      20,
      [
        text(cells[0] || ' ', 20, 400, 'Redup', { width: 170 }),
        text(cells[1], 24, head ? 700 : 400, 'Tinta', { width: 285 }),
        text(cells[2], 24, head ? 700 : 400, 'Tinta', { width: 285 }),
      ],
      {
        padding: [14, 0, 14, 0],
        stroke: c(head ? 'Aksi' : 'Garis'),
        strokeWeight: head ? 2 : 1,
        strokeSides: [0, 0, 1, 0].map((n) => n * (head ? 2 : 1)),
      },
      { width: zone },
    )
  return box('Perbandingan', 'vertical', 0, [
    row(['', first, second], true),
    ...rows.map((r) => row(r)),
  ])
}
export const source = (t) =>
  box('Sumber', 'horizontal', 0, [text(t, 19, 700, 'Redup')], {
    padding: [6, 14, 6, 14],
    cornerRadius: 8,
    stroke: c('Bingkai'),
    strokeWeight: 1,
  })

// The Moon, as the sample topic everywhere. Lit part from 0 (new) to 1 (full).
function moon(x, y, d, lit, dark = 'Tinta') {
  const layers = [
    shape('ellipse', 'Sisi gelap', x, y, d, d, {
      fill: c(dark),
      stroke: c('Bingkai'),
      strokeWeight: 2,
    }),
  ]
  if (lit === 1) layers.push(shape('ellipse', 'Sisi terang', x, y, d, d, { fill: '#f4efdf' }))
  else if (lit > 0) {
    const r = d / 2
    layers.push({
      type: 'vector',
      name: 'Sisi terang',
      x: x + r,
      y,
      path: `M0 0 A${r} ${r} 0 0 1 0 ${d} Z`,
      props: { fill: '#f4efdf', stroke: 'none' },
    })
  }
  return layers
}
export function phases(width = zone, dark = 'Tinta') {
  const names = [
    ['Bulan baru', 0],
    ['Kuartal pertama', 0.5],
    ['Purnama', 1],
  ]
  const step = width / names.length
  return plain(
    'Fase Bulan',
    width,
    170,
    names.flatMap(([name, lit], i) => [
      ...moon(i * step + step / 2 - 55, 6, 110, lit, dark),
      text(name, 18, 400, 'Redup', { x: i * step, y: 130, width: step, align: 'center' }),
    ]),
  )
}
function thumbnail(width, height, at) {
  const d = height * 0.62
  return plain(
    'Gambar contoh',
    width,
    height,
    moon((width - d) / 2, (height - d) / 2, d, 0.5, 'Redup'),
    { fill: c('Malam'), cornerRadius: at ? 0 : 20 },
    at,
  )
}
export const video = (name, meta, place) => [
  thumbnail(620, 349),
  text(name, 30, 700, 'Tinta', { width: 620 }),
  text(`${meta}  ·  ${place}`, 20, 400, 'Redup', { width: 620 }),
]
// YouTube forbids anything on top of its player, so the options stay outside this frame.
export const player = (isPaused) =>
  isPaused ? thumbnail(840, 472, { x: 300, y: 250 }) : thumbnail(1344, 756, { x: 48, y: 72 })
export const below = (children) => ({
  ...box('Status pemutar', 'vertical', 10, children, { crossAlign: 'center' }, { width: 840 }),
  x: 300,
  y: 746,
})
export function timeline(at, total, share) {
  return box('Waktu', 'vertical', 14, [
    text(`${at} / ${total}`, 34, 700, 'Tinta', { width: 560, align: 'center' }),
    plain('Garis waktu', 560, 10, [
      shape('rectangle', 'Durasi', 0, 0, 560, 10, { fill: c('Garis'), cornerRadius: 5 }),
      shape('rectangle', 'Posisi', 0, 0, 560 * share, 10, { fill: c('Aksi'), cornerRadius: 5 }),
    ]),
  ])
}
export const panel = (children) =>
  box('Panel', 'vertical', 18, children, {
    fill: c('Permukaan'),
    cornerRadius: 28,
    padding: 40,
    crossAlign: 'center',
  })
export function documentCard(name, meta, note, place) {
  const cover = plain(
    'Sampul contoh',
    220,
    300,
    [
      shape('rectangle', 'Pita judul', 0, 0, 220, 96, { fill: c('Aksi') }),
      ...moon(65, 130, 90, 0.5),
      shape('rectangle', 'Baris', 24, 250, 172, 8, { fill: c('Garis') }),
      shape('rectangle', 'Baris', 24, 270, 120, 8, { fill: c('Garis') }),
    ],
    { fill: c('Permukaan'), stroke: c('Bingkai'), strokeWeight: 2, cornerRadius: 10 },
  )
  return [
    box(
      'Kartu dokumen',
      'horizontal',
      36,
      [
        cover,
        box('Keterangan', 'vertical', 14, [
          text(name, 32, 700, 'Tinta', { width: 480 }),
          text(meta, 20, 400, 'Redup', { width: 480 }),
          text(note, 25, 400, 'Tinta', { width: 480 }),
          text(place, 20, 400, 'Redup'),
        ]),
      ],
      { crossAlign: 'center' },
    ),
  ]
}
// Starts below the top card, so opening the menu never covers the heading.
export function paper(scale = 1) {
  const isLarge = scale > 1
  return plain(
    'Halaman dokumen',
    860,
    900,
    [
      text('Bab 2. Mengapa bentuk Bulan berubah', 32 * scale, 700, 'Tinta', {
        x: 60,
        y: 186,
        width: 740,
        lineHeight: '125%',
      }),
      text(
        'Bulan tidak memancarkan cahaya sendiri. Cahaya yang kita lihat berasal dari Matahari dan dipantulkan oleh permukaan Bulan.',
        24 * scale,
        400,
        'Tinta',
        { x: 60, y: isLarge ? 310 : 248, width: 740, lineHeight: '160%' },
      ),
      { ...phases(740), x: 60, y: isLarge ? 490 : 390 },
      text(
        'Saat Bulan mengelilingi Bumi, bagian terang yang menghadap kita ikut berubah. Satu putaran fase memakan waktu sekitar 29,5 hari.',
        24 * scale,
        400,
        'Tinta',
        { x: 60, y: isLarge ? 690 : 590, width: 740, lineHeight: '160%' },
      ),
      ...(isLarge
        ? []
        : [
            text(
              'Gerhana Bulan berbeda dari fase. Gerhana terjadi ketika Bulan masuk ke bayangan Bumi.',
              24,
              400,
              'Tinta',
              { x: 60, y: 730, width: 740, lineHeight: '160%' },
            ),
          ]),
    ],
    { fill: c('Permukaan') },
    { x: 290, y: 0 },
  )
}
export const dot = (x, y, label) => [
  shape('ellipse', 'Cincin progres', x - 34, y - 34, 68, 68, {
    fill: 'none',
    stroke: c('Gelombang'),
    strokeWeight: 8,
  }),
  shape('ellipse', 'Titik', x - 18, y - 18, 36, 36, { fill: c('Aksi') }),
  ...(label
    ? [text(label, 24, 700, 'Permukaan', { x: x - 18, y: y - 17, width: 36, align: 'center' })]
    : []),
]
export function face(note) {
  return plain(
    'Pratinjau kamera',
    480,
    320,
    [
      shape('ellipse', 'Panduan wajah', 160, 44, 160, 210, {
        fill: 'none',
        stroke: c('Gelombang'),
        strokeWeight: 5,
      }),
      shape('ellipse', 'Mata kiri', 196, 128, 28, 16, { fill: c('Gelombang') }),
      shape('ellipse', 'Mata kanan', 256, 128, 28, 16, { fill: c('Gelombang') }),
      text(note, 18, 400, 'Garis', { x: 20, y: 276, width: 440, align: 'center' }),
    ],
    { fill: c('Malam'), cornerRadius: 24 },
  )
}
export const button = (label) =>
  box(`Tombol ${label}`, 'horizontal', 0, [text(label, 24, 700, 'Permukaan')], {
    fill: c('Aksi'),
    cornerRadius: 32,
    padding: [16, 36, 16, 36],
  })
export const field = (label, value) =>
  box(label, 'vertical', 8, [
    text(label, 20, 700),
    box(
      'Isian',
      'horizontal',
      0,
      [text(value, 22, 400, 'Redup')],
      {
        fill: c('Permukaan'),
        stroke: c('Bingkai'),
        strokeWeight: 2,
        cornerRadius: 12,
        padding: [14, 18, 14, 18],
      },
      { width: 460 },
    ),
  ])
export const eye = () =>
  plain('Tanda menunggu', 144, 84, [
    {
      type: 'vector',
      name: 'Mata',
      x: 6,
      y: 6,
      path: 'M0 36C21 9 42 0 66 0s45 9 66 36C111 63 90 72 66 72S21 63 0 36Z',
      props: { fill: 'none', stroke: c('Aksi'), strokeWeight: 6, strokeJoin: 'round' },
    },
    shape('ellipse', 'Pupil', 41, 24, 36, 36, { fill: c('Aksi') }),
  ])

// ---- The gaze itself ----
export function wave(direction, moment, has, size = [W, H], scale = 1) {
  const state = {
    read: ['none', has.short ? 0.14 : 0.6],
    short: ['short', 0.25],
    long: ['long', 1],
  }[moment]
  const path = wavePath(direction, waveFor({ armed: state[0], fraction: state[1] }, has, 0.25))
  const [w, h] = size
  const along = waveBox.along * scale
  const inward = waveBox.inward * scale
  const side = size[0] < 500 ? h * (2 / 3) : h / 2
  const at = {
    left: [0, side - along / 2],
    right: [w - inward, side - along / 2],
    up: [(w - along) / 2, 0],
  }[direction]
  const scaled = path.replace(/-?[\d.]+/g, (n) => String(Math.round(n * scale * 10) / 10))
  return {
    type: 'vector',
    name: `Gelombang ${direction}`,
    path: scaled,
    x: at[0],
    y: at[1],
    props: { fill: c(moment === 'read' ? 'Gelombang muda' : 'Gelombang'), stroke: 'none' },
  }
}
export const notches = [
  ['kiri', 0, 400, 7, 100],
  ['atas', 670, 0, 100, 7],
  ['kanan', 1433, 400, 7, 100],
].map(([n, x, y, w, h]) =>
  shape('rectangle', `Penanda ${n}`, x, y, w, h, { fill: c('Bingkai'), cornerRadius: 3 }),
)
