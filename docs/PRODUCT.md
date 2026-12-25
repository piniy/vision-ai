# Tujuan dan batas produk

Pengguna utama yang diusulkan adalah orang dengan hambatan motorik dan komunikasi yang dapat mengarahkan mata secara sengaja, tetapi kesulitan mengetik, menggerakkan pointer atau menggunakan suara. Kemampuan mengarahkan mata, membaca, mempertahankan posisi kepala dan menoleransi kalibrasi perlu dipahami per orang.

**Tujuan pengguna** adalah menemukan informasi yang ia pilih dan mengendalikan cara menikmatinya. Ukuran utama adalah penyelesaian tugas secara mandiri. Akurasi arah mata hanya menerangkan sebagian dari perjalanan itu.

## Kebutuhan dari penggagas

- Web dengan deteksi arah mata, navigasi dan keyboard ternary.
- [Bantuan menulis](WRITING_ASSIST.md) untuk koreksi ejaan, pelengkapan kata, prediksi kata berikutnya dan lanjutan kalimat. Pengguna dapat mengetik tanpa mengikuti saran, mengembalikan tulisan asli dan meninjau draf sebelum mengirim.
- Chat AI yang dapat mencari video YouTube dan dokumen PDF, menyajikan hasil, lalu mengoperasikan pemutar atau pembaca dalam aplikasi atas pilihan pengguna.
- Utamakan model yang sudah dilatih. Pertimbangkan pengembangan model sendiri dan perangkat kamera tambahan setelah mengetahui penyebab kegagalan.

## Dua perjalanan untuk ditinjau

| Tahap | Menonton | Membaca |
|---|---|---|
| Masuk | Setelah izin kamera, ikuti target kalibrasi otomatis dan coba satu pilihan | Gunakan profil sesi yang sama atau ulang kalibrasi |
| Menyusun | Pilih video, ketik “fase ” lalu terima saran “bulan” atau lanjut mengetik sendiri | Dari hasil, pilih ganti sumber ke PDF, pertahankan topik |
| Memeriksa | Tinjau usulan “fase bulan untuk pemula”, pilih asli, revisi atau setujui | Periksa kueri dan sumber pencarian sebelum mengirim |
| Memilih | Lihat judul, kanal dan durasi bila tersedia. Pilih satu hasil | Lihat judul, penerbit dan asal dokumen. Pilih satu PDF |
| Menggunakan | Putar, jeda, mundur, maju dan kembali ke hasil | Baca, ubah zoom, geser bagian halaman, pindah halaman dan kembali |
| Pulih | Jika embed ditolak, pilih hasil lain tanpa mengetik ulang | Jika PDF rusak atau diblokir, pertahankan hasil dan kueri |

**Batas akses.** Target kendali penuh mencakup kalibrasi sampai keluar dari konten di dalam Vision AI. Dialog izin kamera browser, login, CAPTCHA dan antarmuka pihak ketiga dapat memerlukan bantuan. Catat bantuan sejak membuka situs dan selama tugas secara terpisah. Jangan mengklaim kemandirian penuh jika masih ada intervensi.

**Usulan lingkup pertama.** Laptop dengan webcam RGB, antarmuka Indonesia, satu sesi tanpa akun, satu katalog PDF berizin dan satu jalur video. Pencarian PDF web luas tetap tujuan lanjutan. Browser umum, pengendalian OS, komunikasi medis, pelatihan model besar dan pembelian perangkat belum termasuk.

**Pertanyaan untuk diskusi.** Siapa pengguna pertama dan tugas yang paling mereka butuhkan? Apakah tiga arah nyaman sepanjang sesi? Apakah memilih topik dan jenis sumber sudah cukup, atau pengguna perlu menyusun pertanyaan bebas? Bandingkan keduanya sebelum menetapkan chat sebagai halaman awal.
