// Rebuilds design/vision-ai.figcraft: node design/build.mjs
// Edits made by hand in FigCraft are lost on a rebuild, so change screens.mjs instead.
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  H,
  W,
  box,
  c,
  colors,
  draft,
  eye,
  hint,
  notches,
  para,
  points,
  ready,
  steps,
  table,
  text,
  title,
  wave,
} from './kit.mjs'
import { groups, phone } from './screens.mjs'

const cli = process.env.FIGCRAFT_CLI ?? 'C:/Program Files/ArtCraft/FigCraft/figcraft-cli.exe'
const out = join(dirname(fileURLToPath(import.meta.url)), 'vision-ai.figcraft')
const folder = mkdtempSync(join(tmpdir(), 'vision-design-'))
const sides = ['left', 'up', 'right']
const arrows = { left: '←', up: '↑', right: '→' }
const keys = { left: 'ArrowLeft', up: 'ArrowUp', right: 'ArrowRight' }
const screens = groups.flatMap((group) => group.screens)
let file
let round = 0

// Runs one batch and returns each command's result.
function run(commands) {
  round += 1
  const script = join(folder, `${round}.json`)
  const next = join(folder, `${round}.figcraft`)
  writeFileSync(script, JSON.stringify(commands.map(([command, params]) => ({ command, params }))))
  const args = ['run', script, ...(file ? ['--in', file] : []), '--out', next, '--strict']
  let log
  try {
    log = execFileSync(cli, args, { encoding: 'utf8', maxBuffer: 1 << 28 })
  } catch (error) {
    throw new Error(
      `Batch ${round} failed: ${String(error.stdout)
        .split('\n')
        .filter((line) => line.includes('"ok":false'))
        .slice(0, 3)
        .join('\n')} ${error.stderr}`,
    )
  }
  file = next
  return log
    .split('\n')
    .filter((line) => line.startsWith('{'))
    .map((line) => JSON.parse(line).result)
}
const create = (node, x, y, parent) => ['node.create', { ...node, x, y, parent, select: false }]

// ---- Colors and the option card ----
run([
  ['page.rename', { name: 'Sistem' }],
  ['file.rename', { name: 'Vision AI' }],
  ['variable.createCollection', { name: 'Warna' }],
  ...Object.entries(colors).map(([name, [value, description]]) => [
    'variable.create',
    { collection: 'Warna', name, type: 'color', value, description },
  ]),
])
const looks = {
  Diam: ['Permukaan', 'Bingkai', 'Tinta', 'Redup'],
  Terbaca: ['Permukaan', 'Tinta', 'Tinta', 'Redup'],
  Siap: ['Tinta', 'Tinta', 'Halaman', 'Halaman'],
  Nonaktif: ['none', 'Garis', 'Redup', 'Redup'],
}
function optionCard(state, small) {
  const [fill, stroke, ink, quiet] = looks[state]
  const [width, height] = small ? [120, 124] : [232, 128]
  return {
    type: 'component',
    name: `Keadaan=${state}, Ukuran=${small ? 'HP' : 'Laptop'}`,
    width,
    height,
    props: {
      layout: 'vertical',
      mainAlign: 'center',
      crossAlign: 'center',
      gap: 2,
      padding: small ? 6 : 10,
      sizingH: 'fixed',
      sizingV: 'fixed',
      cornerRadius: 28,
      fill: fill === 'none' ? 'none' : c(fill),
      stroke: c(stroke),
      strokeWeight: 2,
      clip: true,
    },
    children: [
      text('←', small ? 18 : 22, 400, ink, { name: 'Panah', align: 'center', lineHeight: '110%' }),
      text('Pilihan', small ? 18 : 27, 700, ink, {
        name: 'Nama',
        align: 'center',
        width: small ? 108 : 212,
        lineHeight: '120%',
      }),
      text('Tahan: Lainnya', small ? 13 : 17, 400, quiet, {
        name: 'Petunjuk',
        align: 'center',
        width: small ? 108 : 212,
        lineHeight: '130%',
      }),
    ],
  }
}
const variants = [false, true].flatMap((small) => Object.keys(looks).map((state) => [state, small]))
const made = run(
  variants.map(([state, small], i) =>
    create(optionCard(state, small), 100 + (i % 4) * 280, 1380 + Math.floor(i / 4) * 170),
  ),
)
const [set] = run([['component.combineVariants', { ids: made.map((node) => node.id) }]])
const setId = set?.id ?? set?.ids?.[0] ?? set
const layerOf = (i) => made.map((node) => node.children[i].id)
run([
  ...['Panah', 'Nama', 'Petunjuk'].map((name, i) => [
    'component.addProperty',
    { id: setId, name, type: 'text', layer: layerOf(i)[0] },
  ]),
  [
    'component.addProperty',
    { id: setId, name: 'Ada petunjuk', type: 'boolean', default: true, layer: layerOf(2)[0] },
  ],
  ...['Panah', 'Nama', 'Petunjuk'].flatMap((name, i) =>
    layerOf(i)
      .slice(1)
      .map((layer) => ['component.bindProperty', { layer, property: name, field: 'characters' }]),
  ),
  ...layerOf(2)
    .slice(1)
    .map((layer) => [
      'component.bindProperty',
      { layer, property: 'Ada petunjuk', field: 'visible' },
    ]),
  ['node.set', { ids: [setId], name: 'Kartu pilihan' }],
])

