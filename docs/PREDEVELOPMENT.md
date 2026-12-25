# Checklist persiapan Vision AI

**Fase E0 · Dokumentasi dan perancangan.** Mulai di bagian B. Centang satu butir setelah keputusan atau hasil yang diminta tercatat di dokumen tertaut. Gunakan checklist ini sebagai indeks. Simpan alasan dan detail di dokumen pemilik, status story di [PROGRESS](../PROGRESS.md).

## A. Sudah ditetapkan

- [x] **Lingkup produk.** [PRODUCT](PRODUCT.md) mencakup kendali tatapan, keyboard ternary, bantuan menulis, asisten pencarian, video dan PDF. Prioritas implementasi masih terbuka.
- [x] **Bantuan menulis.** [Desain A](WRITING_ASSIST.md) menjadi pilihan awal. Pengguna melihat satu saran dan bisa lanjut mengetik tanpa menolaknya. Desain B tetap pembanding.
- [x] **Aturan kerja.** [AGENTS](../AGENTS.md) menetapkan batas wewenang. [CLAUDE](../CLAUDE.md) merujuk aturan yang sama. [CODING_STANDARDS](CODING_STANDARDS.md) dan [WORKFLOW](WORKFLOW.md) berlaku di proyek ini.
- [x] **Struktur dokumen.** [README](../README.md), [ROADMAP](../ROADMAP.md), [template story](../specs/TEMPLATE.md) dan [struktur riset](../Riset/README.md) tersedia.

## B. Sebelum coding pertama

Usulan pertama adalah simulasi satu gestur menghasilkan satu pilihan. Enam butir di bawah menyiapkan keputusan produk dan kontrak yang dibutuhkan untuk pekerjaan itu. Rekomendasi dapat diubah tanpa menulis ulang dokumen dari awal.

- [ ] **B1 · Tentukan pengguna dan situasi di [PRODUCT](PRODUCT.md).** Penggagas memilih siapa yang dibantu, apa hambatannya, perangkat, bahasa, tempat penggunaan dan bantuan awal yang diperbolehkan. Usulan awal adalah pelajar dengan hambatan motorik dan komunikasi yang dapat mengarahkan mata, memakai laptop RGB berbahasa Indonesia. Catat izin kamera terpisah dari kemandirian di dalam aplikasi.
- [ ] **B2 · Batasi tugas pertama di [PRODUCT](PRODUCT.md) dan [ROADMAP](../ROADMAP.md).** Penggagas memilih satu perjalanan dari awal sampai berhasil, satu kegagalan dan fitur yang ditunda. Usulan awal adalah memilih video “fase bulan” dari katalog uji, memutar, menjeda lalu kembali. Jika video gagal, pengguna bisa memilih hasil lain. PDF dan pencarian AI menyusul. Simulasi E1 hanya memeriksa mekanisme pilih dalam perjalanan ini.
- [ ] **B3 · Rancang interaksi di [INTERACTION](INTERACTION.md).** Tinjau sketsa satu layar tiga pilihan dan alur netral → arah stabil → netral → satu aksi. Sepakati arti kiri, atas, kanan, atas panjang dan sinyal hilang. Telusuri dengan contoh di atas kertas apa yang terjadi jika pengguna membaca, salah arah atau kehilangan pelacakan. Tentukan cara kembali, membatalkan dan beristirahat.
- [ ] **B4 · Tetapkan hasil yang terlihat di [story pertama](../specs/interaction/F01-selection/S01-single-selection.md).** Untuk simulasi, bandingkan urutan aksi aktual dengan urutan yang diharapkan. Satu aksi ganda atau aksi setelah pembatalan menggagalkan kasus itu. Rumusan paper dan pembanding ilmiah dapat menunggu.
- [ ] **B5 · Tetapkan kontrak dan alat minimum di [ARCHITECTURE](../ARCHITECTURE.md).** Tim teknis menuliskan masukan, keluaran, pemilik state, satuan waktu, batas data dan cara menjalankan tes pertama. Usulan simulasi memakai TypeScript dengan data sintetis lokal dan satu alat uji, misalnya Vitest. Tentukan runtime dan pengelola paket saat memilih stack. Simulasi tidak memerlukan kamera, API, akun, hosting atau framework UI.
- [ ] **B6 · Tinjau [E1/F01/S01](../specs/interaction/F01-selection/S01-single-selection.md).** Tim mencocokkan setiap kriteria dengan contoh masukan dan keluaran, termasuk batas waktu, pergantian arah dan data lama. Perjelas definisi netral stabil dan sampel kedaluwarsa. Gunakan parameter sintetis untuk simulasi. Setelah memenuhi [Definition of Ready](WORKFLOW.md), pindahkan story di PROGRESS ke Ready. Kolom hasil aktual tetap kosong sampai uji dilakukan.

**Batas fase.** Checklist ini mengatur persiapan. Pengembangan dimulai setelah ada instruksi untuk memulai. Instalasi, Git, pembuatan aplikasi dan pengujian aktual berada di tahap implementasi.

