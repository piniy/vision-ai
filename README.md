# Vision AI

**AISEEF · E1 · Fondasi web dan simulasi kendali mata**

Vision AI dirancang sebagai [platform web hybrid](ARCHITECTURE.md#platform-web-hybrid) agar orang yang mengandalkan gerakan mata dapat mengetik, mencari informasi dan mengendalikan video atau dokumen melalui perintah mata diskret. Laptop menjadi perangkat utama. Akses melalui browser HP juga ditargetkan dan belum diuji. Situs sudah terbuka dan pengguna sudah login saat tugas dimulai. Setelah kalibrasi, pengguna langsung masuk ke chat utama. Tools menyediakan akses ke pencarian video dan PDF. Satu sesi aktif tanpa penelusuran riwayat chat. Siapa saja boleh menggunakannya.

Bayangkan pengguna ingin tahu kenapa bulan berubah bentuk. Ia membuka **Tools → Video**, mengetik “fase bulan”, memeriksa kueri yang diusulkan AI, lalu memilih satu hasil. Saat video berjalan, ia bebas melihat seluruh gambar. Ia bisa memanggil kontrol, mundur beberapa detik, kemudian kembali ke hasil video. Ini skenario rancangan. Alur aplikasi belum diuji.

Mulai dari [status pengembangan](PROGRESS.md).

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

## Menjalankan simulasi lokal

Gunakan Node.js 24 dan npm 11 dari akar repo.

```sh
npm ci
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

Tes memakai sampel sintetis tanpa akses kamera. Riwayat lokal di `.gesture-trace.jsonl` diganti setiap pengujian.


## Menjalankan web lokal

Setelah instalasi, gunakan `npm run dev` dari root dan buka [Vision AI](http://127.0.0.1:3000). Hentikan dengan Ctrl+C. Untuk mode produksi lokal jalankan `npm run build` lalu `npm start`. Halaman awal hanya menampilkan status pengembangan. Kamera belum terhubung.

Gunakan `npm run format` untuk merapikan kode web dan konfigurasi. Lihat [verifikasi E1/F01/S02](specs/interaction/F01-selection/S02-web-foundation.md).
