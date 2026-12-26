# S01 · Meninjau dan mengurungkan satu saran

**E2 / F02 / Keyboard.** Pengguna dapat menerima koreksi atau lanjutan teks, mengabaikannya dan memulihkan draf tanpa mengirim pesan.

## Batas

Gunakan kandidat tetap dan gestur simulasi sesuai [aturan pemilihan](../../interaction/F01-selection/S01-single-selection.md). Navigasi memiliki draf. Bantuan menulis hanya mengembalikan calon suntingan. Model terlatih, layanan chat dan evaluasi kecepatan pengguna di luar story ini.

## Kriteria penerimaan

- [ ] Prediksi muncul setelah kursor dan koreksi di bawah draf. Petunjuk gestur bertahan selama saran bisa dibuka tanpa menambah sasaran. Periksa bahwa petunjuk hilang di subkelompok huruf, saat saran gugur, ketika jeda dan ketika tiga pilihan floating berganti fungsi di tempat.
- [ ] Pada Mekanisme A, setelah mengetik `bela` dengan saran “belakang”, pengguna bisa memilih J melalui atas → kiri → kiri tanpa membuka panel. Draf menjadi `belaj`. Saran lama tidak bisa diterapkan. Tidak ada gestur penolakan.

- [ ] Pada draf `fase bulna`, membaca pratinjau tidak mengubah teks. Melanjutkan mengetik tidak memerlukan penolakan.
- [ ] Dari akar dengan bantuan aktif, atas biasa membuka J–R. Atas panjang membuka Opsi tulis. Tunggu kembali netral dan gestur kiri baru untuk menerima. Menahan kanan di akar tidak menerapkan saran.
- [ ] Dari panel, kiri mengubah `fase bulna` menjadi `fase bulan` sekali. Membuka kembali panel lalu memilih kanan mengembalikan `fase bulna` persis. Ulangi untuk [keempat contoh](../../../docs/WRITING_ASSIST.md) termasuk spasi.
- [ ] Atas biasa dari panel menutupnya tanpa mengubah draf atau riwayat. Atas panjang membuka menu global. Saat bantuan mati, atas panjang langsung membuka menu global dari akar.
- [ ] Pada draf kosong tidak ada templat. Saat mengetik, tampilkan maksimal satu saran. Jika kandidat tidak tersedia, Pakai tidak aktif. Batal tetap dapat dipilih. Kandidat yang datang saat panel sudah terbuka tidak mengubah pilihan.
- [ ] Dengan kandidat tetap “fase bulan” pada draf awal kosong, uji Pakai lalu Urungkan dan abaikan lalu ketik J. Hasil akhirnya masing-masing kosong dan J, tanpa saran lama muncul kembali atau pencarian otomatis. Perpindahan dari chat ke alat diuji saat integrasi.

- [ ] Jika draf berubah atau sinyal hilang sebelum komit, kandidat lama tidak diterapkan. Pulih mengikuti alur netral dan Lanjut tanpa mengubah draf.
- [ ] Menerima lanjutan yang memuat kata “cari” tidak mengirim data, memulai pencarian, membuka hasil atau memutar media.

## Verifikasi yang direncanakan

Telusuri alur buka → pakai → buka → urungkan dan buka → batal → lanjut mengetik dengan bantuan aktif. Ulangi dengan sinyal terputus, kandidat kosong dan respons terlambat. Periksa teks, posisi keyboard, riwayat dan jumlah pengiriman setelah setiap langkah. Gunakan teks rekaan. Semua pengiriman harus nol. Belum dijalankan.

Jika aturan berubah, cocokkan [interaksi](../../../docs/INTERACTION.md) dan [kontrak data](../../../ARCHITECTURE.md). Simulasi tidak membuktikan kenyamanan, kecepatan atau akurasi model.
