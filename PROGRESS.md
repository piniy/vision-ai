# Vision AI · Memo proyek

**29 Desember 2026 · E1–E3 · Alur inti berjalan dengan tombol panah, webcam fisik belum diukur**

- **Arah baru 31 Desember** — [Keputusan](PLAN.md#arah-yang-disepakati-31-desember-2026) disepakati. Sudah diterapkan: menu awal Percakapan, Vision AI dan Kontrol IoT (Percakapan dan Kontrol IoT masih kosong), serta panel Setting untuk mouse dan keyboard berisi preset sensitivitas, saklar tanpa kembali ke tengah dan kalibrasi. 112 tes lulus; menu dan panel dicoba di browser tanpa kamera. Sensitivitas dan saklar belum dicoba dengan webcam. Arah visual A (Tepi) dipilih dan sudah diterapkan bersama keyboard tiga lirikan per huruf serta tema terang dan gelap di Setting. 111 tes lulus; layar ketik dicoba di browser dengan tombol panah, layar jawaban belum dilihat dengan tampilan baru, webcam belum. Angka, saran kalimat saat mengetik dan tinggi ambang tahan untuk keyboard baru belum dikerjakan atau diukur. PDF dan YouTube sudah dibangun ulang: tombol menyempit di tepi sehingga tidak menutupi isi. Dicoba di browser pada lebar 1015 px, tema gelap, dengan hasil video tiruan dan pemutar asli; HP dan tema terang belum. Geser waktu punya Lompat belah tiga (tahan atas), dites dan dicoba di browser, belum dengan webcam. Berikutnya: Percakapan (TTS) dan Kontrol IoT, menunggu persetujuan. Ini menggantikan butir **Berikutnya** di bawah.
- **Hasil terakhir** — [Mengetik, meninjau, bertanya, membaca dan bertanya lagi](specs/keyboard/F02-writing-assist/S02-core-flow.md) tersedia di halaman utama. Bukti dan batasnya ada di spec.
- **Rancangan** — [105 layar untuk semua fitur](docs/INTERACTION.md#rancangan-layar-lengkap), 51 di antaranya sudah ada di aplikasi. Enam pemetaan baru sudah disepakati (Opsi tulis, Istirahat di Menu, kamera berhenti, tahan di Tools, Bacakan di Tinjau, telusuri sumber), belum diterapkan di aplikasi.
- **Tampilan** — Layar utama memakai [gelombang tatapan dari tepi](docs/INTERACTION.md#cue-dinamis) dan [jawaban tersusun dari blok](ARCHITECTURE.md#generative-ui). Dicoba dengan tombol panah dan jawaban contoh, belum dengan webcam atau model AI.
- **Model AI** — Qwen3 4B Instruct 2507 (Q4_K_M) terpasang di Ollama sebagai `qwen3-4b-instruct`, diatur di `apps/web/.env.local`. Dicoba lewat API aplikasi pada RTX A500 4 GB, belum lewat layar, webcam atau bersama kamera. Satu contoh Rapikan kalimat selesai dalam 3 detik dan satu pertanyaan PDF dalam 23 detik. Jawaban kosong, penolakan karena PDF tidak terkait dan pilihan lanjutan yang hilang [sudah diperbaiki](specs/keyboard/F02-writing-assist/S04-answer-cards.md#perbaikan-dengan-model-sungguhan). Isi jawaban masih kadang keliru, jadi mutu model perlu dinilai sebelum dipakai.
- **Terhambat** — Akun dan perangkat pada tabel fitur di [rencana](PLAN.md#fitur-utama) menunggu persetujuan pemilik produk. YouTube, PDF, pencarian web dan login ditetapkan sebagai fitur utama.
- **Penyiapan mata** — Halaman utama kini memakai [satu tatapan ke tengah](docs/INTERACTION.md#penyiapan-singkat) dengan MobileGaze. Kalibrasi tujuh titik menjadi cadangan di Menu → Lainnya. 110 tes lulus dan alurnya dicoba di browser dengan kamera dan sudut mata tiruan. Izin distribusi MobileGaze belum diperiksa.
- **Pelacak mata** — [SaccadeJS](Riset/01-Catatan/Sumber.md#saccadejs) terpasang sebagai mode kedua di halaman latihan. Worker, model dan kalibrasi awal berjalan di Edge dengan kamera tiruan. Akurasi pada mata sungguhan belum diuji.
- **Keputusan** — Draf boleh dikirim ke AI daring hanya saat pengguna memilih [Rapikan kalimat](PLAN.md#rapikan-kalimat). [S03](specs/keyboard/F02-writing-assist/S03-tidy-sentence.md) sudah dibuat dan dicoba dengan jawaban contoh, belum dengan model AI atau webcam.
- **PDF** — [Katalog, pembaca dan tanya jawab dengan kutipan halaman](specs/documents/F01-pdf/S01-read-and-ask.md) berjalan dengan tombol panah dan jawaban contoh. Isi katalog masih dua PDF contoh.
- **Pencarian web** — [Kueri disetujui dulu, lalu jawaban dengan sumber yang diperiksa](specs/search/F01-web/S01-approved-search.md) berjalan dengan hasil contoh. Menunggu kunci Tavily.
- **YouTube** — [Mencari, menonton, menjeda dan menggeser waktu](specs/video/F01-youtube/S01-search-and-watch.md) berjalan dengan hasil contoh dan pemutar asli. Menunggu kunci YouTube Data API.
- **Kartu dalam jawaban** — [Video, halaman PDF dan klarifikasi](specs/keyboard/F02-writing-assist/S04-answer-cards.md) serta garis waktu pemutar sudah dibuat dengan jawaban contoh. 100 tes lulus dan alurnya dicoba di browser. Belum diuji dengan model AI atau webcam.
- **Berikutnya** — Ukur mode MobileGaze dan MediaPipe di [halaman latihan](README.md#latihan-webcam-laptop) dengan webcam fisik: gestur sesuai dan salah, serta salah aktif saat membaca. Hasilnya menentukan apakah arah atas dan tahan panjang bisa dipakai.

Catatan di bawah berasal dari 27 Desember 2026 dan sebelumnya.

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

**Berikutnya** — Bandingkan tiga mode pada [webcam fisik](specs/interaction/F01-selection/S03-webcam-input.md#percobaan-geometri-3d). Gunakan laptop yang sama, selesaikan kalibrasi dan validasi untuk kedua mode terkalibrasi, lalu catat keberhasilan tiap arah, salah pilih saat membaca, respons dan besar lirikan.

## Development · [Satu fitur aktif](docs/WORKFLOW.md#satu-fitur-aktif)

- **Fitur / story aktif** — F01 pemilihan · In Review. [E1/F01/S01](specs/interaction/F01-selection/S01-single-selection.md) Done untuk simulasi. [E1/F01/S02](specs/interaction/F01-selection/S02-web-foundation.md) Done untuk fondasi web lokal. [E1/F01/S03](specs/interaction/F01-selection/S03-webcam-input.md) In Review untuk perbandingan tiga mode.
- **Verifikasi terakhir** — Format, tipe, lint dan build lulus. 57 tes sintetis lulus dan riwayat 681 langkah S01 identik. Chrome menjalankan MobileGaze ONNX lalu masuk ke latihan dengan stream sintetis. Uji sudut sintetis memeriksa zona baca, pilihan dan pemulihan. [Bukti S03](specs/interaction/F01-selection/S03-webcam-input.md#percobaan-mode-tanpa-kalibrasi).
- **Perbaikan startup** — [Tahap pemuatan dan batas startup 60 detik](specs/interaction/F01-selection/S03-webcam-input.md#perbaikan-startup-model) diverifikasi dengan worker tertunda, aset 404 dan kamera palsu di Chrome serta Edge.
- **Respons MobileGaze** — [Ambang tahan 100 ms dan netral 80 ms](specs/interaction/F01-selection/S03-webcam-input.md#respons-gestur-pendek-mobilegaze) disertai syarat dua sampel arah. 60 tes sintetis lulus. Respons dan salah aktif pada webcam fisik masih perlu diukur.
- **Geometri 3D** — Kandidat terkalibrasi tersedia di `/gaze`. [Bukti S03](specs/interaction/F01-selection/S03-webcam-input.md#percobaan-geometri-3d) mencatat 62 tes sintetis, jejak S01 identik, dan startup Chromium dengan worker asli serta kamera sintetis. Bandingkan ketiga mode sebelum menetapkan pilihan.
- **Panduan kalibrasi** — [S03](specs/interaction/F01-selection/S03-webcam-input.md#panduan-kalibrasi) sekarang menunjukkan panah di posisi luar layar dan progres sampel tiap posisi. Kejelasan panduan masih perlu dicoba dengan webcam fisik.
- **Belum diuji** — Pemisahan tatapan baca dan perintah dengan webcam fisik, kenyamanan, penerimaan pemilik produk dan [kandidat autentikasi](ARCHITECTURE.md).
- **Backlog** — [E2/F02/S01](specs/keyboard/F02-writing-assist/S01-review-suggestion.md)
