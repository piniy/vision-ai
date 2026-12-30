# SEARCH-F01-S01 · Mencari di web setelah kueri disetujui

**Status:** Berjalan dengan tombol panah dan hasil contoh. Belum diuji dengan Tavily, model AI sungguhan atau webcam fisik.

## Kriteria

1. "Cari di web" tersedia di Tinjau dan di menu jawaban yang bukan dari web, dengan menahan lirikan ke kanan.
2. Kueri tampil utuh dengan pilihan Cari, Batal dan Sunting. Tidak ada yang dikirim ke Tavily sebelum Cari dipilih.
3. Batal kembali ke layar asal. Draf yang belum selesai tidak hilang.
4. Hanya kueri yang dikirim ke Tavily. Isi PDF, judulnya dan riwayat chat tidak ikut.
5. Nama situs hanya tampil bila server menemukan kutipannya di teks hasil. Selain itu tertulis "Belum terbukti" atau "Pengetahuan umum".
6. "Lihat sumber" menampilkan situs, judul, kutipan dan alamat halaman.
7. Pencarian yang gagal atau tanpa hasil diberi tahu, dan pertanyaan tetap tersimpan.

## Bukti

| Diperiksa                              | Cara                                                                                            | Hasil                                                                     |
| -------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Kriteria 1–3, 5 dan 6                  | `apps/web/src/search/search.test.ts`                                                            | Lulus                                                                     |
| Alur dari Tinjau dan dari menu jawaban | Build produksi di Edge, tombol panah, `npm run ai:sample` sebagai pengganti Tavily dan model AI | Kutipan benar menampilkan situsnya. Kutipan palsu ditandai belum terbukti |

Kriteria 4 berasal dari pembacaan kode `apps/web/src/server/web-search.ts`, bukan tes.

## Belum diuji

- Kriteria 7 di browser, dan pencarian dari percakapan PDF.
- Mutu hasil Tavily untuk kueri bahasa Indonesia dan mutu jawaban model AI.
- Tahan panjang ke kanan dengan webcam fisik.

## Batas

- Kutipan yang cocok membuktikan kalimat itu ada di hasil pencarian. Itu tidak membuktikan situsnya benar.
- Halaman sumber tidak dibuka di aplikasi, karena situs lain tidak bisa dikendalikan dengan lirikan.
- Tiap pencarian memakai satu kredit Tavily. Coba lagi memakai satu kredit lagi.
- Riwayat chat dan hasil pencarian tetap dikirim ke model AI untuk menyusun jawaban.
