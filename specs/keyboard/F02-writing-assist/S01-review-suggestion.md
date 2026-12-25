# S01 · Meninjau dan mengurungkan satu saran

**E2 / F02 / Keyboard.** Pengguna dapat menerima koreksi atau lanjutan teks, mengabaikannya dan memulihkan draf tanpa mengirim pesan.

## Batas

Gunakan kandidat tetap dan gestur simulasi sesuai [aturan pemilihan](../../interaction/F01-selection/S01-single-selection.md). Navigasi memiliki draf. Bantuan menulis hanya mengembalikan calon suntingan. Model terlatih, layanan chat dan evaluasi kecepatan pengguna di luar story ini.

## Kriteria penerimaan

- [ ] Pada Desain A, setelah mengetik `bela` dengan saran “belakang”, pengguna bisa memilih J melalui atas → kiri → kiri tanpa membuka panel. Draf menjadi `belaj`. Saran lama tidak bisa diterapkan. Tidak ada gestur penolakan.

- [ ] Pada draf `fase bulna`, membaca pratinjau tidak mengubah teks. Melanjutkan mengetik tidak memerlukan penolakan. Pada mode Saat diminta, kandidat hanya terlihat di panel.
- [ ] Dari akar dengan bantuan aktif, atas biasa membuka J–R. Atas panjang membuka Opsi tulis. Menahan satu gestur tidak sekaligus menerima saran.
- [ ] Dari panel, kiri mengubah `fase bulna` menjadi `fase bulan` sekali. Membuka kembali panel lalu memilih kanan mengembalikan `fase bulna` persis. Ulangi untuk [keempat contoh](../../../docs/WRITING_ASSIST.md) termasuk spasi.
- [ ] Atas biasa dari panel menutupnya tanpa mengubah draf atau riwayat. Atas panjang membuka menu global untuk Istirahat. Saat bantuan mati, atas panjang langsung membuka menu global dari akar.
- [ ] Jika kandidat tidak tersedia, Pakai tidak aktif. Batal tetap dapat dipilih. Kandidat yang datang saat panel sudah terbuka tidak mengubah pilihan.
- [ ] Jika draf berubah atau sinyal hilang sebelum komit, kandidat lama tidak diterapkan. Pulih mengikuti alur netral dan Lanjut tanpa mengubah draf.
- [ ] Menerima lanjutan yang memuat kata “cari” tidak mengirim data, memulai pencarian, membuka hasil atau memutar media.

## Verifikasi yang direncanakan

Telusuri alur buka → pakai → buka → urungkan dan buka → batal → lanjut mengetik pada kedua mode. Ulangi dengan sinyal terputus, kandidat kosong dan respons terlambat. Periksa teks, posisi keyboard, riwayat dan jumlah pengiriman setelah setiap langkah. Gunakan teks rekaan. Semua pengiriman harus nol. Belum dijalankan.

Jika aturan berubah, cocokkan [interaksi](../../../docs/INTERACTION.md) dan [kontrak data](../../../ARCHITECTURE.md). Simulasi tidak membuktikan kenyamanan, kecepatan atau akurasi model.
