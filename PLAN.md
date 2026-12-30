# Vision AI · Rencana realisasi

Disusun ulang 29 Desember 2026 dari ide di proposal RETRA dan kode yang sudah ada. Berisi mekanisme, fitur, pilihan alat dan urutan membangun. Status harian ada di [PROGRESS](PROGRESS.md).

## Arah yang disepakati 31 Desember 2026

Bagian ini menggantikan isi di bawahnya dan dokumen lain bila bertentangan. Belum diterapkan atau diuji.

**Produk.** Produk nyata, bukan sekadar demo. Web punya tiga bagian: Vision AI, Percakapan dan Kontrol IoT. Prioritasnya kendali yang mudah, cepat dan responsif, umpan balik yang jelas, serta tampilan khusus untuk chat, keluaran AI SDK, PDF dan pemutar YouTube.

**Gaze.**
- Ambang atas dari 25° ke 15° dan samping dari 20° ke 16° dari titik tengah, dengan preset Rendah, Normal dan Tinggi di Menu.
- Saklar percobaan untuk mematikan syarat kembali ke tengah, terpisah dari preset. Saat mati, lirikan yang ditahan sebentar langsung memilih, dan mata harus keluar dari zona itu sebelum arah yang sama terpicu lagi.
- Aksi yang sering dipakai pindah dari tahan ke lirikan biasa, terutama yang memakai tahan atas. Layar baca dan video tetap memakai gestur tahan.

**Keyboard ternary bertingkat.** Setiap karakter selalu tiga lirikan: kelompok (A–I, J–R, S–spasi), lalu tiga huruf (mis. ABC, DEF, GHI), lalu satu huruf. Spasi ada di kelompok ketiga (S–U, V–X, YZ spasi). Tahan kiri untuk mundur satu langkah atau hapus. Saran teratas selalu tampil dan diterima dengan tahan kanan. Tahan atas membuka Menu: saran lain, angka, tinjau dan kirim. Saran kata dari kamus lokal, saran kalimat dari model AI.

**Percakapan.** Ketik lalu dibacakan dengan model TTS. Utamakan model di laptop bila suara Indonesianya cukup baik. Pilih dari dua atau tiga kandidat setelah didengarkan.

**Kontrol IoT.** Saklar dengan ESP32 dan relai 4 saluran lewat MQTT, diuji dulu dengan LED. Sambungan listrik rumah dikerjakan teknisi. Acuan kode: `devices.py` di proyek Okulora.

**Mulai baru.** Pertahankan mesin (gaze, filter gestur, rute server, logika PDF dan YouTube). Bangun ulang tampilan dan navigasi. 105 layar lama diabaikan. Tampilan diawali tiga arah visual untuk layar ketik dan chat, berupa prototipe yang bisa dicoba dengan tombol panah.

**Urutan.** Gaze, keyboard dan chat, PDF dan YouTube, lalu Percakapan dan IoT.

## Mekanisme bersama

Semua fitur memakai aturan yang sama, sehingga pengguna hanya belajar sekali.

