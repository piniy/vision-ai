# S04 · Video, halaman PDF dan klarifikasi di dalam jawaban

**Status:** Berjalan dengan pilihan di layar dan jawaban contoh. Teks, langkah dan pilihan lanjutan sudah dicoba dengan Qwen3 4B lewat API. Kartu video, kartu PDF dan klarifikasi belum. Webcam fisik belum diuji.

Jawaban chat memakai tiga blok tambahan. Model hanya menyebut nomor dari daftar yang diberikan aplikasi. Isi kartu, arah gestur dan tindakan ditentukan aplikasi di [offers.ts](../../../apps/web/src/chat/offers.ts) dan [options.ts](../../../apps/web/src/session/options.ts).

## Kriteria

1. Kartu video hanya berisi video dari pencarian yang sudah disetujui pengguna. Nomor yang tidak ada di daftar dibuang.
2. Putar membuka pemutar yang sama. Ke jawaban kembali ke kartu, dan hasil pencarian video tidak berubah.
3. Kartu PDF menampilkan kutipan hanya bila kalimatnya ada di halaman itu.
4. Buka hlm. membuka dokumen dan halaman yang tepat. Tahan kiri di menu PDF kembali ke jawaban.
5. Klarifikasi hanya menawarkan hal yang kata rujukannya ada di percakapan atau PDF. Dua pilihan tampil sekaligus.
6. Memilih arti membuka layar Kirim, belum mengirim. Sunting mengembalikan pertanyaan asli bila tidak ada draf lain.
7. Layar tinjau memberi tahu bila judul video ikut dikirim ke model AI.
8. Jawaban kosong tidak pernah dianggap selesai. Server meminta sekali lagi, lalu layar menawarkan Coba lagi.
9. Halaman PDF hanya ditawarkan ke model bila memuat paling sedikit separuh kata pokok pertanyaan.
10. Jawaban chat diakhiri pilihan lanjutan. Bila usulannya gagal, jawaban tetap utuh.

## Bukti

| Diperiksa | Cara | Hasil |
|---|---|---|
| Kriteria 1–6 | [offers.test.ts](../../../apps/web/src/chat/offers.test.ts) | Lulus |
| Kriteria 1–7 | Browser 1366 × 768, tombol pilihan diklik, server jawaban contoh dan pemutar YouTube asli | Berjalan tanpa kesalahan konsol. Pilihan contoh yang tidak ada di percakapan tidak tampil |
| Kriteria 8–10 | [block-stream.test.ts](../../../apps/web/src/server/block-stream.test.ts) dan [offers.test.ts](../../../apps/web/src/chat/offers.test.ts) | Lulus |

## Perbaikan dengan model sungguhan

Dicoba 29 Desember 2026 dengan Qwen3 4B Instruct 2507 lewat API aplikasi, bukan lewat layar.

- **Penyebab jawaban kosong** — Model kadang menutup daftar tepat setelah membukanya. Teramati langsung pada permintaan pilihan lanjutan. Skema kini meminta paling sedikit satu isi.
- **PDF tidak terkait** — "cara membuat teh manis" cocok dengan judul "Cara Kerja Mata" hanya karena kata "cara".
- **Pilihan lanjutan** — Diminta terpisah setelah jawaban, karena model tidak menuliskannya sendiri.
- **Hasil** — Setelah perbaikan akhir, lima dari lima pertanyaan mendapat jawaban dan pilihan lanjutan dalam 10–23 detik.
- **Mutu isi** — Belum dinilai. Satu jawaban keliru menyebut udara memantulkan cahaya merah.

## Belum diuji

- Kartu video, kartu PDF dan klarifikasi dengan model AI sungguhan: apakah nomor, kutipan dan kata rujukannya tepat.
- Webcam fisik dan ukuran layar ponsel.
- Klarifikasi pada tanya jawab PDF di browser.

## Batas

- Kartu video hanya muncul setelah ada pencarian video pada sesi yang sama. AI belum bisa mengusulkan pencarian baru.
- Paling banyak dua halaman PDF yang cocok dengan pertanyaan dikirim ke model AI pada tiap pertanyaan chat.
- Kata rujukan yang cocok membuktikan hal itu ada di konteks, bukan bahwa tafsir AI benar.
- Kalimat yang dikutip belum disorot di halaman PDF.
