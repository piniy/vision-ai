# S05 · Tampilan jawaban, menunggu dan gagal

**Status:** In Review. Dicoba di browser dengan jawaban tiruan, belum dengan webcam atau model AI. Penerimaan pemilik produk belum ada.

Menerapkan [rancangan Lumineye](../../../design/lumineye/RANCANGAN.md#jawaban-pdf-dan-video) untuk jawaban AI dan keadaan memuat. Isi dan arti gestur tidak berubah.

## Batas

Tidak termasuk: [tombol tepi kecil](../../interaction/F01-selection/S04-small-edge-keys.md), tampilan PDF dan video, serta [Akses cepat](../../../docs/superpowers/specs/2026-12-31-akses-cepat-design.md).

## Kriteria

1. Teks yang sedang dibaca tidak bertambah saat bagian baru datang. Hanya penanda bagian yang berubah.
2. Jumlah bagian tidak disebut sebelum jawaban selesai.
3. Jawaban yang terputus tetap bisa dibaca, dan keterangannya hanya ada di bagian terakhir.
4. Lama menunggu ditulis mulai 5 detik, diperbarui tiap 5 detik. Membuka menu tidak mengulang hitungan.
5. Layar gagal menampilkan teks pengguna yang masih tersimpan.
6. Jawaban siap dan gagal berbunyi berbeda saat kamera aktif.
7. Keterangan bagian tidak menimpa jawaban atau tombol di bawah layar.

## Bukti

| Kriteria | Cara | Hasil |
|---|---|---|
| 2, 3 dan teks kriteria 4 | [answer-status.test.ts](../../../apps/web/src/session/answer-status.test.ts) | Lulus |
| 1, 3, 4, 5 | Browser 1280 × 720, `fetch` tiruan di halaman | Sesuai. Hitungan saat menu dibuka belum dicoba |
| 6 | – | Belum didengar, karena bunyi hanya aktif bersama kamera |
| 7 | Browser 1280 × 720 dan 375 × 812, layar langkah | Sesuai |

## Ditemukan saat menguji

- Teks jawaban tampil biru karena kelas `text-left` juga berarti warna tema `left`. Diganti `text-start` di semua tempat.

## Belum selesai

- Layar gagal untuk PDF, video, suara dan usulan sudah memakai bentuk yang sama, tetapi belum dilihat di browser.