1. **Tiga arah.** Kiri, atas, kanan. Lirik melewati tepi layar, lalu kembali ke tengah untuk menjalankan.
2. **Layar menentukan arti gestur.** Setiap layar mendaftarkan paling banyak tiga pilihan singkat dan tiga pilihan tahan di `session/options.ts`. Gestur yang tidak ditawarkan dibatalkan.
3. **Saat membaca atau menonton, hanya gestur tahan yang aktif.**
4. **Teks keluar dari laptop hanya setelah ditinjau.** Berlaku untuk pertanyaan, kueri web, kueri video dan pesan yang dibacakan. Satu pengecualian: draf dikirim saat pengguna memilih [Rapikan kalimat](#rapikan-kalimat).
5. **Kembali selalu memulihkan posisi.** Draf, halaman PDF, hasil video dan bagian jawaban tetap ada.
6. **Sinyal hilang membatalkan gestur.** Tidak ada perintah yang berjalan dari sinyal yang hilang.

## Fitur utama

| Fitur | Alur | Alat yang dipakai | Perlu persetujuan |
|---|---|---|---|
| Kendali mata | Lihat titik tengah → lirik ke luar layar → kembali ke tengah | MobileGaze sebagai bawaan (izin distribusi belum diperiksa), MediaPipe untuk kalibrasi lengkap, [SaccadeJS](Riset/01-Catatan/Sumber.md#saccadejs) (MIT) sebagai kandidat pengganti | Tidak ada |
| Chat AI | Ketik → Tinjau → Kirim → baca per bagian → Tanya lagi | AI SDK 7, keluaran per bagian berjudul dengan Zod | Akun AI berbayar, atau model lokal |
| Pencarian web | Kueri → Tinjau → jawaban dengan sumber | Tavily. Menerima kueri persis seperti yang disetujui | Akun Tavily, 1.000 kredit gratis per bulan |
| PDF | Katalog → baca → tanya isi → buka halaman yang dikutip → kembali | react-pdf (MIT) dan teks per halaman | Lisensi tiap dokumen di katalog |
| YouTube | Kueri → Tinjau → satu hasil per layar → putar → kembali | YouTube Data API dan IFrame Player API | Proyek dan kunci Google Cloud, 100 pencarian per hari |
| Login | Pendamping masuk sekali, sesi bertahan 90 hari | Better Auth (MIT) dan SQLite | Tidak ada untuk email dan kata sandi |
| Bacakan pesan | Ketik → Tinjau → Bacakan | Web Speech API, suara Indonesia di Edge | Teks diproses layanan suara daring |
| Stopkontak | Pilih → konfirmasi → tunggu balasan | ESPHome, Mosquitto, mqtt.js | Pembelian ESP32, relai dan lampu tegangan rendah |

### Rapikan kalimat

**Disetujui pemilik produk 29 Desember 2026.** [Dibuat](specs/keyboard/F02-writing-assist/S03-tidy-sentence.md) dan dicoba dengan jawaban contoh, belum dengan model AI. Pengguna dapat meminta AI menyusun kata kunci menjadi kalimat, misalnya "besok dokter jam" menjadi "Besok saya ke dokter jam berapa?".

- Draf hanya dikirim ke AI daring saat pengguna memilih Rapikan kalimat. Label menyebutkan bahwa draf akan dikirim. Prediksi kata saat mengetik tetap lokal.
- `Output.object` dari AI SDK mengembalikan paling banyak tiga usulan. Pengguna memilih satu atau mempertahankan draf asli.
- Usulan yang dipilih kembali ke Tinjau. Tidak ada yang terkirim sebagai pertanyaan atau dibacakan otomatis.

### Batas yang mengubah rancangan

- **Lirikan bukan klik.** Browser mensyaratkan klik asli sebelum suara video dan `speak()`. Klik pendamping pada Mulai kendali mata diharapkan membuka izin itu selama halaman tidak dimuat ulang. Satu klik di halaman sudah terbukti cukup untuk memutar video di Edge. Untuk `speak()` belum dicoba.
- **Pemutar YouTube tidak boleh tertutup.** [Aturan YouTube](https://developers.google.com/youtube/terms/required-minimum-functionality) melarang lapisan di atas pemutar. Pilihan gestur harus berada di luar bingkai video.
- **Tidak ada transkrip YouTube.** [Unduhan takarir](https://developers.google.com/youtube/v3/docs/captions/download) hanya untuk pemilik video. Pakai takarir bawaan pemutar.
- **Pencarian bawaan penyedia AI tidak dipakai.** Model bisa menulis kueri yang belum disetujui pengguna.
- **Tidak perlu basis data vektor.** Kirim teks dokumen pendek langsung, dan pakai MiniSearch untuk dokumen panjang. Server memeriksa bahwa kutipan memang ada di halaman yang disebut. PDF hasil pindai ditunda.
- **Status lampu berasal dari balasan.** Tanpa balasan, tampilkan "Status belum diketahui" dan jangan mengulang perintah. Rangkaian listrik rumah hanya dikerjakan teknisi bersertifikat.
- **Data.** Jangan menyimpan gambar kamera atau label disabilitas. Data kesehatan dan anak termasuk [data pribadi spesifik](https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022).

### Model AI

Harga resmi per satu juta token, diperiksa 29 Desember 2026: [GPT-6 Luna](https://developers.openai.com/api/docs/pricing) dan [Claude Haiku 5.5](https://platform.claude.com/docs/en/about-claude/pricing) masing-masing USD 0,10 masuk dan 0,50 keluar. [Gemini 3.1 Flash-Lite](https://ai.google.dev/gemini-api/docs/pricing) USD 0,25 dan 1,50. Bandingkan dua yang pertama dengan pertanyaan bahasa Indonesia yang sama. Model lokal tetap bisa dipakai lewat pengaturan server, tetapi kecepatannya di laptop ini belum diuji.

## Arsitektur

Satu proses Next.js di laptop. Stopkontak ada di jaringan lokal, jadi server di internet tidak bisa menjangkaunya tanpa jembatan.

```mermaid
flowchart LR
  subgraph Browser
    K[Kamera dan worker] --> G[Filter gestur]
    G --> S[Sesi dan pilihan layar]
    S --> L[Keyboard, pembaca, PDF, pemutar, suara]
  end
  subgraph Server["Server Next.js di laptop"]
    R[Rute dengan validasi Zod] --> D[(SQLite)]
  end
  S -- teks yang disetujui --> R
  R --> A[Model AI]
  R --> T[Tavily]
  R --> Y[YouTube Data API]
  R --> M[Mosquitto] --> E[ESP32]
```

| Rute | Masukan | Hasil |
|---|---|---|
| `/api/chat` | Pertanyaan dan riwayat singkat | Bagian jawaban, mengalir satu per satu. Sudah ada dalam bentuk teks |
| `/api/search` | Kueri yang disetujui | Bagian jawaban dan daftar sumber |
| `/api/videos` | Kueri yang disetujui | Beberapa hasil sekaligus, ditelusuri tanpa panggilan baru |
| `/api/documents/[id]/ask` | Pertanyaan | Jawaban dan nomor halaman yang terverifikasi |
| `/api/plug` | Nyala atau mati | Status dari perangkat, atau belum diketahui |
| `/api/auth/[...all]` | Better Auth | Sesi |

Clerk, Supabase, Redis, basis data vektor dan Home Assistant tidak dibutuhkan sekarang.

## Urutan membangun

Satu fitur pada satu waktu, sesuai [workflow](docs/WORKFLOW.md#satu-fitur-aktif).

1. **Kendali mata.** Bandingkan MediaPipe dan SaccadeJS di webcam fisik. Uji juga izin suara dari satu klik.
2. **Chat per bagian** dan layar awal Tools, Ketik, Menu.
3. **Bacakan pesan.**
4. **PDF.** [Dibangun lebih dulu](specs/documents/F01-pdf/S01-read-and-ask.md) atas permintaan pemilik produk. Belum diuji dengan webcam dan model AI.
5. **Pencarian web.** [Dibuat](specs/search/F01-web/S01-approved-search.md) dengan hasil contoh. Menunggu kunci Tavily dan model AI.
6. **YouTube.** [Dibuat](specs/video/F01-youtube/S01-search-and-watch.md) dengan hasil contoh. Menunggu kunci YouTube Data API.
7. **Login dan penyimpanan.**
8. **Stopkontak.**

Login sengaja di urutan ketujuh karena belum ada yang perlu disimpan per akun. Wajibkan sebelum aplikasi dibuka untuk orang lain.

## Usulan merapikan dokumen

Menunggu persetujuan. 21 berkas Markdown (232 KB) menjelaskan kode yang jauh lebih kecil.

| Berkas sekarang | Usulan |
|---|---|
| `ARCHITECTURE.md`, `docs/INTERACTION.md`, `docs/PRODUCT.md`, `docs/WRITING_ASSIST.md` | Ringkas menjadi `docs/DESIGN.md` |
| `ROADMAP.md`, `docs/PREDEVELOPMENT.md` | Hapus setelah urutannya pindah ke sini |
| `docs/WORKFLOW.md`, `docs/CODING_STANDARDS.md`, `docs/REUSE.md`, `docs/REFERENCES.md` | Ringkas ke `AGENTS.md` |
| `Riset/README.md`, `Sumber.md`, `Hasil.md` | Gabung menjadi `docs/RESEARCH.md` |