// The three cards of a screen, or none while reading.
function cardsOf(screen) {
  const { k = [], h = [], on, off = [] } = screen
  return sides.flatMap((side, i) => {
    const short = k[i]
    const long = h[i]
    if (!short && !long) return []
    const moment = on?.[0] === side ? on[1] : undefined
    const state = off.includes(side)
      ? 'Nonaktif'
      : moment === 'read'
        ? 'Terbaca'
        : moment
          ? 'Siap'
          : 'Diam'
    const name = moment === 'long' || !short ? long : short
    const help = !short ? 'Tahan' : long && moment !== 'long' ? `Tahan: ${long}` : ''
    return [
      {
        side,
        properties: {
          Keadaan: state,
          Panah: arrows[side],
          Nama: name,
          Petunjuk: help || ' ',
          'Ada petunjuk': Boolean(help),
        },
      },
    ]
  })
}
const place = { left: [28, 386], up: [604, 28], right: [1180, 386] }

function frameOf(screen) {
  const {
    id,
    name,
    body = [],
    raw = [],
    low,
    quiet,
    on,
    ctx,
    track,
    k = [],
    h = [],
    small,
  } = screen
  const isLeft =
    body.some((node) => node.name === 'Sumber') && !body.some((node) => node.name === 'Draf')
  const shown = quiet === true ? sides : (quiet ?? [])
  const children = [...raw]
  if (on) {
    const i = sides.indexOf(on[0])
    children.push(wave(on[0], on[1], { short: Boolean(k[i]), long: Boolean(h[i]) }))
  }
  if (shown.length) children.push(...notches.filter((_, i) => shown.includes(sides[i])))
  if (ctx) children.push(text(ctx, 20, 400, 'Redup', { x: 32, y: 28, name: 'Lokasi' }))
  if (track)
    children.push(
      text(`Pelacakan: ${track}`, 20, 700, 'Tinta', {
        x: 1108,
        y: 28,
        width: 300,
        align: 'right',
        name: 'Status pelacakan',
      }),
    )
  const middle = low ?? body
  if (middle.length) {
    const top = low ? 520 : k.some(Boolean) || h.some(Boolean) ? 150 : 0
    children.push({
      ...box(
        'Isi',
        'vertical',
        small ? 18 : 28,
        middle,
        { mainAlign: low ? 'min' : 'center', crossAlign: isLeft ? 'min' : 'center' },
        { width: 780, height: H - top - (top ? 70 : 0) },
      ),
      x: 330,
      y: top,
    })
  }
  return {
    type: 'frame',
    name: `${id} ${name}`,
    width: W,
    height: H,
    props: { fill: c('Halaman'), clip: true },
    children,
  }
}

