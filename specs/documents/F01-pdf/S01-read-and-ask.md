# DOC-F01-S01 · Membaca PDF dan bertanya tentang isinya

**Status:** Berjalan dengan tombol panah dan jawaban contoh. Belum diuji dengan webcam fisik atau model AI sungguhan.

Rancangan layar ada di [INTERACTION](../../../docs/INTERACTION.md). Spec ini mencatat perilaku yang diuji.

## Kriteria

1. Katalog menampilkan satu kartu per dokumen: sampul, judul, penerbit, jumlah halaman dan satu kalimat pembeda.
2. Saat membaca, lirikan pendek tidak melakukan apa pun. Tahan kiri dan kanan berpindah bagian, tahan atas membuka menu.
3. Bagian yang berurutan saling tumpang tindih, sehingga tidak ada baris yang terlewat.
4. Pertanyaan tentang PDF punya draf dan riwayat sendiri. Draf chat tidak berubah.
5. Layar tinjau menyebut judul PDF dan memberi tahu bahwa teksnya ikut dikirim ke model AI.
6. Nomor halaman hanya tampil bila server menemukan kutipannya di halaman itu. Selain itu tertulis "Belum terbukti" atau "Pengetahuan umum".
7. Membuka halaman kutipan menyimpan posisi baca. "Posisi semula" mengembalikan halaman, bagian dan ukuran tampilan.
8. PDF yang gagal dibuka menawarkan Coba lagi dan Ke daftar.

## Bukti

| Diperiksa                                                 | Cara                                                                                            | Hasil                                                                  |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Kriteria 2–4, 6 dan 7                                     | `apps/web/src/documents/documents.test.ts`                                                      | Lulus                                                                  |
| Kriteria 1–7 dari katalog sampai kembali ke posisi semula | Build produksi di Edge, tombol panah, server AI tiruan dengan satu kutipan benar dan satu palsu | Kutipan benar membuka halaman 3. Kutipan palsu ditandai belum terbukti |

## Belum diuji

- Kriteria 8, dokumen panjang di browser, dan ukuran layar ponsel.
- Mutu jawaban, karena belum ada model AI yang terpasang.
- Tahan panjang untuk membaca dengan webcam fisik.

## Batas

- Kutipan yang cocok membuktikan kalimat itu ada di PDF. Itu tidak membuktikan kesimpulan AI benar.
- Dokumen yang melebihi `VISION_AI_DOCUMENT_CHARS` dikirim sebagian: halaman yang terbuka dan halaman yang cocok dengan pertanyaan.
- PDF hasil pindai tanpa teks bisa dibaca, tetapi tidak bisa ditanya.
- Dua PDF di katalog adalah contoh buatan sendiri. Dokumen sungguhan menunggu pilihan dan izin dari pemilik produk.
- PDF dibuka lewat Menu, tahan kanan untuk Alat, lalu kanan. Layar awal Tools, Ketik, Menu belum dibuat.
