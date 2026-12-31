# F01/S01 · Ketik lalu dibacakan

Disetujui 31 Desember 2026. Untuk bicara dengan orang di dekat pengguna.

## Perilaku
- Percakapan memakai keyboard tiga lirikan yang sama, dengan draf terpisah dari Vision AI.
- Ketik → Tinjau → **Bacakan**. Tidak ada suara sebelum ditinjau.
- Saat berbunyi: tahan kiri **Hentikan**, kembali ke Tinjau.
- Setelah berbunyi: **Ubah**, **Kalimat baru**, **Ulangi**.
- Gagal: draf tetap, pilihan **Ubah** dan **Coba lagi**.

## Teknis
- `POST /api/speak` membuat WAV di laptop dengan Supertonic 3 int8 suara 1 (`sherpa-onnx-node`). Teks tidak keluar dari laptop. Lisensi model OpenRAIL-M.
- Model diambil dengan `npm run setup:speech -w @vision-ai/web`, tidak masuk Git.

## Di luar lingkup
Frasa siap pakai, pilihan suara di Setting, Rapikan kalimat di Percakapan.

## Bukti · 31 Desember 2026
Tes `speech.test.ts` gagal dulu lalu lulus bersama tes sesi lain (30/30); cek tipe lulus, lint tanpa galat. Di browser dengan tombol layar: ketik "ya", Tinjau, Bacakan, lalu tampil "Sudah dibacakan"; `/api/speak` membalas WAV dalam 2,2 detik. Belum diuji: bunyi didengar manusia, webcam, izin suara lewat kendali mata, Hentikan di tengah suara di browser, pemasangan bersih `setup:speech`.
