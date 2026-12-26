# Vision AI

**Mengetik, bertanya, membaca, dan menonton dengan kendali mata.**

Vision AI adalah proyek aplikasi web berbahasa Indonesia untuk orang yang mengandalkan gerakan mata sebagai cara utama atau satu-satunya untuk berinteraksi dengan perangkat. Tantangan utamanya adalah membedakan lirikan untuk memilih dari gerakan mata saat membaca atau mengikuti gambar di layar.

**Status pengembangan** — Cabang `main` memuat dokumentasi produk. Di [cabang dev](https://github.com/piniy/vision-ai/tree/dev) tersedia fondasi web dan simulasi pemilihan tanpa kamera. Latihan webcam masih dikembangkan secara lokal. Keyboard, chat AI, pencarian video, dan pembaca PDF masih dalam rancangan.

[Menjalankan simulasi](#menjalankan-simulasi-lokal) · [Peta proyek](#peta-proyek) · [Progres pengembangan](https://github.com/piniy/vision-ai/blob/dev/PROGRESS.md)

## Cara kerja kendali mata

Di ruang latihan, pengguna memilih satu dari tiga arah dengan gerakan yang disengaja. Misalnya, untuk memilih **kiri**, mulai dengan melihat ke tengah, lirik ke luar tepi kiri layar sebentar, lalu kembali ke tengah. Urutan yang sama berlaku untuk **atas** dan **kanan**.

| Gerakan atau kondisi | Respons yang diharapkan |
|---|---|
| Membaca label di tepi layar | Hitungan pilihan tetap sama. |
| Menahan lirikan ke satu arah lalu kembali ke tengah | Hitungan bertambah satu kali. |
| Menahan lirikan ke atas lebih lama lalu kembali ke tengah | Sistem mengenali perintah Menu. |
| Pelacakan terputus di tengah gerakan | Sistem membatalkan pilihan. Setelah tatapan stabil di tengah, pengguna bisa memulai gerakan baru. |

Tatapan di tengah saja tidak memilih apa pun. [Spesifikasi pemilihan](https://github.com/piniy/vision-ai/blob/dev/specs/interaction/F01-selection/S01-single-selection.md) menjelaskan urutan gerakan yang menghasilkan satu aksi dan kondisi yang membatalkannya.

## Tujuan pengalaman pengguna

Bayangkan seseorang ingin tahu mengapa bentuk Bulan tampak berubah. Dalam [skenario pertama](https://github.com/piniy/vision-ai/blob/dev/docs/PRODUCT.md#b2--tugas-pertama), ia mengetik “fase bulan”, memeriksa pertanyaannya, lalu mengirimkannya ke chat. Setelah membaca jawaban per bagian, ia memilih **Tanya lagi** dan mengetik “kenapa bentuknya berubah”. Chat mempertahankan konteks Bulan sehingga ia bisa langsung melanjutkan percakapan.

Rancangan ini juga memberi pengguna pilihan untuk mendalami topik yang sama melalui media lain.

- **Keyboard tiga arah** menampilkan kelompok karakter. Pengguna bisa mengetik sendiri, menerima satu saran, atau mengembalikan tulisan asli sebelum mengirim.
- **Tools → Video** memungkinkan pengguna meninjau kueri, membandingkan hasil YouTube satu per satu, memutar video, lalu kembali ke hasil tanpa mengetik ulang.
- **Tools → PDF** menyediakan pencarian dalam katalog. Pengguna bisa memilih dokumen, memperbesar halaman, membuka chat tentang isi PDF, lalu kembali ke posisi baca.

**Target kemandirian** dimulai sejak kalibrasi. Pendamping boleh membantu membuka situs, mengatur kamera, login, dan memberikan izin kamera. Setelah itu, pengguna diharapkan bisa menyelesaikan tugas, membatalkan pilihan, beristirahat, dan melanjutkan tanpa bantuan tangan. Target ini belum diuji untuk alur lengkap. Laptop menjadi perangkat utama. Kendali mata di browser HP masih perlu diuji terpisah.

## Menjalankan simulasi lokal

Gunakan Git, Node.js 24, dan npm 11. Untuk mencoba simulasi tanpa webcam, ambil cabang `dev` dan jalankan tes dari direktori utama proyek.

```sh
git clone --branch dev https://github.com/piniy/vision-ai.git
cd vision-ai
npm ci
npm test
```

Jika sudah memiliki salinan cabang `dev`, cukup jalankan dua perintah npm di atas. Simulasi berjalan di terminal. Untuk membuka halaman pengembangan web, jalankan `npm run dev` lalu buka [Vision AI](http://127.0.0.1:3000). Hentikan server dengan `Ctrl+C`.

Tes menggunakan sampel sintetis dan mengganti riwayat lokal di `.gesture-trace.jsonl`. Lihat [contoh urutan gerakan dan aksi](https://github.com/piniy/vision-ai/blob/dev/specs/interaction/F01-selection/S01-single-selection.md) untuk memahami hasil yang diharapkan.

Untuk memeriksa format, lint, tipe, dan build aplikasi, jalankan rangkaian berikut.

```sh
npm run format:check
npm run lint
npm run typecheck
npm run build
```

Gunakan `npm run format` untuk merapikan kode web dan konfigurasi. Lihat [catatan verifikasi fondasi web](https://github.com/piniy/vision-ai/blob/dev/specs/interaction/F01-selection/S02-web-foundation.md).

## Arsitektur dan privasi

Fondasi web di cabang `dev` menggunakan Next.js, React, dan TypeScript. Prototipe webcam lokal membandingkan MobileGaze tanpa kalibrasi dengan MediaPipe menggunakan kalibrasi. Keduanya memproses gambar kamera di perangkat pengguna.

Dalam [rancangan platform web hybrid](https://github.com/piniy/vision-ai/blob/dev/ARCHITECTURE.md#platform-web-hybrid), pengenalan gestur dan bantuan mengetik juga berjalan di perangkat. Server menangani permintaan daring yang disetujui pengguna. Mengirim pertanyaan ke chat dan menjalankan pencarian merupakan dua tindakan terpisah. Rancangan awal membatasi setiap pengguna pada satu sesi aktif tanpa penelusuran riwayat chat.

## Apa yang sudah diuji?

Dalam [simulasi pemilihan](https://github.com/piniy/vision-ai/blob/dev/specs/interaction/F01-selection/S01-single-selection.md), sampel sintetis digunakan untuk memeriksa apakah satu gestur menghasilkan satu aksi, apakah kehilangan sinyal membatalkan pilihan, dan kapan sistem siap menerima gestur baru.

**Pertanyaan yang masih terbuka** adalah seberapa sering pembacaan teks memicu pilihan yang tidak disengaja dan seberapa besar lirikan yang diperlukan untuk setiap arah. Langkah berikutnya adalah membandingkan kedua mode dengan webcam fisik pada laptop yang sama. Akurasi, waktu respons nyata, dan kenyamanan penggunaan belum terukur secara memadai.

## Peta proyek

| Untuk memahami | Baca |
|---|---|
| Tujuan, batas dan perjalanan pengguna | [Brief produk](docs/PRODUCT.md) |
| Cara mengetik, memilih, membatalkan dan beristirahat | [Interaksi tatapan](docs/INTERACTION.md) |
| Cara menerima koreksi dan melengkapi kalimat dengan tiga arah | [Bantuan menulis dan dua sketsa layar](docs/WRITING_ASSIST.md) |
| Batas modul, data dan wewenang AI | [Arsitektur](ARCHITECTURE.md) |
| Pemilihan komponen, ikon, gambar, SDK dan alat lain | [Gunakan yang sudah ada](docs/REUSE.md) |
| Sumber, pilihan model, perangkat dan eksperimen | [Ringkasan riset](Riset/README.md) |
| Urutan pekerjaan dan status pengembangan | [Roadmap](ROADMAP.md) · [Progres](https://github.com/piniy/vision-ai/blob/dev/PROGRESS.md) |
| Aturan kerja dan asal polanya | [AGENTS](AGENTS.md) · [Workflow](docs/WORKFLOW.md) · [Standar pengembangan](docs/CODING_STANDARDS.md) · [Referensi repo](docs/REFERENCES.md) |
| Contoh spesifikasi yang bisa ditinjau | [Pemilihan satu kali](https://github.com/piniy/vision-ai/blob/dev/specs/interaction/F01-selection/S01-single-selection.md) |
