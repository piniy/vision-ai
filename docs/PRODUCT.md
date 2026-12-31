# Tujuan dan batas produk

**Nama (31 Desember 2026).** Produk bernama **Lumineye**. **Vision AI** adalah nama fitur chat AI di dalamnya. Dokumen lama yang menyebut seluruh situs "Vision AI" berarti Lumineye. Kode aplikasi belum diubah.

## B1 · Pengguna dan situasi yang disepakati

Vision AI terbuka untuk siapa saja. Acuan desainnya adalah orang yang mengandalkan gerakan mata sebagai sarana interaksi utama atau satu-satunya, tanpa membatasi usia sasaran, diagnosis, pekerjaan atau tempat penggunaan tertentu.

Situs dirancang khusus untuk perintah mata diskret. Pengguna harus bisa membaca dan menonton tanpa memicu perintah. Usahakan jumlah gerakan dan pilihan tetap ringan saat mengetik dengan saran kata atau kalimat, membatalkan, beristirahat dan pulih setelah pelacakan terputus. Kenyamanan masih perlu diuji.

**Tujuan pengguna** adalah menemukan informasi yang ia pilih dan mengendalikan cara menikmatinya. Ukuran utama adalah penyelesaian tugas secara mandiri. Akurasi arah mata hanya menerangkan sebagian dari perjalanan itu.

## Kebutuhan dari penggagas