// ---- All screens, one row block per feature ----
const [layar] = run([['page.add', { name: 'Layar' }]])
const columns = 5
const cell = [W + 140, H + 210]
const frames = []
const drawings = [
  create(text('Vision AI', 150, 700, 'Tinta', { lineHeight: '110%' }), 0, -760),
  create(
    text(
      `${screens.length} layar untuk laptop. Setiap layar dikendalikan dengan kiri, atas dan kanan. Tanda "Di aplikasi" berarti sudah berjalan di kode, selebihnya rancangan.`,
      44,
      400,
      'Redup',
      { width: 2400 },
    ),
    0,
    -560,
  ),
]
let y = 0
for (const group of groups) {
  drawings.push(
    create(text(group.name, 84, 700, 'Tinta', { lineHeight: '110%' }), 0, y),
    create(text(group.about, 38, 400, 'Redup', { width: 2600 }), 0, y + 110),
  )
  y += 330
  group.screens.forEach((screen, i) => {
    const x = (i % columns) * cell[0]
    const top = y + Math.floor(i / columns) * cell[1]
    drawings.push(
      create(
        text(`${screen.id}  ${screen.name}`, 36, 700, 'Tinta', { lineHeight: '110%' }),
        x,
        top - 104,
      ),
      create(
        text(
          `${screen.built ? 'Di aplikasi' : 'Rancangan'}. ${screen.note}`,
          25,
          400,
          screen.built ? 'Aksi' : 'Redup',
          { width: W },
        ),
        x,
        top - 54,
      ),
    )
    frames.push(drawings.push(create(frameOf(screen), x, top)) - 1)
  })
  y += Math.ceil(group.screens.length / columns) * cell[1] + 160
}
const drawn = run(drawings)
const frameId = Object.fromEntries(screens.map((screen, i) => [screen.id, drawn[frames[i]].id]))

const cards = screens.flatMap((screen) =>
  cardsOf(screen).map((card) => ({
    ...card,
    screen,
    parent: frameId[screen.id],
    at: place[card.side],
    size: 'Laptop',
  })),
)
function addCards(list) {
  const placed = run(
    list.map(({ parent, at }) => [
      'instance.create',
      { component: made[0].id, parent, x: at[0], y: at[1] },
    ]),
  )
  run(
    list.map(({ properties, size }, i) => [
      'instance.setProperties',
      { ids: [placed[i].id], properties: { ...properties, Ukuran: size } },
    ]),
  )
  return placed.map((node) => node.id)
}
const cardIds = addCards(cards)

// ---- Prototype: arrow = short glance, Shift + arrow = hold, click a card = its command ----
const go = (id, trigger, to) => [
  'proto.interaction.add',
  {
    id,
    trigger,
    action: { type: 'navigate', dest: frameId[to] },
    transition: { type: 'smartAnimate' },
    durationMs: 220,
    easing: 'easeOut',
  },
]
const holdKey = { left: 'holdLeft', up: 'holdUp', right: 'holdRight' }
run([
  ...screens.flatMap((screen) =>
    Object.entries(screen.go ?? {}).map(([gesture, to]) => {
      if (gesture === 'click') return go(frameId[screen.id], { type: 'onClick' }, to)
      const side = sides.find((s) => s === gesture || holdKey[s] === gesture)
      return go(
        frameId[screen.id],
        { type: 'keyPress', key: gesture === side ? keys[side] : `Shift+${keys[side]}` },
        to,
      )
    }),
  ),
  ...cards.flatMap(({ screen, side }, i) => {
    const to = screen.go?.[side] ?? screen.go?.[holdKey[side]]
    return to ? [go(cardIds[i], { type: 'onClick' }, to)] : []
  }),
  ['proto.flow.add', { start: frameId.A1, name: 'Dari awal' }],
  ['proto.flow.add', { start: frameId.C1, name: 'Bertanya ke AI' }],
  ['proto.flow.add', { start: frameId.D1, name: 'Mencari video dan PDF' }],
  ['proto.flow.add', { start: frameId.F1, name: 'Menu dan pengaturan' }],
])

