# Rancangan navigasi per menu dan fitur

31 Desember 2026. **Disetujui.** Belum diterapkan atau diuji. Dokumen ini menggantikan pemetaan gestur di `docs/INTERACTION.md` bila bertentangan, dan melanjutkan [arah di PLAN](../../../PLAN.md#arah-yang-disepakati-31-desember-2026).

## Tujuan dan batas

- Kendali mudah, cepat dan responsif. Arti arah dipelajari sekali untuk semua layar.
- Lirikan yang lepas terlalu cepat tidak boleh mengirim teks keluar dari laptop, menyalakan alat atau melakukan hal yang tidak bisa dibatalkan.
- Bukan bagian rancangan ini: tampilan visual, mesin gaze, suara TTS, perangkat keras IoT.
- Tetap: tiga arah, lirik singkat dan tahan, sinyal hilang membatalkan gestur.

## Pilihan yang dipertimbangkan

- **Mundur.** A: tahan ← di semua layar. B: lirik ↑ di semua layar (mundur lebih cepat, tetapi Putar dan Buka terpaksa jadi tahan). **Dipilih A.**
- **Panel kontrol** (seperti panel tarik di HP). Satu panel yang isinya berubah per layar (lebih cepat, maksimal 6 ubin), atau dua tingkat. **Dipilih dua tingkat.**

## Aturan semua layar

1. **Tahan ←** mundur satu tingkat (di keyboard: hapus).
2. **Tahan ↑** menu layar. Tahan ↑ sekali lagi membuka panel kontrol. Layar tanpa menu langsung membuka panel.
3. **Tahan →** terima atau lanjut.
4. **Membaca dan menonton** hanya menerima tahan.
5. **Pengecualian tahan ↑:** Geser waktu (Lompat), Lompat (Selesai), Istirahat (Selesai istirahat).

Di tabel, `–` berarti tidak ada aksi.

## Panel kontrol, Beranda dan Setting

| Layar | ← | ↑ | → | Tahan ← | Tahan ↑ | Tahan → |
|---|---|---|---|---|---|---|
| Panel kontrol | Istirahat | Beranda | Setting | Tutup | – | Pusatkan ulang |
| Beranda | Percakapan | Vision AI | Kontrol IoT | – | Panel | – |
| Setting | Sensitivitas | Tanpa kembali ke tengah | Kalibrasi | Kembali | – | – |
| Sensitivitas | Rendah | Normal | Tinggi | Kembali | – | – |
| Kalibrasi | Pusatkan ulang | – | Kalibrasi lengkap | Kembali | – | – |
| Istirahat | – | – | – | – | Selesai istirahat | – |
| Selesai istirahat | Lanjut | Tetap istirahat | – | – | – | – |

Panel menutupi layar dengan ubin besar. Tutup memulihkan layar dan posisi semula. Sensitivitas baru dicoba di kartu latihan sebelum disimpan.

## Keyboard

| Layar | ← | ↑ | → | Tahan ← | Tahan ↑ | Tahan → |
|---|---|---|---|---|---|---|
| Ketik | A–I | J–R | S–spasi | Hapus huruf/kata | Menu ketik | Terima saran teratas |
| Menu ketik | Saran lain | Tinjau | Angka | Kembali | Panel | Alat |
| Saran lain | Kata 1 | Kata 2 | Kata 3 | Kembali | Panel | Kata berikutnya |
| Angka | 0–3 | 4–6 | 7–9 | Hapus / Kembali | Selesai | – |
| Alat | Video | Jawaban terakhir | PDF | Kembali | Panel | – |
| Tinjau | Ubah | Bacakan | **Kirim** | Kembali | Menu tinjau | – |
| Menu tinjau | Cari di web | – | Rapikan | Kembali | Panel | – |
| Merapikan | – | – | – | Batal | Panel | – |
| Usulan kalimat | Draf asli | Usulan lain | **Pakai** | Kembali | Panel | – |
| Tanpa usulan | Draf asli | – | Coba lagi | Kembali | Panel | – |

- Saran teratas selalu tampil. Setiap huruf tetap tiga lirikan. Mode Eja dihapus.
- Di PDF, **Alat** diganti **Ke PDF**. Di video, **Ke hasil**. Di Percakapan tidak ada.
- Bacakan belum dibuat, jadi sementara kosong.

## Chat dan membaca jawaban

| Layar | ← | ↑ | → | Tahan ← | Tahan ↑ | Tahan → |
|---|---|---|---|---|---|---|
| Menunggu | – | – | – | – | Menu tunggu | – |
| Menu tunggu | Sunting | – | Hentikan | Kembali | Panel | – |
| Membaca | – | – | – | Sebelumnya | Menu baca | Berikutnya |
| Jawaban berisi pilihan | Opsi 1 | Opsi 2 | Opsi 3 | Sebelumnya | Menu baca | Berikutnya |
| Klarifikasi | Kandidat 1 | Kandidat lain | Kandidat 2 | Sebelumnya | Menu baca | Berikutnya |
| Menu baca | Cari di web / Coba lagi | Lihat sumber | Tanya lagi | Kembali | Panel | – |
| Sumber | – | – | – | Kembali | Panel | – |
| Konfirmasi kirim/cari | Ubah | – | **Kirim / Cari** | Batal | Panel | – |
| Gagal | Sunting | – | Coba lagi | Kembali | Panel | – |

Di bagian pertama, tahan ← kembali ke keyboard. Di bagian terakhir, tahan → tidak aktif. Blok video dan PDF dalam jawaban menambah lirik ↑ Putar atau Buka halaman.

## PDF

| Layar | ← | ↑ | → | Tahan ← | Tahan ↑ | Tahan → |
|---|---|---|---|---|---|---|
| Daftar PDF | Sebelumnya | Buka | Berikutnya | Kembali ke Alat | Panel | – |
| Membaca PDF | – | – | – | Sebelumnya | Menu PDF | Berikutnya |
| Menu PDF | Tanya PDF | Tampilan | Jawaban | Kembali | Panel | Posisi semula |
| Tampilan | Perkecil | – | Perbesar | Ke bacaan | Panel | – |
| Menu baca jawaban PDF | Buka hlm. sumber | Ke PDF | Tanya lagi | Kembali | Panel | – |
| PDF gagal dibuka | Ke daftar | – | Coba lagi | Kembali | Panel | – |

Di bagian pertama, tahan ← kembali ke daftar. Posisi semula hanya muncul setelah PDF dibuka dari jawaban.

## YouTube

| Layar | ← | ↑ | → | Tahan ← | Tahan ↑ | Tahan → |
|---|---|---|---|---|---|---|
| Hasil video | Sebelumnya | Putar | Berikutnya | Kembali ke Alat | Menu hasil | – |
| Menu hasil | Ubah kueri | – | Ke chat | Kembali | Panel | – |
| Video berjalan | – | – | – | – | Jeda dan Kontrol | – |
| Kontrol | Geser waktu | Lanjutkan | Ulang 10 dtk | Ke hasil | Panel | – |
| Geser waktu | Mundur 10 dtk | – | Maju 10 dtk | Ke kontrol | Lompat | Lanjutkan |
| Lompat | Awal | Tengah | Akhir | Mundur satu tingkat | Selesai | – |
| Cari gagal / kosong | Ubah kueri | – | Coba lagi | Kembali | Panel | – |
| Putar diblokir | Tanpa suara | – | Coba lagi | Ke hasil | Panel | – |
| Putar gagal | Ubah kueri | – | Coba lagi | Ke hasil | Panel | – |

- Tinjau kueri video hanya berisi Ubah dan Cari.
- Di Lompat, tiap pilihan menampilkan rentangnya. Di bawah 40 detik kembali ke Geser waktu. Di tingkat pertama, tahan ← kembali ke Geser waktu.
- Geser ±1 menit dihapus karena sudah ditangani Lompat.
- Panel tidak boleh menutupi pemutar yang berjalan.
- Video yang dibuka dari jawaban memakai Ke jawaban sebagai pengganti Ke hasil. Disetujui 31 Desember 2026.

## Percakapan

Ketik, Menu ketik, Saran lain dan Angka sama dengan Keyboard. Saat draf kosong, tahan ← di Ketik menuju Beranda. Menu ketik berisi Saran lain, Tinjau, Angka.

| Layar | ← | ↑ | → | Tahan ← | Tahan ↑ | Tahan → |
|---|---|---|---|---|---|---|
| Tinjau | Ubah | – | **Bacakan** | Kembali | Panel | – |
| Sesudah dibacakan | Ulangi | – | Kalimat baru | Kembali | Panel | – |

## Kontrol IoT

| Layar | ← | ↑ | → | Tahan ← | Tahan ↑ | Tahan → |
|---|---|---|---|---|---|---|
| Kontrol IoT | Saklar 1 | Saklar 2 | Saklar 3–4 | Beranda | Panel | – |
| Saklar 3–4 | Saklar 3 | – | Saklar 4 | Kembali | Panel | – |
| Konfirmasi saklar | Batal | – | **Nyalakan / Matikan** | Kembali | Panel | – |

Setiap saklar dikonfirmasi dulu.

## Keputusan saya, mohon dicek

- Isi layar Angka (kelompok lalu digit), Saran lain, Usulan kalimat dan Sumber.
- Menu tinjau tanpa Hapus kata, dan Rapikan di →, supaya tahan yang lepas cepat tidak mengirim atau menghapus apa pun.
- Konfirmasi berlaku untuk semua saklar, bukan hanya alat berisiko.

## Diserahkan ke pelaksana

Tampilan ubin panel, label singkat, pemecahan digit di dalam kelompok angka, dan urutan pengerjaan.