- Web dengan deteksi arah mata, navigasi dan keyboard ternary.
- [Keyboard MVP](INTERACTION.md#keyboard-dasar) mendukung percakapan sehari-hari dengan huruf A–Z, spasi dan angka 0–9. Pengguna dapat mengirim pertanyaan tanpa tanda tanya. Tanda baca, simbol dan penulisan rumus matematika ditunda agar pilihan tetap sederhana.
- [Bantuan menulis](WRITING_ASSIST.md) untuk koreksi ejaan, pelengkapan kata, prediksi kata berikutnya dan lanjutan kalimat. Pengguna dapat mengetik tanpa mengikuti saran, mengembalikan tulisan asli dan meninjau draf sebelum mengirim.
- Satu chat utama untuk penjelasan AI dengan akses opsional ke alat pencarian video YouTube dan PDF. Pengguna bisa menonton video atau bertanya tentang PDF yang dipilih.
- Utamakan model yang sudah dilatih. Pertimbangkan pengembangan model sendiri dan perangkat kamera tambahan setelah mengetahui penyebab kegagalan.

## Dua perjalanan untuk ditinjau

| Tahap | Menonton | Membaca |
|---|---|---|
| Masuk | Setelah izin kamera, ikuti [penyiapan singkat](INTERACTION.md#penyiapan-singkat) | Gunakan kalibrasi yang sudah divalidasi dalam sesi aktif atau ulang kalibrasi |
| Menyusun | Buka Tools → Video, ketik “fase ” lalu terima saran “bulan” atau lanjut mengetik sendiri | Buka Tools → PDF lalu ketik topik |
| Memeriksa | Tinjau usulan “fase bulan untuk pemula”, pilih asli, revisi atau setujui | Periksa kueri dan sumber pencarian sebelum mengirim |
| Memilih | Lihat judul, kanal dan durasi bila tersedia. Pilih satu hasil | Bandingkan [kartu informasi PDF](INTERACTION.md#kartu-informasi-pdf) melalui judul, sumber dan satu kalimat pembeda tiap hasil. Pilih satu PDF |
| Menggunakan | Putar, jeda, mundur, maju dan kembali ke hasil | Baca, ubah zoom, geser bagian halaman, pindah halaman dan kembali |
| Pulih | Jika embed ditolak, pilih hasil lain tanpa mengetik ulang | Jika PDF rusak atau diblokir, pertahankan hasil dan kueri |

**Assisted Setup untuk MVP.** Pendamping boleh membuka situs, menyiapkan perangkat, mengatur posisi kamera, membantu login dan menangani dialog izin kamera. Login wajib juga untuk uji aplikasi. Setiap awal sesi tampilkan [pengantar dan petunjuk](INTERACTION.md#pengantar-dan-tutorial) sebelum kalibrasi. Utamakan tutorial tanpa sentuhan. Jika belum memungkinkan, sediakan kendali pendamping dengan label “Dengan bantuan pendamping”.

**[Hybrid Settings](INTERACTION.md#hybrid-settings) disepakati.** Pengguna dapat mengubah pengaturan sehari-hari dengan mata. Pendamping dapat membantu pengaturan teknis dan akun bila diperlukan. Persetujuan pengguna tetap diperlukan untuk menyimpan profil kalibrasi.

**Target kemandirian Level 2.** Sejak kalibrasi di dalam aplikasi, targetnya pengguna bisa mengetik, mencari informasi, memilih video atau dokumen, mengendalikan konten dan kembali hanya dengan mata. Bedakan bantuan penyiapan, bantuan tutorial dan intervensi sejak kalibrasi, termasuk login ulang. Jika pendamping perlu memulai atau mengulang kalibrasi, catat langkah itu sebagai dibantu.

**Platform web hybrid disepakati.** Situs ditujukan untuk banyak pengguna dengan satu sesi aktif per pengguna. Kamera, tatapan, gestur dan bantuan mengetik diproses di perangkat. Backend daring menangani permintaan yang disetujui sesuai [batas data](../ARCHITECTURE.md#platform-web-hybrid).

**Kondisi awal.** Aplikasi web berbahasa Indonesia pada laptop dengan webcam RGB menghadap wajah pengguna yang duduk. Wajah masuk bingkai belum menjamin arah mata terbaca. Posisi berbaring dengan perangkat di depan wajah bisa dieksplorasi kemudian. Laptop adalah perangkat utama untuk pengembangan dan pengujian pertama. Akses melalui browser HP merupakan tujuan tambahan. Rancang tata letak responsif sejak awal. Uji kendali mata di HP secara terpisah sebelum menyatakan dukungan. Pencarian PDF web luas tetap tujuan lanjutan. Pengendalian OS, komunikasi medis, pelatihan model besar dan pembelian perangkat belum termasuk.

## B2 · Audit lingkup MVP

**Keputusan prioritas.** Setelah kendali mata dan keyboard, Penjelasan AI menjadi fondasi chat. Pencarian video dan PDF menyusul sebagai alat opsional di chat utama. Lihat [roadmap](../ROADMAP.md).

| Prioritas | Cakupan | Alasan |
|---|---|---|
| Penjelasan AI terlebih dahulu | Setelah penyiapan dan kalibrasi, buka chat utama, tulis dan tinjau pertanyaan, kirim, baca jawaban per bagian lalu pilih Tanya lagi | Alur menyusun, mengirim dan menindaklanjuti pertanyaan dapat dipakai kembali saat alat pencarian ditambahkan. Saran tetap opsional. |
| Sepanjang perjalanan | Batal, koreksi, jeda otomatis, pemulihan sinyal dan kegagalan pemuatan | Tanpa jalur keluar, satu kesalahan dapat memaksa pengguna meminta bantuan. |
| Lengkapi MVP bertahap | Pencarian video, carousel dan kontrol pemutar, PDF + Chat, navigasi dokumen dan pencarian web dengan persetujuan | Tambahkan satu kemampuan per tahap sesuai alat yang dipilih. |
| Usulan ditunda | Pergeseran kontinu, kecepatan pemutaran khusus, pengaturan prediksi lanjutan dan optimasi khusus HP | Belum diperlukan untuk tugas pertama. Pertahankan tata letak responsif. |
| Di luar MVP | Riwayat chat, arsip video dan panel AI di atas halaman PDF | Pertahankan satu tugas aktif tanpa percakapan di dalam pembaca. |

**[Contextual Clarification](INTERACTION.md#contextual-clarification) disepakati.** Gunakan dalam chat biasa, tanya jawab PDF dan pencarian ketika beberapa tafsir yang masuk akal menghasilkan jawaban atau kueri berbeda. Jika konteks sudah jelas, langsung lanjutkan tanpa meminta pengguna mengulang pertanyaan.

**Keputusan terbuka.** Tentukan kapan konteks diganti. Saat membahas Video, tentukan cara pulih jika browser menolak pemutaran dan kontrol media wajib.

## Generative UI dalam tampilan Vision AI

AI menyusun isi sesuai permintaan pengguna. Vision AI menampilkannya melalui komponen yang sudah dirancang dengan kontrol tatapan yang tetap. Penjelasan panjang mengikuti [pola baca per bagian](#membaca-per-bagian). Saat pengguna meminta video, utamakan [kartu hasil dan pemutar](#v3--hasil-video-disepakati). Gunakan penjelasan singkat hanya jika membantu memilih. Pengguna tidak perlu membaca paragraf pengantar, menyalin URL atau membuka situs lain.

## V3 · Hasil video disepakati

Carousel menampilkan satu kartu video utama, dimulai dari rekomendasi pertama. Pengguna dapat menelusuri alternatif satu per satu tanpa memuat pemutar. Saat pengguna memilih kartu, aplikasi langsung meminta pemutaran video tanpa halaman detail atau konfirmasi tambahan. Lihat [kendali kartu](INTERACTION.md#v3--carousel-video).

## V4 · Menonton dengan kontrol sesuai permintaan

Saat menonton, cue tersembunyi. Hold Up lalu kembali netral menampilkan langsung di layar pemutar [kontrol video](INTERACTION.md#v4--kontrol-video) sekaligus menjeda video agar pengguna dapat memilih tindakan tanpa melewatkan isi.

## V6 · Satu sesi aktif

MVP berfokus pada tugas yang sedang berlangsung. Pengguna tetap dapat mengetik permintaan dan menindaklanjuti hasil aktif. Tidak ada linimasa pesan yang bisa digulir dari awal sesi, daftar sesi lama atau arsip video yang dapat dibuka kembali melalui chat. Login tetap wajib.

## Membaca per bagian

Jawaban AI dan PDF memakai [pola baca yang sama](INTERACTION.md#membaca-per-bagian). Pengguna maju atau mundur satu bagian layar tanpa mengatur jarak gulir. Jawaban singkat tetap satu layar. Pada chat, navigasi hanya menjangkau jawaban aktif. PDF mempertahankan format asli dan menyesuaikan lebar halaman dengan area baca.

Dalam PDF + Chat, pembaca dan chat terkait dokumen yang dipilih memakai layar terpisah. Tidak ada panel jawaban di atas bacaan atau tiga aksi AI per bagian. Pengguna tetap bisa membaca tanpa membuka chat.

## B2 · Chat utama dan tools

**Opsi C disepakati.** Setelah kalibrasi, pengguna langsung masuk ke chat utama dan bisa mengetik pertanyaan. Untuk mencari video atau PDF, pengguna dapat membuka Tools dan memilih alat sebelum mengetik topik. Pengguna tetap berada dalam satu sesi. Membuka alat belum menjalankan pencarian. [Mekanisme A](WRITING_ASSIST.md) tetap berlaku.

| Jalur | Masukan “fase bulan” | Batas |
|---|---|---|
| Chat utama | Jawaban AI per bagian | Pengetahuan umum dan pencarian web sesuai kebutuhan topik aktif |
| Tools → PDF | Daftar PDF untuk dipilih | Opsi C untuk sumber jawaban. Satu PDF pilihan, pengetahuan umum dan pencarian web |
| Tools → Video | Carousel hasil video | Pencarian, pemilihan dan pemutaran video |

Pencarian web dapat melengkapi jawaban chat utama dan chat dokumen setelah pengguna menyetujui kueri. Dalam PDF + Chat, bedakan informasi dari dokumen dengan tambahan dari luar. Pencarian PDF di seluruh web tetap di luar cakupan awal katalog.

[Adaptive Reader](INTERACTION.md#adaptive-reader) memberi PDF seluruh area baca. Saat pengguna memilih Tanya tentang PDF ini, tampilkan judul sumber dan sembunyikan PDF sementara. Kembali ke PDF memulihkan halaman, posisi baca dan zoom.

**C · [Adaptive Context](INTERACTION.md#adaptive-context) disepakati.** Gunakan maksud pertanyaan dan posisi baca untuk mengusulkan cakupan sumber dalam PDF terpilih. Pengguna meninjau cakupan sebelum mengirim. Kemampuan memproses dokumen panjang belum diuji.

**Konteks saat membuka alat.** Pertahankan percakapan aktif saat pengguna kembali ke chat. Kolom pencarian baru mulai kosong dan dapat menawarkan satu topik lokal melalui [Mekanisme A](WRITING_ASSIST.md). Tinjau kueri sebelum mencari. Percakapan lengkap, dokumen dan persetujuan sebelumnya tidak ikut dikirim.

**Pencarian atas permintaan.** Selain memilih Tools sendiri, pengguna bisa mengirim “carikan videonya” setelah membahas fase bulan. AI mengusulkan pencarian video “fase bulan” berdasarkan konteks aktif. Pengguna dapat merevisi, membatalkan atau memilih Cari. Jika rujukannya tidak jelas, minta klarifikasi. Tawaran video atau PDF tanpa permintaan pengguna ditunda.


## B2 · Tugas pertama

**Disepakati.** Sejak kalibrasi, pengguna menyelesaikan alur hanya dengan mata, termasuk koreksi dan istirahat bila perlu. Setelah kalibrasi, chat utama terbuka. Ketik “fase bulan”, tinjau dan kirim. Baca jawaban, pilih Tanya lagi lalu kirim “kenapa bentuknya berubah” tanpa mengetik ulang topik. Tugas selesai saat pengguna bisa membaca jawaban lanjutan yang masih membahas Bulan dan kembali ke kolom pertanyaan tanpa bantuan tangan.

Jika jawaban pertama atau lanjutan gagal dimuat, pertahankan pertanyaan dan konteks terakhir. Pengguna dapat mencoba lagi, mengedit atau kembali ke jawaban sebelumnya bila tersedia. Jika belum ada jawaban, kembali ke draf. Jangan kirim ulang otomatis. MVP hanya memakai [jeda otomatis](INTERACTION.md#jeda-otomatis). Jika pelacakan terputus, batalkan gestur yang belum selesai. Saat sinyal valid dan netral stabil, tunggu gestur baru tanpa meminta pengguna memilih Lanjut. Pencarian web, video dan PDF menyusul.