// ---- Phone ----
run([['page.add', { name: 'HP' }]])
const phoneFrames = run(
  phone.map(({ name, big, small, quiet, on, k = [], h = [] }, i) => {
    const align = quiet ? 'left' : 'center'
    const children = []
    if (on) {
      const side = sides.indexOf(on[0])
      children.push(
        wave(on[0], on[1], { short: Boolean(k[side]), long: Boolean(h[side]) }, [390, 844], 0.75),
      )
    }
    if (quiet)
      children.push(
        ...[
          [0, 522, 5, 80],
          [155, 0, 80, 5],
          [385, 522, 5, 80],
        ].map(([x, top, w, height]) => ({
          type: 'rectangle',
          name: 'Penanda',
          x,
          y: top,
          width: w,
          height,
          props: { fill: c('Bingkai'), cornerRadius: 3 },
        })),
      )
    children.push({
      ...box(
        'Isi',
        'vertical',
        16,
        [
          text(big, quiet ? 28 : 32, 700, 'Tinta', { width: 342, align, lineHeight: '125%' }),
          text(small, 20, 400, quiet ? 'Tinta' : 'Redup', {
            width: 342,
            align,
            lineHeight: '150%',
          }),
        ],
        { mainAlign: 'center' },
        { width: 342, height: quiet ? 844 : 330 },
      ),
      x: 24,
      y: quiet ? 0 : 150,
    })
    return create(
      {
        type: 'frame',
        name,
        width: 390,
        height: 844,
        props: {
          fill: c('Halaman'),
          clip: true,
          cornerRadius: 36,
          stroke: c('Garis'),
          strokeWeight: 2,
        },
        children,
      },
      i * 470,
      0,
    )
  }),
)
const phonePlace = { left: [10, 500], up: [135, 14], right: [260, 500] }
addCards(
  phone.flatMap((screen, i) =>
    cardsOf(screen).map((card) => ({
      ...card,
      parent: phoneFrames[i].id,
      at: phonePlace[card.side],
      size: 'HP',
    })),
  ),
)
run([
  create(
    text(
      'Browser HP adalah tujuan tambahan. Susunannya sama, pilihan kiri dan kanan turun ke sepertiga bawah.',
      22,
      400,
      'Redup',
      { width: 1400 },
    ),
    0,
    -70,
  ),
])

