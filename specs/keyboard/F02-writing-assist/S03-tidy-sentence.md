# S03 · Merapikan kata kunci menjadi kalimat

**E2 · Keyboard · In Review.** Pengguna mengetik kata kunci, lalu meminta AI menyusunnya menjadi kalimat. Aturan data ada di [rencana](../../../PLAN.md#rapikan-kalimat).

## Perilaku

| Layar | Lirik singkat | Tahan |
|---|---|---|
| Tinjau | Kiri Kirim, atas Kembali, kanan Hapus kata | Atas **Rapikan, kirim ke AI**. Setelah usulan dipakai, atas **Draf semula** |
| Menyusun | Atas Batal | – |
| Usulan | Kiri Pakai, atas Draf asli, kanan Usulan lain | – |
| Tanpa usulan | Kiri Coba lagi, atas Kembali | – |

- Pilihan ini berbagi arah dengan Kembali, bukan Kirim. Melepas terlalu cepat hanya kembali ke Ketik dengan draf utuh. Dipindah dari tahan kiri pada 31 Desember 2026, karena lepas cepat di sana mengirim draf.
- Satu usulan tampil utuh per layar bersama draf asli. Paling banyak tiga usulan, masing-masing sampai 300 karakter. Draf yang lebih panjang tidak mendapat pilihan ini.
- Pakai kembali ke Tinjau tanpa mengirim. Draf semula tersedia sampai kata diubah atau dikirim.
- Batal menghentikan permintaan. Balasan yang terlambat diabaikan. Kegagalan dan hasil kosong dibedakan, dan draf tidak berubah.

## Bukti · 29 Desember 2026

- Tes otomatis lulus untuk pakai, pulihkan, batal, balasan terlambat, gagal, hasil kosong, dan penyaringan usulan.
- Chromium 1366 × 768 dengan klik pada pilihan dan [server contoh](../../../apps/web/scripts/sample-ai.mjs): mengetik, merapikan, batal, usulan lain, pakai, draf semula, dan draf asli. Tidak ada kesalahan konsol.

## Belum diuji

- Model AI sungguhan: mutu kalimat, kata ingkar, nama, dan waktu tunggu. Usulan server contoh selalu sama.
- Webcam fisik dan tahan lirikan ke atas, termasuk salah pilih antara Kembali dan Rapikan.
- Layar gagal dan hasil kosong di browser.
