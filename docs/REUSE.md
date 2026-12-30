# Gunakan yang sudah ada sebelum membuat sendiri

**Aturan Vision AI untuk setiap fitur, aset dan alat pengembangan.** Cari solusi yang memenuhi tujuan pengguna. Jika tersedia dan cocok, gunakan atau integrasikan. Tulis sendiri hanya bagian yang belum terpenuhi. Pilih solusi paling sederhana yang tetap mendukung kendali tatapan.

## Urutan keputusan

1. **Tentukan kebutuhan.** Ambil satu perilaku dan kriteria penerimaan dari spec aktif. Jika kebutuhan belum ada, tunda dependensinya.
2. **Periksa proyek dan platform.** Cari implementasi, komponen, aset berizin, paket terpasang, konfigurasi dan keputusan sebelumnya. Cek juga kemampuan bawaan browser, bahasa dan framework. Gunakan pilihan yang sudah cocok tanpa menambah paket sejenis.
3. **Cari pilihan eksternal bila ada celah.** Periksa dokumentasi resmi, katalog komponen atau aset, SDK, pustaka dan model terlatih. Pastikan sumber asli, versi yang cocok, lisensi, atribusi dan izin distribusi. Jika akses sumber gagal, catat apa yang belum terverifikasi. Jangan menyimpulkan solusi tidak tersedia.
4. **Uji kecocokan.** Periksa akses tanpa mouse, kinerja di perangkat sasaran, dukungan runtime, pemeliharaan, biaya dan data yang keluar. Tolak opsi yang melanggar [batas produk dan data](../ARCHITECTURE.md). Memilih kandidat tidak memberi izin mengunggah data, membeli layanan atau memasang paket di fase perancangan.
5. **Gunakan, adaptasi, atau buat bagian yang kurang.** Pakai antarmuka resmi. Batasi penyesuaian pada modul pemilik. Jika perlu membuat sendiri, sebutkan kandidat yang telah diperiksa dan kekurangan konkretnya. Jangan menambahkan lapisan abstraksi jika integrasi langsung sudah cukup.

## Model dan dataset

