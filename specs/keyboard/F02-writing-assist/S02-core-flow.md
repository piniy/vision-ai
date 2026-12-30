# S02 · Bertanya ke AI hanya dengan lirikan

**E1–E3 · Keyboard dan chat · In Review.** Pengguna mengetik pertanyaan, meninjau, mengirim, membaca jawaban, lalu bertanya lagi tanpa tangan.

## Perilaku

| Layar | Lirik singkat | Tahan |
|---|---|---|
| Mengetik | Kiri A–I, atas J–R, kanan S–Z | Kiri hapus, atas pilih kata atau Menu, kanan Tinjau |
| Pilih kata | Tiga kandidat | Atas untuk kandidat lain atau Eja |
| Tinjau | Kiri Kirim, atas Kembali, kanan Hapus kata | – |
| Membaca | Tidak ada, agar membaca tidak memilih | Kiri sebelumnya, atas Menu, kanan berikutnya |
| Pilihan dari AI | Tiga pertanyaan lanjutan, lalu Kirim, Kembali atau Sunting | Kiri sebelumnya, atas Menu |
| Istirahat | Tidak ada | Atas, lalu lirik kiri untuk melanjutkan |

- Teks hanya terkirim setelah Kirim di layar Tinjau atau di konfirmasi pilihan AI. Spasi ditambahkan saat kata dipilih.
- Kata di luar daftar dieja dengan dua lirikan per huruf, lalu ditawarkan lagi selama halaman terbuka.
- Jawaban tersusun dari [blok yang sudah dirancang](../../../ARCHITECTURE.md#generative-ui).
- [Gelombang dari tepi](../../../docs/INTERACTION.md#cue-dinamis) mengikuti lama tahan dan meruncing saat perintah siap. Perintah yang siap tertulis di tengah, tempat mata kembali.
- Saat membaca, pilihan mengecil menjadi penanda di tepi dan muncul lagi begitu gestur dimulai.
- Tombol panah menampilkan progres yang sama, jadi layar bisa dinilai tanpa kamera.
- Bunyi menandai saat gestur singkat siap, saat gestur panjang siap, dan saat perintah berjalan.
- Jawaban yang dihentikan, terlambat, atau terputus tidak dianggap lengkap. Pertanyaannya tetap bisa dikirim ulang atau disunting.

## Bukti · 29 Desember 2026

- Tes otomatis menjalankan tugas pertama hanya lewat pilihan di layar. "fase bulan" selesai dalam 13 gestur, dibanding 30 pada keyboard bertingkat.
- Chromium menjalankan build produksi dengan tombol panah dan **server AI tiruan**: mengetik, tinjau, kirim, streaming, dan pindah halaman. Koneksi yang diputus server terbaca sebagai gagal.
- Simulasi kamus umum dengan 31.239 kata uji Tatoeba, tanpa salah gestur: kata yang benar masuk tiga teratas pada 84,5% (20 ribu kata, urutan frekuensi) dan 90,3% bila memakai pasangan kata.

- Tampilan baru dijalankan di Chromium pada 1366 × 768 dengan tombol panah dan [server jawaban contoh](../../../apps/web/scripts/sample-ai.mjs): mengetik, memilih kata, menunggu, empat jenis halaman, dan konfirmasi pilihan. Tidak ada kesalahan konsol. Blok `points` belum dilihat di browser.

## Belum diuji

- Kemampuan model kecil mengisi blok dengan benar. Server contoh selalu mengirim jawaban yang sama.
- Apakah gelombang dan penanda tepi terbaca saat mata kembali, dan apakah kemunculannya mengganggu bacaan.
- Webcam fisik. Batas posisi kepala masih perkiraan 2D. Ganti dengan matriks pose Face Landmarker bila pengukuran menunjukkan jeda yang keliru.
- Kenyamanan, kelelahan, dan salah aktif saat membaca.
- Model AI sungguhan dan mutu jawabannya.
- Mutu urutan kata pada pertanyaan sungguhan. Keyboard memakai [FrequencyWords Indonesia](https://github.com/hermitdave/FrequencyWords) (CC BY-SA 4.0, dari teks film) dan daftar awal buatan sendiri. Bila berkasnya tidak termuat, daftar awal tetap dipakai.
- Pembagian A–D, E–N, O–Z memberi hasil simulasi lebih baik (84,6% dibanding 78,3% untuk tebakan pertama, dengan pasangan kata), tetapi menambah beban arah atas. Putuskan setelah arah atas diukur.
