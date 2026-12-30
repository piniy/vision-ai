# VIDEO-F01-S01 · Mencari dan menonton video YouTube

**Status:** Berjalan dengan tombol panah, hasil pencarian contoh dan pemutar YouTube asli. Belum diuji dengan kunci YouTube Data API atau webcam fisik.

Rancangan layar ada di [V3 sampai V5](../../../docs/INTERACTION.md#v4--kontrol-video).

## Kriteria

1. Video dibuka dari Alat. Kueri video punya draf sendiri, sehingga draf chat tidak berubah.
2. Kueri baru dikirim ke YouTube setelah pengguna memilih Cari. Batal mengabaikan hasil yang terlambat.
3. Satu hasil tampil per layar dengan gambar, judul, kanal dan durasi. Video yang tidak bisa disematkan tidak ditampilkan.
4. Saat menonton, hanya tahan atas yang bekerja. Kontrol muncul setelah pemutar melaporkan jeda.
5. Bila jeda tidak terkonfirmasi dalam 2,5 detik, tersedia Coba jeda, Tutup kontrol dan Ke hasil.
6. Geser waktu berpindah 10 detik, atau 1 menit dengan menahan lirikan. Pilihan nonaktif di awal dan akhir video.
7. Tidak ada elemen aplikasi yang menutupi pemutar, sesuai aturan YouTube.
8. Bila browser menahan suara, pengguna bisa memilih Tanpa suara tanpa klik pendamping.
9. Ke hasil memulihkan kartu yang sama.
10. Saat dijeda, garis waktu menunjukkan posisi video dan mengikuti pilihan geser waktu.

## Bukti

| Diperiksa                          | Cara                                                                    | Hasil                                                           |
| ---------------------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------- |
| Kriteria 1–6 dan 9                 | `apps/web/src/videos/videos.test.ts`                                    | Lulus                                                           |
| Kriteria 4–8                       | Edge tanpa jendela, tombol panah, video contoh dari dokumentasi YouTube | Berjalan. Kotak pilihan tidak beririsan dengan pemutar          |
| Suara setelah satu klik di halaman | Klik sekali, lalu Putar tanpa klik lagi                                 | Video berjalan tanpa diblokir. Tanpa klik, browser memblokirnya |
| Kriteria 10 | `videos.test.ts` dan browser 1366 × 768 | Lulus. Garis waktu berada di bawah pemutar tanpa beririsan |

## Belum diuji

- YouTube Data API sungguhan, termasuk mutu hasil dan batas harian.
- Suara terdengar di pengeras suara, iklan, dan video yang gagal dimuat.
- Klik pada Mulai kendali mata sebagai izin suara, serta tahan atas dengan webcam fisik.
- Ukuran layar ponsel.

## Batas

- Lompat ke waktu dengan mengetik angka dan Saran AI saat hasil kosong belum dibuat.
- Video tanpa suara tetap tanpa suara sampai dibuka lagi. Takarir diaktifkan bila videonya punya.
- Gambar kartu dan pemutar dimuat langsung dari YouTube, sehingga alamat IP pengguna terlihat oleh YouTube.
- Kebijakan YouTube mewajibkan persetujuan kebijakan privasi sebelum aplikasi dibuka untuk umum. Tautan ketentuan sudah ada di kartu, halaman kebijakannya belum.
