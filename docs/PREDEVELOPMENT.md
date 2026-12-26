# Checklist persiapan Vision AI

**Fase E0 · Dokumentasi dan perancangan.** Mulai di bagian B. Centang satu butir setelah keputusan atau hasil yang diminta tercatat di dokumen tertaut. Gunakan checklist ini sebagai indeks. Simpan alasan dan detail di dokumen pemilik, status story di [PROGRESS](../PROGRESS.md).

## A. Sudah ditetapkan

- [x] **Lingkup produk.** [PRODUCT](PRODUCT.md) mencakup kendali tatapan, keyboard ternary, bantuan menulis, Penjelasan AI, pencarian, video dan PDF. Penjelasan AI diprioritaskan setelah keyboard.
- [x] **Bantuan menulis.** [Mekanisme A](WRITING_ASSIST.md) saja. Maksimal satu pratinjau, Hold Up lalu kiri untuk menerima. Lanjut mengetik untuk mengabaikan.
- [x] **Aturan kerja.** [AGENTS](../AGENTS.md) menetapkan batas wewenang. [CLAUDE](../CLAUDE.md) merujuk aturan yang sama. [CODING_STANDARDS](CODING_STANDARDS.md) dan [WORKFLOW](WORKFLOW.md) berlaku di proyek ini.
- [x] **Struktur dokumen.** [README](../README.md), [ROADMAP](../ROADMAP.md), [template story](../specs/TEMPLATE.md) dan [struktur riset](../Riset/README.md) tersedia.

## B. Sebelum coding pertama

