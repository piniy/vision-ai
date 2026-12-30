# Vision AI

**Mengetik, bertanya, membaca, dan menonton dengan kendali mata.**

Vision AI adalah proyek aplikasi web berbahasa Indonesia untuk orang yang mengandalkan gerakan mata sebagai cara utama atau satu-satunya untuk berinteraksi dengan perangkat. Tantangan utamanya adalah membedakan lirikan untuk memilih dari gerakan mata saat membaca atau mengikuti gambar di layar.

**Yang bisa dicoba sekarang** adalah [alur bertanya ke AI](#menjalankan-web-lokal): mengetik dengan tiga arah lirikan, meninjau, mengirim, membaca jawaban per halaman, lalu bertanya lagi. Alur ini berjalan dengan webcam atau tombol panah. Ketepatan pada webcam fisik belum diukur. Pencarian video dan pembaca PDF masih dalam rancangan.

[Status pengembangan](PROGRESS.md) · [Peta proyek](#peta-proyek) · [Rencana pengembangan](ROADMAP.md)

## Cara kerja kendali mata

Di ruang latihan, pengguna memilih satu dari tiga arah dengan gerakan yang disengaja. Misalnya, untuk memilih **kiri**, mulai dengan melihat ke tengah, lirik ke luar tepi kiri layar sebentar, lalu kembali ke tengah. Urutan yang sama berlaku untuk **atas** dan **kanan**.

| Gerakan atau kondisi | Respons yang diharapkan |
|---|---|
| Membaca label di tepi layar | Hitungan pilihan tetap sama. |
| Menahan lirikan ke satu arah lalu kembali ke tengah | Hitungan bertambah satu kali. |
| Menahan lirikan ke atas lebih lama lalu kembali ke tengah | Sistem mengenali perintah Menu. |
| Pelacakan terputus di tengah gerakan | Sistem membatalkan pilihan. Setelah tatapan stabil di tengah, pengguna bisa memulai gerakan baru. |

Tatapan di tengah saja tidak memilih apa pun. [Spesifikasi latihan](specs/interaction/F01-selection/S03-webcam-input.md) menjelaskan bagaimana sistem membedakan arah, durasi, dan kehilangan sinyal.

## Tujuan pengalaman pengguna

Bayangkan seseorang ingin tahu mengapa bentuk Bulan tampak berubah. Dalam [skenario pertama](docs/PRODUCT.md#b2--tugas-pertama), ia mengetik “fase bulan”, memeriksa pertanyaannya, lalu mengirimkannya ke chat. Setelah membaca jawaban per bagian, ia memilih **Tanya lagi** dan mengetik “kenapa bentuknya berubah”. Chat mempertahankan konteks Bulan sehingga ia bisa langsung melanjutkan percakapan.

Rancangan ini juga memberi pengguna pilihan untuk mendalami topik yang sama melalui media lain.

- **Keyboard tiga arah** menampilkan kelompok karakter. Pengguna bisa mengetik sendiri, menerima satu saran, atau mengembalikan tulisan asli sebelum mengirim.
- **Tools → Video** memungkinkan pengguna meninjau kueri, membandingkan hasil YouTube satu per satu, memutar video, lalu kembali ke hasil tanpa mengetik ulang.
- **Tools → PDF** menyediakan pencarian dalam katalog. Pengguna bisa memilih dokumen, memperbesar halaman, membuka chat tentang isi PDF, lalu kembali ke posisi baca.

**Target kemandirian** dimulai sejak kalibrasi. Pendamping boleh membantu membuka situs, mengatur kamera, login, dan memberikan izin kamera. Setelah itu, pengguna diharapkan bisa menyelesaikan tugas, membatalkan pilihan, beristirahat, dan melanjutkan tanpa bantuan tangan. Target ini belum diuji untuk alur lengkap. Laptop menjadi perangkat utama. Kendali mata di browser HP masih perlu diuji terpisah.

## Menjalankan web lokal

Gunakan Node.js 24 dan npm 11. Dari direktori utama repositori, jalankan perintah berikut.

```sh
npm ci
npm run gaze:setup
npm run dev
```

Saat pertama kali dijalankan, [skrip persiapan](apps/web/scripts/setup-gaze.mjs) membutuhkan internet untuk mengunduh model. Skrip memeriksa checksum dan menyiapkan aset di `apps/web/public/gaze-assets/`. Skrip juga mengunduh [daftar kata Indonesia dari FrequencyWords](apps/web/public/lexicon/ATTRIBUTION.txt), berlisensi CC BY-SA 4.0.

Buka [Vision AI](http://127.0.0.1:3000) di Chrome atau Edge pada laptop, lalu pilih **Mulai kendali mata**. Tanpa kamera, gunakan tombol panah kiri, atas, dan kanan. Tahan tombol sekitar 1 detik untuk pilihan bergaris putus.

### Menghubungkan model AI

Jawaban berasal dari server yang kompatibel dengan API OpenAI. Tanpa pengaturan, aplikasi mencari Ollama dengan model `qwen3:4b` di laptop ini, sehingga pertanyaan tidak keluar dari perangkat. Untuk server lain, salin [contoh pengaturan](apps/web/.env.example) menjadi `apps/web/.env.local`. Bila model tidak berjalan, pertanyaan tetap tersimpan dan layar menawarkan **Coba lagi** atau **Sunting**.

### Mengaktifkan pencarian web

Buat akun di [Tavily](https://tavily.com), lalu isi `TAVILY_API_KEY` di `apps/web/.env.local`. Kueri baru dikirim setelah pengguna memilih **Cari**. Tanpa kunci, layar memberi tahu bahwa pencarian tidak berhasil.

### Mengaktifkan pencarian YouTube

Aktifkan YouTube Data API v3 di [Google Cloud](https://console.cloud.google.com), buat kunci API yang dibatasi untuk API itu, lalu isi `YOUTUBE_API_KEY` di `apps/web/.env.local`. Batas bawaannya 100 pencarian per hari. Untuk hasil contoh dari `npm run ai:sample`, isi `YOUTUBE_API_KEY=contoh` dan `YOUTUBE_API_URL=http://127.0.0.1:11435/youtube`.

### Menambah PDF

1. Simpan berkas sebagai `apps/web/public/documents/<id>.pdf`. Pakai hanya dokumen yang izinnya jelas.
2. Tambahkan judul, penerbit, pembeda dan lisensinya di `catalog.json` pada folder yang sama.
3. Jalankan perintah ini untuk membaca ukuran dan teks tiap halaman.

```powershell
npm run documents:prepare
```

### Mengakhiri server

Untuk menghentikan server, tekan `Ctrl+C`. Untuk menjalankan versi produksi secara lokal, gunakan `npm run build` lalu `npm start`.

### Latihan webcam laptop

1. Di [halaman latihan](http://127.0.0.1:3000/gaze), biarkan mode **MobileGaze · satu tatapan ke tengah**. Klik **Mulai kamera**, izinkan akses kamera, lalu lihat titik biru sekitar 2 detik.
2. Lakukan gestur yang diminta di tengah layar, lalu kembali ke tengah. Halaman menghitung gestur yang sesuai dan yang salah.
3. Baca label di tepi layar seperti biasa, tanpa melakukan gestur pilihan. Perhatikan apakah hitungan berubah.
4. Pilih **Hentikan kamera**, lalu ulangi langkah 1–3 dengan mode **MediaPipe · 7 titik kalibrasi**. Bandingkan hitungan sesuai dan salah kedua mode. **SaccadeJS** dan **Geometri 3D** hanya pembanding.
5. Setelah selesai, pilih **Hentikan kamera**.

Pada mode dengan kalibrasi, lirikan yang terlalu dekat dengan batas baca mengulang kalibrasi sendiri. Bila aset model gagal dimuat, periksa hasil `npm run gaze:setup` dan jalankan kembali perintah itu sebelum membuka ulang halaman.

## Menjalankan simulasi lokal

Untuk memeriksa logika pemilihan tanpa webcam, jalankan `npm ci` sekali dari direktori utama jika dependensi belum terpasang. Simulasi tidak memerlukan `gaze:setup` atau server web.

```sh
npm test
```

Tes menggunakan sampel sintetis dan mengganti riwayat lokal di `.gesture-trace.jsonl`. Lihat [contoh urutan gerakan dan aksi](specs/interaction/F01-selection/S01-single-selection.md) untuk memahami hasil yang diharapkan.

Untuk memeriksa format, lint, tipe, dan build aplikasi, jalankan rangkaian berikut.

```sh
npm run format:check
npm run lint
npm run typecheck
npm run build
```

Gunakan `npm run format` untuk merapikan kode web dan konfigurasi. Lihat [catatan verifikasi fondasi web](specs/interaction/F01-selection/S02-web-foundation.md).

## Melihat tampilan tanpa kamera dan model AI

Jalankan server jawaban contoh di satu terminal. Jawabannya selalu sama, apa pun pertanyaannya.

```sh
npm run ai:sample
```

Isi `VISION_AI_BASE_URL=http://127.0.0.1:11435/v1` di `apps/web/.env.local`, lalu jalankan `npm run dev`. Untuk hasil pencarian contoh, isi juga `TAVILY_API_KEY=contoh` dan `TAVILY_SEARCH_URL=http://127.0.0.1:11435/search`. Pakai tombol panah sebagai pengganti lirikan dan tahan untuk pilihan bertanda Tahan. Hapus baris itu untuk kembali ke Ollama.

## Arsitektur dan privasi

Prototipe web menggunakan Next.js, React, dan TypeScript. Halaman latihan memproses gambar webcam dan memperkirakan arah tatapan di perangkat pengguna dengan MediaPipe dan ONNX Runtime Web.

Dalam [rancangan platform web hybrid](ARCHITECTURE.md#platform-web-hybrid), pengenalan gestur dan bantuan mengetik juga berjalan di perangkat. Server menangani permintaan daring yang disetujui pengguna. Mengirim pertanyaan ke chat dan menjalankan pencarian merupakan dua tindakan terpisah. Rancangan awal membatasi setiap pengguna pada satu sesi aktif tanpa penelusuran riwayat chat.

## Apa yang sudah diuji?

[Catatan pengujian webcam](specs/interaction/F01-selection/S03-webcam-input.md) mencakup simulasi arah tatapan, pembatalan saat sinyal hilang, dan pemuatan model di browser dengan masukan sintetis. Pengujian tersebut memeriksa respons perangkat lunak terhadap masukan yang sudah ditentukan.

**Pertanyaan yang masih terbuka** adalah seberapa sering pembacaan teks memicu pilihan yang tidak disengaja dan seberapa besar lirikan yang diperlukan untuk setiap arah. Langkah berikutnya adalah membandingkan ketiga mode dengan webcam fisik pada laptop yang sama. Akurasi, waktu respons nyata, dan kenyamanan penggunaan belum terukur secara memadai.

## Peta proyek

| Untuk memahami | Baca |
|---|---|
| Tujuan, batas dan perjalanan pengguna | [Brief produk](docs/PRODUCT.md) |
| Cara mengetik, memilih, membatalkan dan beristirahat | [Interaksi tatapan](docs/INTERACTION.md) |
| Cara menerima koreksi dan melengkapi kalimat dengan tiga arah | [Bantuan menulis dan dua sketsa layar](docs/WRITING_ASSIST.md) |
| Batas modul, data dan wewenang AI | [Arsitektur](ARCHITECTURE.md) |
| Pemilihan komponen, ikon, gambar, SDK dan alat lain | [Gunakan yang sudah ada](docs/REUSE.md) |
| Sumber, pilihan model, perangkat dan eksperimen | [Ringkasan riset](Riset/README.md) |
| Urutan pekerjaan dan status hari ini | [Roadmap](ROADMAP.md) · [Progres](PROGRESS.md) |
| Aturan kerja dan asal polanya | [AGENTS](AGENTS.md) · [Workflow](docs/WORKFLOW.md) · [Standar pengembangan](docs/CODING_STANDARDS.md) · [Referensi repo](docs/REFERENCES.md) |
| Contoh spesifikasi yang bisa ditinjau | [Pemilihan satu kali](specs/interaction/F01-selection/S01-single-selection.md) |