## C. Desain dan pemodelan sebelum mengerjakan fitur terkait

Gunakan bagian ini sebagai agenda desain lanjutan. Kerjakan sebelum tahap yang disebutkan. Dokumen baru hanya perlu dipisahkan bila detailnya tidak lagi mudah dikelola di dokumen pemilik.

| Sebelum tahap | Dokumen pemilik | Keputusan dan hasil yang harus tersedia |
|---|---|---|
| UI pertama | [INTERACTION](INTERACTION.md) | Peta layar dan wireframe kondisi normal, menunggu, salah pilih, istirahat dan pulih. Tentukan ukuran layar uji, tata letak sasaran, status fokus, kontras, keterbacaan dan alternatif input. |
| Integrasi kamera E1 | [ARCHITECTURE](../ARCHITECTURE.md) dan [Sumber](../Riset/01-Catatan/Sumber.md) | Spesifikasi kamera dan browser, alur izin, model kandidat, lisensi, cara kalibrasi, pemetaan keluaran ke arah, validitas dan kondisi hilang sinyal. Bandingkan WebEyeTrack dengan landmark terkalibrasi sebagai usulan awal. |
| Evaluasi model gaze | [Riset](../Riset/README.md) | Tentukan acuan arah, kondisi cahaya, jarak, pose, pemisahan kalibrasi dan uji, unit per orang serta sesi. Tetapkan batas aktivasi salah, latensi dan kegagalan berdasarkan kebutuhan. Pilih model sesudah pengukuran. |
| Keyboard dan saran E2 | [WRITING_ASSIST](WRITING_ASSIST.md) dan [E2/F02/S01](../specs/keyboard/F02-writing-assist/S01-review-suggestion.md) | Lengkapi pemetaan huruf, spasi, angka, tanda baca, koreksi dan pemulihan. Telusuri abaikan, pakai dan urungkan. Bandingkan kandidat tetap sebelum menguji kamus atau model bahasa lokal. |
| Video dan PDF E3 | [PRODUCT](PRODUCT.md) dan [INTERACTION](INTERACTION.md) | Pilih sumber berizin, kontrol wajib, cara kembali ke posisi semula serta penanganan embed gagal, dokumen rusak dan kontrol pihak ketiga. |
| Chat dan pencarian E4 | [ARCHITECTURE](../ARCHITECTURE.md) | Daftar tindakan yang diizinkan, argumen, sumber ID, siapa yang menyetujui dan cara membatalkan. Tentukan provider, biaya, batas kueri, kegagalan dan jalur manual. Uji bahwa menerima saran teks tidak mengirim pesan. |
| Pelatihan khusus bila diperlukan | [Model dan dataset](REUSE.md#model-dan-dataset) | Periksa kekurangan kandidat dan opsi adaptasi. Cari data berizin yang sesuai sebelum merencanakan pengumpulan sendiri. Tetapkan acuan keberhasilan dan kriteria berhenti. |

## D. Sebelum melibatkan pihak luar

- [ ] **Sebelum data nyata atau layanan eksternal.** Perinci aliran data di [ARCHITECTURE](../ARCHITECTURE.md). Susun `docs/SECURITY.md` untuk akses, rahasia, minimisasi, retensi, penghapusan dan respons insiden sebelum integrasi yang relevan.
- [ ] **Sebelum merekrut atau merekam peserta pada tahap mana pun.** Lengkapi protokol di [Riset](../Riset/README.md) untuk izin yang berlaku, persetujuan yang dapat diakses, wali bila relevan, hak berhenti, istirahat, penanganan data, jumlah peserta dan aturan analisis. Ini termasuk uji kamera awal bersama peserta.
- [ ] **Sebelum mengunci studi lomba.** Catat edisi dan pedoman resmi AISEEF, kategori, batas proyek, tenggat serta format bukti di [Riset](../Riset/README.md). Ketentuan tersebut belum terverifikasi.
- [ ] **Sebelum publikasi atau deployment.** Pastikan otorisasi, hak distribusi model dan aset, cara pemulihan serta pemeriksaan layanan. Tulis `docs/DEPLOYMENT.md` setelah target dipilih.

## E. Diisi sambil membangun

Catat setup lokal dan perintah yang sudah dicoba di README atau `docs/LOCAL_DEV.md`. Simpan verifikasi fitur di [spec](../specs/TEMPLATE.md), perubahan kontrak di ARCHITECTURE dan temuan penelitian di [Hasil](../Riset/01-Catatan/Hasil.md). Tautkan bukti yang sama bila relevan di dua tempat.

## Format jawaban singkat untuk diskusi pertama

1. Pengguna pertama, lingkungan dan perangkat saya adalah …
2. Tugas pertama dianggap selesai ketika pengguna …
3. Bantuan yang boleh diberikan sebelum dan selama tugas adalah …
4. Jika salah pilih atau lelah, pengguna harus bisa …
5. Fitur yang boleh menunggu sampai alur pertama berhasil adalah …
