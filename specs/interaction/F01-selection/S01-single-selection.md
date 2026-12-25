# S01 · Satu tatapan menghasilkan satu pilihan

**E1 / F01 / Interaksi.** Pengguna yang menahan pandangan tidak boleh memilih opsi berikutnya secara tidak sengaja.

## Batas

Masukan berupa urutan arah sintetis bertanda waktu. Keluaran berupa pilihan atau pembatalan. Gunakan ambang pilihan T dan menu M dengan 0 < T < M sebagai parameter uji. Di luar lingkup ada kamera, estimasi arah, layar menu lengkap, AI dan pengukuran kenyamanan.

## Kriteria penerimaan

- [ ] Diberikan posisi netral stabil, ketika kiri ditahan minimal T, tidak ada pilihan sebelum kembali netral. Setelah kembali netral, tepat satu pilihan kiri tercatat.
- [ ] Ketika durasi kurang dari T atau arah berubah langsung ke kanan, tidak ada pilihan sampai gestur baru dimulai dari netral.
- [ ] Ketika atas ditahan dari T hingga kurang dari M lalu kembali netral, hanya opsi atas yang dipilih. Pada durasi minimal M, hanya permintaan menu yang tercatat saat kembali netral.
- [ ] Ketika sinyal hilang di tengah pilihan, progres dibuang. Pulih dalam posisi kiri tidak memicu aksi. Setelah netral, gestur baru dapat digunakan untuk memilih Lanjut.
- [ ] Ketika layar berubah setelah pilihan, sampel lama tidak memilih opsi di layar baru.

## Uji penerimaan simulasi

Telusuri netral → kiri selama 2T → netral → netral. Harapan jumlah pilihan kumulatif adalah 0, 0, 1, 1. Ulangi dengan kehilangan sinyal sebelum kembali netral. Harapannya nol pilihan. Periksa batas T dan M serta nilai tepat di bawahnya. Simpan urutan, waktu, keluaran aktual dan selisih. Belum dijalankan.

Tinjau [aturan interaksi](../../../docs/INTERACTION.md) bila hasil yang diharapkan berubah. Simulasi ini hanya menguji logika pemilihan.
