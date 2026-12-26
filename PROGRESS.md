# Vision AI · Memo proyek

**26 Desember 2026 · E1 · Kendali · Fondasi web lokal S02 selesai**

[Fase 02](docs/PREDEVELOPMENT.md#fase-02) ditunda setelah tinjauan awal D4. D5–D9 masih terbuka. Catat kebutuhan UI di Markdown saja.
Lihat [roadmap](ROADMAP.md) dan [cara menjalankan simulasi](README.md#menjalankan-simulasi-lokal).

## Sudah selesai
- [Aturan deklarasi dan styling](docs/CODING_STANDARDS.md#deklarasi-dan-styling) masuk pemeriksaan [Definition of Done](docs/WORKFLOW.md#definition-of-done). Pemeriksaan masih manual.
- Fase 00 selesai. [Alur agent](AGENTS.md) sekuensial. Prioritaskan software, [model terlatih dan dataset yang tersedia](docs/REUSE.md#model-dan-dataset). Paper menyusul di E5.
- Draf produk, interaksi, arsitektur dan riset awal tersedia. [Mekanisme A](docs/WRITING_ASSIST.md) disepakati sebagai satu-satunya cara menerima saran. Efisiensi belum diuji. [V3](docs/PRODUCT.md) menetapkan carousel satu kartu untuk video. V4 disepakati. Hold Up terkonfirmasi menampilkan [cue dinamis](docs/INTERACTION.md#cue-dinamis) di pemutar dan meminta jeda bila video berjalan. V5 memakai gestur diskret sebagai dasar. [V6](docs/PRODUCT.md#v6--satu-sesi-aktif) membatasi MVP ke satu sesi tanpa penelusuran riwayat chat. Belum diuji.

## Lanjut dari sini
[Chat utama dan Tools](docs/PRODUCT.md#b2--chat-utama-dan-tools) disepakati. Setelah kalibrasi pengguna bisa langsung mengetik. Video dan PDF tersedia melalui Tools. [Membaca per bagian](docs/INTERACTION.md#membaca-per-bagian) dan integrasi alat belum diuji.
Pencarian kontekstual atas permintaan disepakati. Tawaran proaktif ditunda. Kirim ke chat dan Cari tetap terpisah.

[Generative UI](ARCHITECTURE.md#generative-ui) memakai komponen yang sudah dirancang. Pemeriksaan jawaban per bagian masuk E3 dan kartu video ke pemutar internal masuk E4. Belum diuji.


**[B3 selesai di atas kertas](docs/PREDEVELOPMENT.md)** · [Jeda otomatis](docs/INTERACTION.md#jeda-otomatis) hanya untuk input mata. Saran tambahan masuk [Future Development](ROADMAP.md#future-development) untuk ditinjau setelah prototipe dicoba. **B4 selesai di atas kertas.** [E1/F01/S01](specs/interaction/F01-selection/S01-single-selection.md#uji-penerimaan-simulasi) menetapkan riwayat aksi yang diharapkan sampai pemulihan. Simulasi selesai.

**[B5 selesai di atas kertas](ARCHITECTURE.md#b5--kontrak-simulasi-satu-pilihan).** [Pilihan C · platform web hybrid](ARCHITECTURE.md#platform-web-hybrid) disepakati. Pengembangan awal tetap lokal. [Laptop menjadi perangkat utama](docs/PRODUCT.md). Akses lewat HP adalah tujuan tambahan yang belum diuji. Kontrak simulasi dan [stack MVP frontend, backend dan tools](ARCHITECTURE.md#stack-mvp) tercatat. [Enam rute internal](ARCHITECTURE.md#api-internal), konektor, validasi Zod dan [penyimpanan sesi](ARCHITECTURE.md#server-dan-penyimpanan) masih rancangan. Model, provider dan kinerja perangkat belum divalidasi. Instalasi lokal terbatas pada alat simulasi.

**B6 selesai di atas kertas · Ready** — [E1/F01/S01](specs/interaction/F01-selection/S01-single-selection.md#contoh-bertanda-waktu) memenuhi kriteria persiapan simulasi. [Batas waktu sintetis](ARCHITECTURE.md#b6--waktu-simulasi) diuji pada sampel sintetis.

**[D1 selesai](docs/INTERACTION.md#d1--riset-layar-tiga-pilihan)** — Tiga acuan dan inventaris komponen B3 ditinjau dari dokumentasi. Teks status masih usulan. Belum ada prototipe atau uji webcam.

**[D2 selesai di atas kertas](docs/INTERACTION.md#d2--papan-arah-visual)** — Ikon besar dan fokus jelas saat memilih. Konten mendominasi saat membaca dan menonton. [Usulan dari lima sketsa](docs/INTERACTION.md#cue-dinamis) menampilkan semua arah saat gestur baca dimulai dan progres hanya di sisi aktif. Belum ada persetujuan gaya akhir, render atau uji pengguna.

**D3 · Interaksi.** [B · Dynamic dan splash](docs/INTERACTION.md#cue-dinamis) disepakati. Satu riak setengah lingkaran menandai arah terbaca. [Respons kartu](docs/INTERACTION.md#respons-kartu-saat-dipilih) menandai pilihan terkonfirmasi sebelum isi berganti. Pilihan awal keyboard memakai Soft Press + Crossfade selama total 180 ms. Keterlihatan dan kenyamanan saat mengetik berulang belum diuji.

**D3 · [Keyboard floating](docs/WRITING_ASSIST.md#keyboard-floating-dan-saran-hybrid)** disepakati dengan saran hybrid dan petunjuk gestur pasif. Adaptive Focus menyembunyikan chat secara bertahap saat keyboard dibuka dan menampilkannya kembali saat keyboard ditutup. Prioritaskan pesan singkat, dengan contoh hingga tiga paragraf untuk wireframe. Redaksi masih usulan. Belum diuji.

**D3 · [Main Chat](docs/INTERACTION.md#membaca-per-bagian)** memakai Immersive Reading dan Adaptive Generative UI. Pertanyaan tampil hanya pada bagian pertama jawaban. Belum diuji.

**D3 · [Menunggu jawaban](docs/INTERACTION.md#menunggu-jawaban)** memakai Animated Logo dengan teks awal “Menyiapkan jawaban”. Block Streaming dipilih untuk rancangan awal. Animasi dan pengiriman per blok belum diuji.

**D3 · [Kontrol respons](docs/INTERACTION.md#kontrol-respons)** memakai Hentikan untuk mempertahankan jawaban parsial, Kembali untuk menutup kontrol dan Sunting untuk memulihkan pertanyaan di keyboard. Istirahat tetap otomatis. Belum diuji.

**D3 · [Navigasi chat dan Tools](docs/INTERACTION.md#navigasi-chat-dan-tools)** disepakati. Tools tersedia di kiri dari chat utama dan menu baca. Jalur kembali dan pemulihan draf belum diuji.

**D3 · [Carousel video](docs/INTERACTION.md#v3--carousel-video)** memakai Crossfade dan Fixed Navigation. Arah di batas daftar nonaktif. Tahan atas membuka menu. Belum diuji.

**D3 · [Hasil video kosong](docs/INTERACTION.md#hasil-video-kosong)** memakai Saran AI, Kembali dan Sunting. Pencarian alternatif menunggu pilihan Cari. Belum diuji.

**D3 · [Kartu informasi PDF](docs/INTERACTION.md#kartu-informasi-pdf)** disepakati dengan satu kalimat pembeda per hasil. Ketersediaan informasi pembeda dalam katalog dan keterbacaan kartu belum diuji.

**D3 · [Adaptive Reader](docs/INTERACTION.md#adaptive-reader)** disepakati. PDF tersembunyi selama tanya jawab. Pemulihan halaman, posisi baca dan zoom belum diuji.

**D3 · [Adaptive Context](docs/INTERACTION.md#adaptive-context)** disepakati. Cakupan mengikuti pertanyaan dan posisi baca. Pemetaan teks, bab dan dokumen panjang belum diuji.

**D3 · [Contextual Clarification](docs/INTERACTION.md#contextual-clarification)** disepakati untuk chat, PDF dan pencarian. [Qwen3 4B](Riset/01-Catatan/Sumber.md#model-lokal-dan-alat) tetap kandidat awal. Ketepatan klarifikasi, penggunaan sumber dan performa bersama kamera belum diuji.

**D3 · [Assisted Setup](docs/INTERACTION.md#pengantar-dan-tutorial)** disepakati. Setiap awal sesi ada pengantar dan petunjuk. Tutorial tanpa sentuhan menjadi target, dengan bantuan pendamping berlabel bila diperlukan. Belum diuji.

**D3 · [Hybrid Calibration](docs/INTERACTION.md#hybrid-calibration)** disepakati. Ikuti titik lalu validasi dengan gestur baru pada kartu latihan. Belum diuji dengan webcam.

**D3 · [Adaptive Recalibration](docs/INTERACTION.md#adaptive-recalibration)** disepakati. Profil lokal opsional memerlukan persetujuan dan validasi singkat tiap sesi. Pemakaian ulang dan pemulihan belum diuji.

**D3 · [Pemetaan tetap](docs/INTERACTION.md)** memakai kiri, atas dan kanan. Pengguna melaporkan bahwa tatapan atas terasa lancar dan akurat saat mencoba Look to Speak. Akurasi Vision AI di webcam laptop belum diuji.

**D3 · [Hybrid Settings](docs/INTERACTION.md#hybrid-settings)** disepakati. Pengaturan harian melalui mata, pengaturan teknis dan akun dapat dibantu pendamping. MVP memakai tiga preset tanpa pengaturan angka manual. Nilai durasi, alur percobaan dan pemulihan belum diuji.

**D3 · [Menu global](docs/INTERACTION.md#menu-global)** disepakati dengan Beranda, Kembali dan Pengaturan. Kalibrasi ulang ada di Pengaturan. Pemulihan draf dan posisi konten belum diuji.

**D3 · [FigJam](https://www.figma.com/board/XnWAHskU7zo81QpUS9IO89)** memuat 50 kondisi inti dan 16 rincian. [Pemetaan yang disepakati](docs/INTERACTION.md#pemetaan-tambahan) mengisi 38 sel kosong pada 12 kondisi. [Sembilan jalur](docs/INTERACTION.md#penelusuran-tanpa-webcam) ditelusuri di atas kertas. Belum ada simulasi aplikasi atau uji webcam.

**D4 · [W05 dan W06](https://www.figma.com/design/mAF0Qg4n8GR8bSNRtOM71A?node-id=2-1151)** memuat 20 tampilan statis. Tujuh tampilan v2 memperlihatkan progres tatapan dari tepi layar di belakang kartu aktif. [Pemeriksaan visual](docs/INTERACTION.md#d4--wireframe-tiga-pilihan) mencakup Hapus pada laptop dan saran di HP. Grup layar belum terhubung ke komponen Auto Layout. Belum diuji dengan webcam.

**Berikutnya** — Susun spesifikasi masukan webcam laptop untuk F01 dengan [aturan reuse](docs/REUSE.md#model-dan-dataset). Tetapkan cara membedakan membaca bebas dari perintah dan menangani sinyal hilang.

## Development · [Satu fitur aktif](docs/WORKFLOW.md#satu-fitur-aktif)

- **Fitur / story aktif** — F01 pemilihan · In Review. [E1/F01/S01](specs/interaction/F01-selection/S01-single-selection.md) Done untuk simulasi. [E1/F01/S02](specs/interaction/F01-selection/S02-web-foundation.md) Done untuk fondasi web lokal. Belum ada story baru aktif.
- **Verifikasi terakhir** — L1 instalasi bersih, format, tipe, lint dan build lulus. L2 52/52 tes, riwayat 681 sampel identik. L3 HTTP lokal dev dan produksi lulus. Peringatan ESLint 9 transitif tercatat di S02. L4–L5 belum dilakukan.
- **Belum diuji** — Pemisahan tatapan baca dan perintah dengan webcam serta [kandidat autentikasi](ARCHITECTURE.md). Keduanya dapat menunggu sampai tahap integrasi terkait.
- **Backlog** — [E2/F02/S01](specs/keyboard/F02-writing-assist/S01-review-suggestion.md)
