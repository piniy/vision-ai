# S04 · Tombol tepi kecil

**Status:** In Review. Dicoba di browser dengan tombol panah, belum dengan webcam. Penerimaan pemilik produk belum ada.

Menerapkan konsep ["Kecil, lalu hadir"](../../../design/lumineye/RANCANGAN.md) di aplikasi. Arti gestur dan lama tahan tidak berubah.

## Kriteria

1. Saat diam, tombol hanya berupa tulisan kecil di tepi. Saat dilirik, tombol membesar dan arah lain memudar.
2. Isian mengikuti lama tahan, lalu tombol berwarna penuh saat pilihan siap. Labelnya berganti saat pilihan tahan siap.
3. Saat membaca, dan pada arah yang hanya menerima tahan, yang terlihat hanya titik.
4. Tombol tidak menimpa jawaban, PDF, video atau tombol di bawah layar.
5. Tombol tetap bisa diklik dan dicapai dengan keyboard.

## Bukti

Browser, 31 Desember 2026: beranda, mengetik, membaca, pilihan lanjutan dan daftar PDF di 1280 × 720. Mengetik dan pilihan lanjutan di 375 × 812. Kriteria 1, 3 dan 4 sesuai di layar itu. Untuk kriteria 2, keadaan siap sudah terlihat. 135 tes, typecheck dan lint lulus.

## Belum diuji

- Webcam, halaman baca PDF, pemutar video dan mode gelap.
- Gerak isian, pergantian label ke pilihan tahan, serta klik dan fokus keyboard pada titik.

## Selisih dari konsep

- Ikon pada tombol belum ada.
- Gerak memakai transisi CSS, tanpa pegas dari Motion.