1. **Mulai dari kemampuan produk.** Untuk mata, bedakan mendeteksi letak mata, memperkirakan arah pandangan dan mengenali perintah yang disengaja. Pilih keluaran yang dibutuhkan oleh [modul terkait](../ARCHITECTURE.md). Deteksi mata saja belum membuktikan kendali gaze.
2. **Coba model terlatih yang cocok.** Periksa model, bobot dan runtime yang tersedia. Tinjau dokumentasi asli, lisensi tiap artefak, izin distribusi di browser dan kebutuhan perangkat. Untuk webcam, mulai dari [kandidat gaze](../Riset/01-Catatan/Sumber.md). Jika model bekerja tanpa pelatihan tambahan, tidak perlu menyiapkan dataset latih.
3. **Adaptasi sebelum melatih.** Periksa masukan kamera, kalibrasi per sesi, pemetaan arah dan penyaringan gestur. Uji pilihan yang benar, salah aktif saat membaca, kehilangan sinyal dan waktu respons di perangkat sasaran. Jika prediksi arah sudah tepat tetapi satu tatapan memicu dua aksi, periksa logika interaksi lebih dahulu.
4. **Jika perlu pelatihan, periksa dataset yang tersedia.** Cek asal, hak penggunaan, label, kecocokan kamera, bahasa atau populasi sesuai tugas. Bedakan izin data, kode dan bobot. Pisahkan data latihan, kalibrasi dan pengujian. Untuk klaim pengguna baru, pisahkan peserta. Utamakan penyesuaian model terlatih bila memungkinkan.
5. **Buat sendiri hanya bagian yang kurang.** Dataset tambahan dapat diperlukan bila kondisi atau label penting tidak terwakili. Model khusus dapat diperlukan bila kandidat gagal memenuhi batas perangkat, lisensi atau perilaku. Putuskan keduanya secara terpisah. Catat celah, bukti dan syarat keberhasilan di spec aktif. Sebelum mengumpulkan data peserta, ikuti [izin proyek](../AGENTS.md#minta-persetujuan-jika-belum-diberikan) dan ketentuan etik.

Kalibrasi sementara untuk mengoperasikan aplikasi tidak memberi izin menyimpan sampel atau menggunakannya untuk pelatihan.

## Desain UI per layar

Sebelum menggambar layar, tentukan tugas pengguna dan perilaku yang wajib dipertahankan. Periksa komponen proyek dan HTML semantik, lalu cari komponen atau tata letak yang bisa dipakai. Pilih **pakai langsung**, **adaptasi** atau **buat bagian yang kurang**. Catat sumber, lisensi, alasan dan cara memeriksa hasil di spec fitur atau catatan desain yang sudah ada.

| Kebutuhan | Kandidat yang diperiksa | Pertanyaan penentu |
|---|---|---|
| Layar tiga pilihan B3 | Button dan Progress dari [shadcn/ui](https://ui.shadcn.com/docs), ikon Lucide | Bisakah tiga label tetap di tempat saat progres berubah? Indikator siap mengikuti filter gestur. Hanya konfirmasi netral yang menjalankan pilihan. |
| Chat dan sumber | Message dan Sources dari [AI Elements](https://elements.ai-sdk.dev/) | Bisakah pengguna membaca per bagian tanpa gulir otomatis atau pilihan yang berpindah saat jawaban tiba? |
| Panel alat dan hasil video | Dialog, Carousel dan [shadcn Blocks](https://ui.shadcn.com/blocks) | Bisakah pengguna membuka, membatalkan dan kembali ke kartu yang sama tanpa klik, geser atau perpindahan otomatis? |

Gunakan [shadcn Create](https://ui.shadcn.com/create) untuk mengeksplorasi tema bila diperlukan. Figma dapat membantu membandingkan rancangan dari kit yang tersedia. [v0](https://v0.app/docs) menjadi opsi untuk variasi tata letak dengan contoh sintetis. Saat development, pertimbangkan Storybook jika perlu membandingkan banyak kondisi komponen. Alat ini opsional. Ikuti batas fase dan izin data sebelum memakai layanan eksternal.

Jika fokus berpindah saat pengguna membaca, sinyal hilang memicu aksi, atau pengguna perlu tangan untuk keluar, adaptasi perilaku tersebut sebelum menerima komponen. Bedakan tinjauan sketsa, simulasi dan pengamatan kamera.

## Contoh saat mengerjakan fitur

Nama di bawah adalah kandidat untuk diperiksa saat dibutuhkan. Belum ada keputusan pemasangan.

| Kebutuhan | Periksa dahulu | Bagian khusus Vision AI |
|---|---|---|
| UI dan framework | Komponen proyek, elemen HTML, lalu [shadcn/ui](https://ui.shadcn.com/docs) jika cocok dengan stack | Sesuaikan fokus, pilihan tiga arah, indikator waktu dan jalan keluar. Pastikan dialog bisa ditutup dengan tatapan. |
| Ikon | Set ikon proyek atau [Lucide](https://lucide.dev/) | Gunakan ikon resmi yang sesuai dengan label tindakan. Jangan menggambar ulang SVG yang sudah tersedia. |
| Animasi dan transisi | Pola gerak dari komponen yang dipakai, kemampuan bawaan CSS atau browser, lalu pustaka atau aset animasi berizin | Jaga posisi sasaran tatapan saat memilih. Sediakan umpan balik yang tetap jelas ketika gerakan dikurangi. Hindari dependensi baru untuk transisi sederhana. |
| API dan layanan | Endpoint proyek, API platform, SDK resmi atau klien yang dipelihara | Periksa dukungan operasi, autentikasi, kuota, biaya dan data yang dikirim. Tangani validasi, pembatalan dan kegagalan di modul pemilik. Hindari API perantara yang sekadar menduplikasi klien. |
| Foto dan ilustrasi | Aset milik pengguna, katalog berlisensi seperti [Pexels](https://www.pexels.com/license/) atau aset resmi pemilik produk | Cek hak penggunaan per aset, simpan sumber dan kredit yang disyaratkan, tambahkan teks alternatif yang sesuai. Hindari menggambar atau menghasilkan ulang aset yang sudah cocok. |
| Penyimpanan dan basis data | Memori sesi bila cukup. Jika persistensi diperlukan, evaluasi [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) untuk browser atau driver resmi, ORM seperti [Prisma](https://www.prisma.io/docs/orm) dan alat migrasi untuk server | Tentukan skema, akses, retensi dan penghapusan. Jangan membuat driver atau sistem migrasi sendiri. Jangan menyimpan draf atau rekaman hanya karena penyimpanan tersedia. |
| Chat AI dan pemanggilan alat | [AI SDK](https://ai-sdk.dev/docs/introduction) atau SDK resmi provider | Gunakan dukungan streaming dan alat yang cocok. Aplikasi tetap memvalidasi argumen, revisi draf, persetujuan dan pembatalan. |
| AI untuk chat dan penulisan | Model terlatih lokal atau layanan yang diizinkan, kamus dan prediktor yang mendukung bahasa sasaran | Pilih sesuai [strategi penulisan](WRITING_ASSIST.md). Draf yang belum dikirim tetap lokal, kecuali saat pengguna memilih [Rapikan kalimat](../PLAN.md#rapikan-kalimat). Uji kemampuan model dan akses SDK secara terpisah. |
| Infrastruktur dan alat lain | Fasilitas runtime, paket yang sudah dipakai, integrasi resmi untuk autentikasi, penyimpanan, pengujian dan deployment | Tambahkan hanya kemampuan yang dibutuhkan story. Pertahankan batas akses dan pemulihan. |
| Video, PDF dan fitur lain | [YouTube IFrame API](https://developers.google.com/youtube/iframe_api_reference), [PDF.js](https://mozilla.github.io/pdf.js/) atau integrasi resmi yang relevan | Pertahankan pemutar atau perender yang sesuai. Tambahkan kendali gaze dan pemulihan. |

## Bukti secukupnya

Untuk pilihan rutin, lanjutkan tanpa laporan tambahan. Untuk dependensi baru atau solusi khusus yang penting, tulis satu kalimat di spec aktif atau [arsitektur](../ARCHITECTURE.md) tentang pilihan, alasan dan batasnya. Catat atribusi aset di lokasi yang diwajibkan lisensinya. Saat development, [verifikasi](WORKFLOW.md#lima-level-pengujian-development) hasil yang terlihat oleh pengguna.

Contoh keputusan untuk dialog video — komponen dialog sudah tersedia, tetapi pemilihan dengan tatapan belum didukung. Gunakan dialog tersebut, tambahkan kendali tatapan, lalu periksa apakah Batal mengembalikan pengguna ke video yang sama tanpa memulai pemutaran.