// ---- System page ----
run([['page.select', { index: 0 }]])
const at = []
const heading = (label, x, top) => at.push(create(text(label, 40, 700), x, top))
at.push(create(text('Sistem desain Vision AI', 96, 700, 'Tinta', { lineHeight: '110%' }), 100, 80))
at.push(
  create(
    text(
      'Satu bahasa untuk semua fitur: tiga arah, satu kartu pilihan, satu gelombang.',
      34,
      400,
      'Redup',
    ),
    100,
    210,
  ),
)
heading('Warna', 100, 330)
Object.entries(colors).forEach(([name, [value, use]], i) => {
  const x = 100 + (i % 5) * 330
  const top = 410 + Math.floor(i / 5) * 300
  at.push(
    create(
      {
        type: 'rectangle',
        name,
        width: 290,
        height: 120,
        props: { fill: c(name), cornerRadius: 20, stroke: c('Garis'), strokeWeight: 2 },
      },
      x,
      top,
    ),
  )
  at.push(
    create(text(`${name}  ${value}`, 22, 700), x, top + 136),
    create(text(use, 19, 400, 'Redup', { width: 290 }), x, top + 170),
  )
})
heading('Teks', 1860, 330)
at.push(
  create(
    box('Skala teks', 'vertical', 24, [
      text('Draf 52', 52, 700),
      text('Judul 40', 40, 700),
      text('Isi 28. Dibaca dari jarak laptop tanpa mendekat.', 28),
      text('Nama pilihan 27', 27, 700),
      text('Petunjuk 21', 21, 400, 'Redup'),
      text(
        'Aplikasi memakai Atkinson Hyperlegible Next. Berkas ini memakai Inter sampai huruf itu terpasang di laptop.',
        21,
        400,
        'Redup',
        { width: 760 },
      ),
    ]),
    1860,
    410,
  ),
)
heading('Kartu pilihan', 100, 1150)
at.push(
  create(
    text(
      'Diam, terbaca, siap, nonaktif. Ubah komponen ini dan semua layar ikut berubah.',
      24,
      400,
      'Redup',
    ),
    100,
    1210,
  ),
)
heading('Gelombang tatapan', 1860, 1150)
at.push(
  create(
    text('Tumpul berarti teruskan. Runcing berarti kembali ke tengah.', 24, 400, 'Redup'),
    1860,
    1210,
  ),
)
const has = { short: true, long: true }
;[
  ['read', 'Terbaca'],
  ['short', 'Singkat siap, 200 ms'],
  ['long', 'Tahan siap, 800 ms'],
].forEach(([moment, label], i) => {
  const x = 1860 + i * 400
  at.push(
    create(
      {
        type: 'frame',
        name: label,
        width: 360,
        height: 440,
        props: {
          fill: c('Halaman'),
          clip: true,
          cornerRadius: 24,
          stroke: c('Garis'),
          strokeWeight: 2,
        },
        children: [wave('left', moment, has, [720, 440], 0.7)],
      },
      x,
      1280,
    ),
  )
  at.push(create(text(label, 24, 700), x, 1740))
})
heading('Blok jawaban AI', 100, 1880)
at.push(
  create(
    text(
      'AI hanya mengisi blok ini. Ukuran, posisi dan kendali tetap milik aplikasi.',
      24,
      400,
      'Redup',
    ),
    100,
    1940,
  ),
)
;[
  [
    'Teks',
    [title('Judul bagian'), para('Paragraf pendek yang muat dalam satu layar tanpa digulir.')],
  ],
  ['Urutan', [steps(['Langkah pertama.', 'Langkah kedua.', 'Langkah ketiga.'])]],
  [
    'Perbandingan',
    [
      table('Hal A', 'Hal B', [
        ['Aspek', 'Nilai A', 'Nilai B'],
        ['Aspek lain', 'Nilai A', 'Nilai B'],
      ]),
    ],
  ],
  [
    'Hal bernama',
    [
      points([
        ['Nama', 'Satu kalimat penjelas.'],
        ['Nama lain', 'Satu kalimat penjelas.'],
      ]),
    ],
  ],
].forEach(([label, children], i) => {
  const x = 100 + (i % 3) * 920
  const top = 2020 + Math.floor(i / 3) * 440
  at.push(
    create(text(label, 26, 700, 'Aksi'), x, top),
    create(box(label, 'vertical', 24, children), x, top + 56),
  )
})
at.push(
  create(text('Draf, status dan menunggu', 26, 700, 'Aksi'), 1020, 2460),
  create(
    box(
      'Draf dan status',
      'vertical',
      24,
      [draft('fase', 'bukan'), hint('bukan · bulan · hujan', 'center'), ready('A–I'), eye()],
      { crossAlign: 'center' },
    ),
    1020,
    2516,
  ),
)
at.push(
  create(text('Aturan yang berlaku di semua layar', 26, 700, 'Aksi'), 1940, 2460),
  create(
    box(
      'Aturan',
      'vertical',
      16,
      [
        'Satu gerak selesai, satu tindakan.',
        'Tahan selalu disebut di kartu, tidak pernah tersembunyi.',
        'Atas selalu jalan kembali atau menu.',
        'Mengirim dan mencari selalu menunggu persetujuan.',
        'Sinyal hilang membatalkan gerak dan menyimpan draf.',
        'Saat membaca dan menonton, lirikan singkat mati.',
      ].map((rule) => text(rule, 26, 400, 'Tinta', { width: 780 })),
    ),
    1940,
    2516,
  ),
)
run(at)

copyFileSync(file, out)
console.log(JSON.stringify({ out, folder, screens: screens.length, cards: cardIds.length, layar }))