Fase 01 (B1–B3) menetapkan produk dan interaksi. Fase 03 (B4–B6) menyiapkan simulasi satu gestur menghasilkan satu pilihan. [Fase 02](#fase-02) memiliki checklist tersendiri untuk desain antarmuka.

- [x] **B1 · Pengguna dan situasi ditetapkan di [PRODUCT](PRODUCT.md).** Kemandirian Level 2 setelah penyiapan dan login. Laptop menjadi perangkat utama. Akses lewat HP adalah tujuan tambahan.
- [x] **B2 · Batasi tugas pertama di [PRODUCT](PRODUCT.md#b2--tugas-pertama) dan [ROADMAP](../ROADMAP.md).** Alur Penjelasan AI hingga pertanyaan lanjutan dan pemulihan saat gagal disepakati. Web, video dan PDF menyusul. Simulasi E1 hanya memeriksa mekanisme pilih.
- [x] **B3 · Rancangan interaksi awal di [INTERACTION](INTERACTION.md#b3--membedakan-tatapan-dan-perintah).** Sketsa tiga pilihan dan contoh membaca, salah arah, kembali, pembatalan dan pemulihan input tersedia di atas kertas. Belum diuji.
- [x] **B4 · Tetapkan hasil yang terlihat di [story pertama](../specs/interaction/F01-selection/S01-single-selection.md).** Untuk simulasi, bandingkan urutan aksi aktual dengan urutan yang diharapkan. Satu aksi ganda atau aksi setelah pembatalan menggagalkan kasus itu. Rumusan paper dan pembanding ilmiah dapat menunggu.
- [x] **B5 · [Kontrak dan alat minimum](../ARCHITECTURE.md#b5--kontrak-simulasi-satu-pilihan).** Masukan, keluaran, pemilik state, waktu, batas data dan rencana uji pertama tercatat. Simulasi sudah dijalankan.
- [x] **B6 · Tinjauan kesiapan.** [E1/F01/S01](../specs/interaction/F01-selection/S01-single-selection.md#contoh-bertanda-waktu) memetakan kriteria ke masukan dan keluaran sesuai [Definition of Ready](WORKFLOW.md#definition-of-ready). Hasil simulasi tercatat di spec.

**Batas fase.** Checklist ini mengatur persiapan. Pengembangan dimulai setelah ada instruksi untuk memulai. Instalasi, Git, pembuatan aplikasi dan pengujian aktual berada di tahap implementasi.

### Fase 02

**UI/UX dan desain visual.** Mulai dari sketsa B3 untuk layar tiga pilihan. Terapkan [pemilihan komponen per layar](REUSE.md#desain-ui-per-layar) sebelum membuat wireframe. Catat keputusan di [Interaksi](INTERACTION.md) dan tinjau kembali bagian yang berubah sebelum membuat UI fitur berikutnya. Selama perancangan, gunakan Markdown. Pembuatan prototipe interaktif menunggu instruksi pengembangan.

- [x] **D1 · Riset desain.** [Perbandingan dan inventaris B3](INTERACTION.md#d1--riset-layar-tiga-pilihan) tersedia. Rekomendasi belum diuji.
- [x] **D2 · Arah visual.** [Prinsip akses dan tiga alternatif visual](INTERACTION.md#d2--papan-arah-visual) tersedia. [B · Dynamic dan splash](INTERACTION.md#cue-dinamis) disepakati untuk interaksi. Tema visual masih terbuka.
- [x] **D3 · Arsitektur informasi.** [Pemetaan kontrol dan jalur kembali](INTERACTION.md#audit-kontrol-d3) disepakati untuk rancangan awal. Gunakan [inventaris komponen B3](INTERACTION.md#d1--riset-layar-tiga-pilihan) untuk layar pertama.
- [ ] **D4 · Wireframe ditunda.** Pertahankan [sketsa yang ada](INTERACTION.md#d4--wireframe-tiga-pilihan). Gunakan [catatan Markdown](INTERACTION.md#pemeriksaan-keyboard-e2). D4–D9 tidak menghambat simulasi E1.
- [ ] **D5 · Sistem desain.** Tetapkan warna, tipografi, jarak, radius, ikon dan komponen beserta status fokus. Periksa [aset yang tersedia](REUSE.md) dan lisensinya.
- [ ] **D6 · Mockup terperinci.** Terapkan sistem desain dan periksa konsistensi label serta posisi pilihan saat status berubah.
- [ ] **D7 · Animasi dan umpan balik.** Tentukan transisi, progres gestur, tanda siap dan konfirmasi aksi. Sediakan tampilan minim gerak.
- [ ] **D8 · Aksesibilitas.** Periksa apakah perilaku bawaan seperti fokus otomatis atau perpindahan kartu mengganggu tatapan baca. Tinjau kontras, keterbacaan, petunjuk selain warna, beban perpindahan mata, alternatif input serta cara batal, istirahat dan pulih tanpa tangan.
- [ ] **D9 · Prototipe interaktif.** Telusuri skenario membaca, memilih, membatalkan dan kehilangan sinyal. Pisahkan hasil simulasi dari pengamatan webcam.

## C. Desain dan pemodelan sebelum mengerjakan fitur terkait

Gunakan bagian ini sebagai agenda desain lanjutan. Kerjakan sebelum tahap yang disebutkan. Dokumen baru hanya perlu dipisahkan bila detailnya tidak lagi mudah dikelola di dokumen pemilik.

| Sebelum tahap | Dokumen pemilik | Keputusan dan hasil yang harus tersedia |
|---|---|---|
| UI pertama | [INTERACTION](INTERACTION.md) | Gunakan [checklist desain D1–D9](#fase-02) untuk layar pertama. |
| Integrasi kamera E1 | [ARCHITECTURE](../ARCHITECTURE.md) dan [Sumber](../Riset/01-Catatan/Sumber.md) | Spesifikasi kamera dan browser, alur izin, model kandidat, lisensi, cara kalibrasi, pemetaan keluaran ke arah, validitas dan kondisi hilang sinyal. Bandingkan WebEyeTrack dengan landmark terkalibrasi sebagai usulan awal. |
| Evaluasi model gaze | [Riset](../Riset/README.md) | Tentukan acuan arah, kondisi cahaya, jarak, pose, pemisahan kalibrasi dan uji, unit per orang serta sesi. Tetapkan batas aktivasi salah, latensi dan kegagalan berdasarkan kebutuhan. Pilih model sesudah pengukuran. |
| Keyboard dan saran E2 | [WRITING_ASSIST](WRITING_ASSIST.md) dan [E2/F02/S01](../specs/keyboard/F02-writing-assist/S01-review-suggestion.md) | Lengkapi [pemetaan huruf, spasi dan angka](INTERACTION.md#keyboard-dasar), koreksi dan pemulihan. Telusuri abaikan, pakai dan urungkan. Bandingkan kandidat tetap sebelum menguji kamus atau model bahasa lokal. |
| Penjelasan AI E3 | [PRODUCT](PRODUCT.md) dan [ARCHITECTURE](../ARCHITECTURE.md) | Tetapkan konteks aktif, tinjauan sebelum kirim, pembatalan, pemulihan draf, provider, biaya dan batas data. |
| Video dan PDF E4 | [PRODUCT](PRODUCT.md) dan [INTERACTION](INTERACTION.md) | Pilih sumber berizin, kontrol wajib, cara kembali ke posisi semula serta penanganan embed gagal, dokumen rusak dan kontrol pihak ketiga. |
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
