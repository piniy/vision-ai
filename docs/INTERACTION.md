# Tiga pilihan, satu keadaan netral

**Pemetaan tetap untuk MVP.** Kiri, atas dan kanan memilih tiga opsi sesuai posisi label. Tengah berarti netral. Kalibrasi menyesuaikan pembacaan tatapan tanpa mengganti arah atau memindahkan kartu. Sinyal meragukan menjadi “tidak terbaca”. Jumlah kelas model boleh lebih banyak daripada jumlah pilihan.

## Audit kontrol D3

[Peta FigJam](https://www.figma.com/board/XnWAHskU7zo81QpUS9IO89) memuat 50 kondisi inti dan [16 rincian](https://www.figma.com/board/XnWAHskU7zo81QpUS9IO89?node-id=5-1311). Dari 50 kondisi awal, 12 memiliki 38 sel arah yang belum ditetapkan. **Pemetaan tambahan disepakati sebagai acuan D4**, termasuk 38 sel yang kini sudah terisi. Tidak ada hasil uji webcam. Lihat [audit](https://www.figma.com/board/XnWAHskU7zo81QpUS9IO89?node-id=3-1002) dan [contoh jalur](https://www.figma.com/board/XnWAHskU7zo81QpUS9IO89?node-id=6-1581).

### Rancangan layar lengkap

**Usulan 29 Desember 2026.** [Berkas FigCraft](../design/vision-ai.figcraft) memuat sistem desain, 105 layar laptop dan 5 layar HP. Setiap layar ditandai "Di aplikasi" atau "Rancangan". Prototipe memakai tombol panah untuk lirikan singkat dan Shift + panah untuk tahan. Isi layar ada di [screens.mjs](../design/screens.mjs) dan berkas dibuat ulang dengan `node design/build.mjs`.

**Tiga pemetaan disepakati pada 29 Desember 2026.** Belum diterapkan di aplikasi:

- **Opsi tulis** berisi Angka, Kembali dan Menu, karena alur saran kata kini memakai Pilih kata.
- **Menu global** menambah tahan kiri untuk Istirahat, karena Tools mengambil tempatnya di menu baca.
- **Kamera berhenti** meminta bantuan pendamping, karena keadaan itu tidak bisa dipulihkan dengan mata.

**Tiga pintasan tahan disepakati pada 29 Desember 2026.** Belum diterapkan di aplikasi:

- **Tools** menambah tahan kiri untuk Stopkontak dan tahan kanan untuk Cari di web.
- **Tinjau** menambah tahan atas untuk Bacakan. Sejak 31 Desember 2026 tahan atas dipakai Rapikan kalimat, jadi tempat Bacakan perlu ditentukan lagi.
- **Lihat sumber** menambah tahan atas untuk menelusuri semua sumber satu per satu.

**Usulan kendali video.** Tampilan ini mengecilkan pemutar saat dijeda, sehingga pilihan berada di luar bingkai sesuai [aturan YouTube](../PLAN.md#batas-yang-mengubah-rancangan).

### Pemetaan tambahan

Tiga kolom pertama setelah kondisi adalah pilihan singkat. Tanda – berarti tidak ada aksi panjang terpisah. Jika pilihan singkat aktif dan tidak memiliki alternatif panjang, tahan lebih lama tidak mengulangi pilihan. Tanda × berarti tidak aktif. Aksi yang tidak tersedia tetap di posisinya. Konfirmasi sekali setelah netral stabil, lalu tunggu gestur baru. Jika layar, tujuan tindakan atau status respons berubah di tengah gestur, batalkan progres. Jangan mengganti kandidat di tengah gestur. Jika pelacakan terputus, pertahankan draf dan posisi, ikuti [jeda otomatis](#jeda-otomatis).

| Kondisi | Kiri | Atas | Kanan | Tahan kiri | Tahan atas | Tahan kanan | Catatan |
|---|---|---|---|---|---|---|---|
| Pengaturan | Kendali | Kembali | Preferensi | – | – | – | Kendali → Kalibrasi ulang |
| Durasi tatapan | Cepat | Normal | Lambat | – | Batal | – | Coba dulu, jangan langsung simpan |
| Uji preset | Pakai | Batal | Coba lagi | – | – | – | Konfirmasi dengan nilai lama |
| Komposer | Ketik | Sunting | Tinjau | – | Angka | – | Tampilkan petunjuk tahan atas |
| Angka 0–9 | 0–3 | 4–6 | 7–9 | Hapus | Opsi angka | Tinjau | Lihat rincian 07 • draf atau waktu |
| Opsi klarifikasi | Pilihan lain | Kembali | Sunting | – | – | – | Tanpa alternatif, nonaktifkan kiri |
| Menu video | Ubah kueri | Kembali | Ke chat | – | Baca bebas | – | Kembali ke kartu yang sama |
| Kontrol pemutar | Geser waktu | Lanjutkan | Ke hasil | – | Menu global | – | Hanya setelah jeda terkonfirmasi |
| Geser waktu | Mundur 10 dtk | Angka | Maju 10 dtk | – | Ke kontrol | – | Batas durasi nonaktif, tetap dijeda |
| Tinjau waktu | Koreksi | Terapkan | Batal | – | Batal | – | Tanpa lompatan jika batal |
| Kartu PDF | Sebelumnya | Buka | Berikutnya | – | Menu kartu | – | Batas nonaktif seperti kartu video |
| Menu PDF | Tanya PDF | Kembali | Lainnya | – | Menu global | – | Lainnya → Tampilan atau Ke hasil |
| Tampilan PDF | Perkecil | Kembali | Perbesar | – | Ke bacaan | – | Batas zoom nonaktif, jaga posisi |
| Menu jawaban PDF | Ke PDF | Kembali | Tanya lagi | – | Menu global | – | Kembali menutup menu saja |
| PDF gagal | Coba lagi | Ke hasil | Ubah kueri | – | – | – | Jaga kartu dan kueri, tanpa retry otomatis |

### Submenu dan pemulihan

| Kondisi | Kiri | Atas | Kanan | Tahan kiri | Tahan atas | Tahan kanan | Catatan |
|---|---|---|---|---|---|---|---|
| Kendali | Durasi | Kembali | Kalibrasi ulang | – | – | – | Ulangi bila perlu, simpan draf |
| Preferensi | Teks | Kembali | Bunyi | – | – | – | Contoh kategori MVP |
| Ukuran teks | Kecil | Normal | Besar | – | Batal | – | Pratinjau → Uji preset |
| Bunyi | Aktif | Kembali | Mati | – | – | – | Hanya bunyi aplikasi |
| Grup 0–3 | 0 atau 1 | 2 | 3 | – | Ke angka | – | Pilih 0 atau 1 di tingkat berikutnya |
| Grup 0–1 | 0 | Kembali | 1 | – | Ke angka | – | Kembali → grup 0–3 |
| Grup 4–6 | 4 | 5 | 6 | – | Ke angka | – | Pilih digit → akar angka |
| Grup 7–9 | 7 | 8 | 9 | – | Ke angka | – | Pilih digit → akar angka |
| Opsi angka • teks | Hapus | Ke angka | Huruf | – | Komposer | – | Pertahankan angka dalam draf |
| Opsi angka • waktu | Hapus | Ke angka | Batal | – | Ke kontrol | – | Batal → geser, tanpa lompatan |
| Menu kartu PDF | Ubah kueri | Kembali | Ke chat | – | Baca bebas | – | Kembali ke kartu yang sama |
| Baca bebas kartu | × | × | × | – | Ke kartu | – | Tidak memutar atau membuka |
| Lainnya PDF | Tampilan | Kembali | Ke hasil | – | Ke bacaan | – | Kembali → menu PDF |
| Jeda video gagal | Coba jeda | Tutup kontrol | Ke hasil | – | – | – | Ikuti status aktual pemutar |
| Video gagal | Coba lagi | Ke hasil | Ubah kueri | – | – | – | Tanpa video pengganti otomatis |
| Kalibrasi gagal | Ulangi arah | Istirahat | Panduan | – | – | – | Pendamping bila arah belum terbaca |

- **Kendali dan preset.** Kembali naik satu tingkat. Uji pilihan baru pada kartu latihan, lalu gunakan nilai lama untuk konfirmasi. Batal atau hilang sinyal membuang percobaan. Coba lagi mengulang latihan. Pertahankan pemetaan tiga arah jika kalibrasi gagal. Ulangi hanya arah bermasalah lalu validasi ulang. Bila gagal lagi, tawarkan panduan posisi kamera, bantuan atau istirahat. Jangan mengandalkan arah yang gagal untuk meminta bantuan.
- **Angka.** Dari akar alfabet dengan bantuan aktif, tahan atas dua kali melalui Opsi tulis dan pilih Kembali pada Menu global untuk masuk Komposer. Bila bantuan mati, cukup satu tahan atas sebelum Kembali. Di Komposer, tahan atas membuka angka. Kembalikan setiap digit ke akar angka. Tahan kiri menghapus satu digit terakhir jika ada. Tahan kanan meninjau isi sesuai asal, tanpa mengirim, mencari atau melompat. Tampilkan tujuan Chat, Cari, PDF atau Waktu. Kunci tujuan hingga tinjauan selesai. Di akar angka, tahan atas membuka opsi sesuai asal. Ketika mengetik waktu, pisahkan angka dari draf. Jika digit kosong, nonaktifkan Hapus dan Tinjau. Pertahankan draf teks saat berpindah mode.
- **Klarifikasi.** Kembali dari opsi lain memulihkan dua kandidat semula. Pilihan lain hanya menampilkan kandidat berbeda yang didukung konteks. Jika habis, pengguna tetap bisa menyunting pertanyaan awal. Jangan menjalankan pencarian dari pilihan kandidat.
- **Video.** Sebelum jeda dikonfirmasi, jangan izinkan geser atau lompat. Jika jeda gagal, pilih ulang, tutup kontrol atau kembali ke hasil. Saat meninjau waktu, Koreksi kembali ke angka tanpa menghapus digit. Terapkan hanya untuk detik 00–59 dan target dalam durasi. Batal membuang target dan kembali ke kontrol di posisi sebelum input. Setelah Terapkan, kembali ke kontrol dalam keadaan dijeda. Maju dan mundur dibatasi durasi. Rute menu global dari kontrol tidak melanjutkan video.
- **PDF.** Kembali dari menu PDF menutup menu dan memulihkan bacaan. Kembali dari Tampilan menuju Lainnya. Ke bacaan mempertahankan zoom. Pada jawaban PDF, Kembali menutup menu jawaban sedangkan Ke PDF memulihkan halaman dan zoom semula. Jika file gagal, kembali ke kartu yang dipilih. Saat berpindah kartu, nonaktifkan arah di batas daftar.
- **Kueri.** Ubah kueri membuka keyboard dengan kueri asli. Kembali dari menu kartu memulihkan kartu yang sama. Baca bebas menonaktifkan pilihan singkat sampai pengguna menahan atas lagi. Ke chat memulihkan percakapan tanpa mengirim ulang.

### Penelusuran tanpa webcam

| Tugas | Mulai | Langkah | Akhir dan jumlah gestur |
|---|---|---|---|
| Ketik angka 0 | Komposer | Tahan atas, kiri, kiri, kiri | Akar angka • 4 |
| Balik ke huruf | Akar angka | Tahan atas, kanan | Huruf • 2 |
| Batal preset | Durasi | Tahan atas | Kendali • 1 |
| Tutup menu PDF | Menu PDF | Atas singkat | Halaman semula • 1 |
| Zoom satu tingkat | Menu PDF | Kanan, kiri, kanan, tahan atas | PDF diperbesar • 4 |
| Kembali ke kartu | Menu PDF | Kanan, kanan | Hasil PDF • 2 |
| Ulang 10 detik | Video berjalan | Tahan atas, kiri, kiri, tahan atas, atas | Video berjalan • 5 |
| Lompat ke 15:32 | Video berjalan | Buka angka, isi 1532, tinjau, terapkan | Tetap dijeda • 14 |
| Koreksi 15:33 | Akar waktu berisi 1533 | Tahan kiri, kiri, atas, tahan kanan, atas | 15:32 dijeda • 5 |

Untuk 15:32, buka input waktu melalui tahan atas, kiri, atas setelah pemutar mengonfirmasi jeda. Masukkan 1 (kiri, kiri, kanan), 5 (atas, atas), 3 (kiri, kanan), 2 (kiri, atas). Tahan kanan lalu atas singkat untuk menerapkan. Total 3 + 9 + 2 = 14 gestur sebelum Lanjutkan. Koreksi digit terakhir sebelum tinjauan menambah tiga gestur bila awalnya memasukkan 3 alih-alih 2.

## D4 · Wireframe tiga pilihan

**Sketsa awal untuk ditinjau.** Tugas pertama adalah memilih F tanpa menghapus isi draf. Gunakan [inventaris D1](#d1--riset-layar-tiga-pilihan) untuk tombol, progres dan status. Pertahankan kartu di kiri, atas dan kanan. Teks tengah dan petunjuk hanya untuk dibaca. Sediakan dua baris status agar label tidak bergeser ketika pesan berubah.

### Laptop · awal dan konfirmasi

~~~text
  CHAT  /  Huruf                                Pelacakan aktif

                            [ J–R ]

       [ A–I ]              Apa itu │              [ S–␣ ]

                    Lihat ke arah pilihan
~~~

~~~text
  CHAT  /  Huruf                                Pelacakan aktif

                            [ J–R ]

       [ A–I ]              Apa itu │              [ S–␣ ]
                          A–I siap
                     Kembali ke tengah
~~~

Di W06.3, bidang biru muda melengkung dari tepi kiri di belakang kartu A–I. Semakin lama tatapan ditahan, semakin jauh bidang masuk ke layar. Batasi jangkauannya agar draf dan petunjuk tetap terbaca. Bila tahan kiri mencapai ambang panjang, ganti A–I siap dengan Hapus siap. Jangan buka kelompok sekaligus menghapus. Setelah konfirmasi A–I, isi posisi kiri, atas dan kanan dengan ABC, DEF dan GHI. Pilih atas lalu kanan untuk F. Draf menjadi “Apa itu F” dan kartu kembali ke akar.

### Layar sempit · jeda otomatis

~~~text
  CHAT  /  Huruf

             [ J–R ]

           Apa itu │

  [ A–I ]              [ S–␣ ]

             Dijeda
    Lihat ke tengah saat siap
~~~

Pada layar sempit, uji draf di atas garis kartu samping agar label tidak menutupi tulisan. Sisakan lokasi status yang sama ketika aktif dan dijeda. Saat jeda, semua pilihan nonaktif dan progres hilang.

### Jalur koreksi dan pemulihan

| Kondisi | Umpan balik dan tindakan yang diharapkan |
|---|---|
| Arah belum siap | Tampilkan progres pada sisi aktif. Kembali terlalu cepat membatalkan tanpa mengubah draf. |
| Menunggu netral stabil | Tampilkan “Konfirmasi A–I”. Jika sinyal terputus atau arah berubah sebelum konfirmasi, buang progres. |
| Salah masuk S–spasi | Tahan atas untuk Menu global. Kembali di atas mengembalikan akar tanpa mengetik karakter. |
| Batal di tinjauan | Kiri Kirim, atas Revisi, kanan Batal. Batal memulihkan Komposer dan mempertahankan draf. |
| Pulih setelah jeda | Setelah netral stabil, tampilkan “Pelacakan aktif”. Pertahankan kelompok dan draf. Tunggu gestur baru. |

**Review visual D4.** [Papan W05 dan W06 v2](https://www.figma.com/design/mAF0Qg4n8GR8bSNRtOM71A?node-id=2-1151) berisi 12 tampilan laptop 1440 × 900 dan 8 tampilan HP 390 × 844 dalam satu frame. Setelah batas MCP tercapai, layar diimpor melalui editor web sebagai grup teks dan vektor. Delapan komponen Auto Layout di halaman pertama belum terhubung ke grup tersebut.



### Pemeriksaan keyboard E2

Catatan untuk pengembangan, belum diuji.

- **A–I atau Hapus.** Mulai dengan draf yang berakhir dengan spasi. Setelah A–I siap, kembali netral stabil sebelum mencapai ambang tahan panjang harus membuka kelompok tanpa mengubah teks. Jika tahan kiri mencapai ambang panjang, tampilkan Hapus siap. Kembali netral stabil menghapus satu spasi saja tanpa membuka kelompok atau mengulang hapus. Jika batal atau sinyal hilang sebelum konfirmasi, pertahankan draf dan tunggu gestur baru setelah pemulihan.
- **Draf panjang.** Ikuti [Adaptive Focus](WRITING_ASSIST.md#keyboard-floating-dan-saran-hybrid). Coba satu hingga tiga paragraf di laptop, lalu layar sempit. Periksa apakah baris yang disunting dan kursor tetap terlihat saat saran muncul, seluruh teks tetap bisa ditinjau dan posisi kartu tetap. Setelah jeda dan pemulihan, periksa kembali isi serta posisi kursor.

## Pengantar dan tutorial

**Assisted Setup disepakati.** Setiap awal sesi, sebelum kalibrasi, tampilkan pengantar singkat dan petunjuk menggunakan mata. Upayakan agar pengguna dapat mengikuti tutorial tanpa menyentuh perangkat. Jangan mensyaratkan pengenalan arah sebelum kalibrasi.

**Usulan alur awal**

1. Tampilkan tujuan aplikasi dan contoh satu pilihan. Tunjukkan arah kiri, atas dan kanan, lalu contoh menahan satu arah dan kembali ke tengah. Beri label “Contoh”. Jangan jalankan perintah produk.
2. Tampilkan petunjuk posisi dan cara mengikuti titik kalibrasi. Demo dapat berjalan sendiri dan diulang. Berakhirnya demo tidak memulai kamera atau menandakan persetujuan.
3. Bila kontrol tanpa sentuhan belum andal, tampilkan “Dengan bantuan pendamping” pada langkah terkait. Sediakan Ulangi, Istirahat dan Mulai kalibrasi untuk pendamping. Saat pelacakan terputus, jangan anggap langkah berhasil.
4. Setelah [kalibrasi dua tahap](#hybrid-calibration) berhasil, masuk ke chat utama. Catat bantuan per langkah.

## Penyiapan singkat

**Disepakati 29 Desember 2026, menggantikan kalibrasi penuh sebagai awal bawaan.** Pengguna melihat titik di tengah layar sekitar 2 detik, lalu langsung memakai aplikasi. Titik itu menjadi pusat pribadi dan semua zona arah bergeser mengikutinya.

- Wajah yang berpaling atau tatapan yang gelisah tidak diterima sebagai pusat. Titik tetap tampil sampai tatapan stabil.
- Mengubah ukuran jendela tidak mengulang penyiapan.
- Bila tengah tidak terbaca selama 8 detik dengan mata terbuka, titik muncul lagi sendiri. Mata tertutup untuk beristirahat tidak dihitung.
- **Pusatkan ulang** ada di panel kontrol (tahan kanan) dan di Setting → Kalibrasi. **Kalibrasi lengkap**, cadangan bila arah sulit terbaca, ada di Setting → Kalibrasi.

Semua angka adalah titik awal dan belum diukur dengan webcam fisik.

## Hybrid Calibration

Berlaku untuk **Kalibrasi lengkap**. Awal bawaan memakai [penyiapan singkat](#penyiapan-singkat).


**Opsi C disepakati.** Untuk kalibrasi penuh, lakukan dua tahap sebelum membuka chat.

1. **Ikuti titik.** Tampilkan satu titik bergantian di tengah, kiri, kanan dan atas untuk mengenali posisi netral serta arah tatapan pengguna. Tatapan pada tahap ini tidak menjalankan perintah.
2. **Coba gestur.** Gunakan percobaan baru dengan kartu latihan. Minta pengguna menahan arah hingga indikator siap lalu kembali ke tengah. Periksa apakah tepat satu pilihan yang diminta muncul. Pisahkan percobaan validasi dari sampel kalibrasi. Jangan jalankan tindakan aplikasi.

Jika sinyal terputus, batalkan progres percobaan dan pertahankan tahap aktif. Beri kesempatan beristirahat. Jika satu arah belum terbaca, ulangi arah itu saja. Jika kalibrasi disesuaikan, validasi lagi dengan percobaan baru. Tandai bantuan pendamping saat memulai atau mengulang. Jumlah percobaan, ambang kelulusan dan cara mengulang masih perlu diuji.

## Adaptive Recalibration

**Opsi C disepakati untuk sesi berikutnya.** Setelah pengantar dan penyiapan kamera, periksa apakah ada profil lokal yang sesuai dengan akun dan perangkat aktif.

- Tanpa profil yang sesuai, jalankan [kalibrasi penuh](#hybrid-calibration). Pengguna tetap bisa memakai aplikasi tanpa menyimpan profil lintas sesi.
- Jika ada profil, gunakan kartu latihan untuk validasi singkat dengan gestur baru. Masuk ke chat hanya setelah validasi berhasil. Jika gagal, lakukan kalibrasi ulang dan validasi lagi.
- Jika sinyal terputus, jeda dan ulangi percobaan yang terputus setelah pulih. Jangan menganggapnya sebagai kegagalan profil atau menimpa profil lama. Sediakan bantuan pendamping bila perlu.
- Penyimpanan lokal bersifat opsional. Sediakan cara menghapus profil atau memilih kalibrasi penuh. Durasi dan kriteria validasi singkat belum ditetapkan.

## Menu global

**Sejak 31 Desember 2026** aplikasi memakai [peta navigasi](superpowers/specs/2026-12-31-navigasi-design.md): tahan atas membuka menu layar atau panel kontrol. Pemetaan di bawah adalah rancangan lama.

**Pemetaan MVP disepakati.** Dari chat utama, pilih Menu. Setelah menu terbuka, tunggu gestur baru.

| Kiri | Atas | Kanan |
|---|---|---|
| Beranda | Kembali | Pengaturan |

Tahan kiri memilih Istirahat. Lirikan singkat ke kiri tetap Beranda.

- Beranda membuka chat utama dalam sesi yang sama. Pertahankan percakapan, draf dan posisi konten sebelumnya.
- Kembali mengikuti konteks asal. Di keyboard, naik satu tingkat atau kembali ke komposer dari akar. Saat membaca, pulihkan posisi dan zoom. Di beranda, tutup menu.
- [Pengaturan](#hybrid-settings) mencakup Kalibrasi ulang. Pengguna tidak perlu melewati submenu Lainnya.

Pertahankan pintasan khusus keyboard, pembaca dan pemutar. Jika pelacakan terputus, batalkan progres tanpa memilih atau berpindah layar.

## Hybrid Settings

**Opsi C disepakati.** Pengaturan harian dapat dioperasikan dengan mata. Untuk urusan teknis dan akun, sediakan juga akses pendamping melalui mouse atau keyboard. Pertahankan arah kiri, atas dan kanan. Kembali memulihkan tampilan asal, draf dan posisi baca.

**Usulan untuk ditinjau.** Prioritaskan ukuran teks, kontras, minim gerak, bunyi konfirmasi dan durasi tahan untuk akses mandiri. Pendamping dapat membantu izin kamera, kalibrasi lanjutan dan login.

**Opsi B · Preset untuk MVP.** Gunakan tiga pilihan tetap untuk pengaturan bertingkat. Untuk durasi tatapan, kiri Cepat, atas Normal dan kanan Lambat. Tandai preset aktif. Pengguna dan pendamping memakai pilihan yang sama tanpa pengaturan angka manual. Nilai tiap preset menunggu uji webcam.

**Uji preset.** Untuk perubahan durasi atau sensitivitas, coba preset pada kartu latihan sebelum memilih Pakai, Batal atau Coba lagi. Gunakan pengaturan lama untuk konfirmasi. Jika sinyal hilang sebelum konfirmasi, batalkan percobaan dan pertahankan pengaturan lama. Pengguna dapat beristirahat tanpa menyimpan perubahan.

## Aturan gestur

1. Setelah kalibrasi, tunggu posisi netral yang stabil. Tampilkan pilihan dengan label tetap, fokus kontras, indikator progres dan ruang di antara sasaran. Jangan hanya menggunakan warna.
2. **Opsi B disepakati.** Dari netral, tahan arah melewati tepi layar hingga ambang tercapai. Selama arah ditahan, indikator hanya menunjukkan perintah yang siap. Jika tersedia gestur panjang dan ambangnya tercapai, perintah panjang menggantikan yang singkat. Jalankan satu perintah saat tatapan kembali netral dengan sinyal valid. Kembali terlalu cepat atau berganti arah langsung membatalkan gestur. Netral tanpa gestur yang valid tidak menjalankan apa pun.
3. Saat **atas lebih lama** membuka [menu global](#menu-global), indikator berubah dari pilihan biasa ke menu sebelum konfirmasi netral. Hanya satu dari keduanya boleh terjadi.
4. Kedipan, wajah hilang atau data basi membuang progres. Ikuti [jeda otomatis](#jeda-otomatis) sampai sinyal valid dan netral stabil. Jangan berpindah halaman sendiri.
5. Saat membaca atau menonton, matikan pilihan biasa. Atas panjang membuka kontrol tanpa memilih tombol. Khusus saat menonton, membuka kontrol juga menjeda video. Jika kamera dimatikan sepenuhnya, jelaskan bahwa diperlukan input lain untuk memulainya kembali.

Durasi, zona netral dan arah menu harus dapat disesuaikan. Uji risiko tertukarnya atas singkat dan panjang. Jika pengguna sulit menahan arah, bandingkan pemindaian opsi bergiliran dengan satu gestur pilih serta opsi kembali pada setiap siklus. Jangan mengandalkan kedipan sengaja.

### Respons gestur

Penggagas merasakan respons Look to Speak hampir instan. Durasi aktual pada perangkat tersebut belum diukur. Untuk Vision AI, tampilkan progres sejak arah valid terdeteksi. Bedakan waktu sampai umpan balik pertama, bunyi siap dan eksekusi setelah netral.

**Konfigurasi awal prototipe disepakati.** Hitung dari awal arah valid yang stabil. Gestur singkat siap pada 150 ms. Jika arah tersebut mendukung gestur panjang, pada 600 ms sejak awal gestur pilihan panjang menggantikan pilihan singkat. Saat kembali ke zona netral, hentikan hitungan arah dan mulai [konfirmasi netral](#konfirmasi-netral). Waktu netral tidak menambah durasi arah. Periksa salah aktif saat membaca dan gestur panjang yang keliru terbaca singkat. Angka ini belum diuji.

**Perubahan 29 Desember 2026 untuk webcam terkalibrasi.** Prototipe memakai 200 ms untuk gestur singkat, minimal tiga sampel arah, dan 800 ms untuk gestur panjang. Jarak yang lebih lebar mengurangi gestur singkat yang terbaca panjang karena mata terlambat kembali. Kedipan sampai 250 ms tidak membatalkan dan tidak menambah hitungan. Simulasi S01 tetap memakai 150 dan 600 ms. Bandingkan dengan nilai lama di webcam, karena penggagas sebelumnya merasakan respons lambat.

### Konfirmasi netral

Rentang awal untuk diuji adalah **100–150 ms**. Pilih satu ambang N per kondisi. Setelah gestur siap, hitung sejak sampel netral valid pertama. Jalankan perintah sekali ketika tatapan tetap netral selama minimal N. Jika arah berubah atau sinyal hilang sebelum N, batalkan kandidat dan tunggu netral stabil sebelum gestur baru. Durasi menahan arah untuk gestur singkat dan panjang diatur terpisah.

Untuk 30 gestur manual pada “fase bulan”, akumulasi ambang netral adalah 3 detik pada 100 ms dan 4,5 detik pada 150 ms. Ini hitungan teoretis. Bandingkan waktu tugas, salah aktif saat melintasi tengah dan keberhasilan pembatalan sebelum menentukan nilai bawaan.

### Umpan balik Full

Gunakan Full sebagai rancangan awal. Tampilkan progres dan nama perintah yang siap. Saat audio aktif, bunyikan satu nada pendek saat gestur singkat siap dan nada berbeda saat gestur panjang siap. Setiap nada berbunyi paling banyak sekali per gestur dan hanya untuk tindakan yang tersedia. Saat menonton, misalnya, tahan atas hanya menghasilkan nada panjang karena gestur singkat dinonaktifkan.

Contoh di layar utama keyboard dengan draf berisi teks. Saat melihat keluar ke kanan, nada pertama menandai S–spasi. Jika pengguna terus menahan, nada kedua menandai Tinjau. Kembali netral setelah nada kedua hanya membuka konfirmasi. Jika pelacakan terputus sebelum netral, batalkan pilihan meskipun nada sudah terdengar. Periksa apakah kedua nada mudah dibedakan dan nyaman saat mengetik berulang. Jenis bunyi dan durasi belum ditetapkan.

## B3 · Membedakan tatapan dan perintah

**Acuan pilihan penggagas.** Ikuti prinsip [Google Look to Speak](../Riset/01-Catatan/Sumber.md#apa-yang-dapat-diambil-dari-look-to-speak). Label di layar menunjukkan arah. Membaca label atau ujung baris selama apa pun tidak boleh memulai perintah.

**Usulan adaptasi laptop.** Saat kalibrasi, bedakan tatapan di tepi layar dari gerakan nyaman melewati tepi kiri, kanan dan atas. Atur jarak dan durasi per arah. Mulai menghitung durasi hanya setelah arah melewati batas yang dikalibrasi dengan sinyal valid. Sediakan bunyi opsional karena indikator layar mungkin tidak terlihat. Jika arah sulit dibedakan atau melelahkan, tawarkan panel atau pemindaian dengan arah yang dapat digunakan. Jangan meminta pengguna memaksakan jangkauan mata.

**Usulan di atas kertas untuk [tugas chat pertama](PRODUCT.md#b2--tugas-pertama).** Sketsa layar utama keyboard sebelum mengetik huruf F.

~~~text
                   ↑ J–R

    ← A–I      Draf kosong      S–spasi →

             Status · Siap
~~~

- Mulai di tengah. Kiri menyorot A–I dan mengisi indikator. Kembali ke tengah setelah ambang memilih kelompok sekali. Lanjutkan dengan atas untuk D–F lalu kanan untuk F, selalu kembali ke tengah. Setiap layar baru menunggu gestur baru.
- Jika salah melirik kanan, kembali sebelum ambang untuk membatalkan. Jika S–spasi sudah terbuka, tahan atas untuk menu global lalu pilih Kembali. Draf tetap utuh.
- Jika pelacakan terputus sebelum kembali ke tengah, hapus progres. Setelah netral stabil, tunggu gestur baru tanpa meminta konfirmasi. Pulih saja tidak memilih huruf.
- Setelah Kirim, baca sampai kata terakhir di kanan, berhenti di sana lalu kembali ke awal baris. Harapannya tidak ada progres atau perpindahan. Untuk maju, tahan pandangan melewati tepi kanan lalu kembali netral. Harapannya maju satu bagian. Jika sinyal hilang, pertahankan posisi dan batalkan progres. Pertahankan akses ke Tanya lagi. Bandingkan dengan cue navigasi lewat tahan atas jika navigasi langsung sering terpicu saat membaca.

### D1 · Riset layar tiga pilihan

**Tugas acuan.** Saat mengetik “fase bulan”, pengguna perlu membaca ketiga kelompok, memilih A–I dan mengetahui kapan harus kembali ke tengah. Saat membaca jawaban, menelusuri ujung baris tidak boleh memindahkan bagian. Tinjauan ini memakai dokumentasi produk dan sketsa B3. Belum ada pengamatan pengguna.

| Acuan | Cara memilih dan melihat progres | Implikasi untuk B3 |
|---|---|---|
| [Look to Speak, hlm. 2–5](https://storage.googleapis.com/experiments-uploads/LTS_GUIDE.pdf#page=3) | Pengguna melihat melewati tepi perangkat. Jarak dan durasi dapat diatur per arah. Bunyi opsional membantu saat pandangan keluar layar. | Pertahankan label sebagai petunjuk arah. Jangan bergantung pada indikator visual saja. Kecocokan ambang ponsel untuk laptop belum diketahui. |
| [Windows Eye Control](https://support.microsoft.com/en-gb/accessibility/windows/eye-control/eye-control-basics-in-windows) | Menatap tombol pada panel hingga waktu tunggu terpenuhi mengaktifkan tombol. Kursor tatapan opsional menunjukkan lokasi. Panel dapat dijeda saat menonton. | Bedakan lokasi tatapan dari progres perintah. Hindari aktivasi karena lama membaca label. Pertahankan aturan jeda otomatis MVP. |
| [Apple Dwell di Mac](https://support.apple.com/en-gb/guide/mac-help/mchl437b47b0/27/mac/27) | Hitung mundur muncul di penunjuk saat berada di tombol. Indikator bisa disembunyikan. | Tampilkan progres di posisi pilihan yang tetap. Saat penuh, jelaskan langkah konfirmasi yang masih diperlukan. |

**Usulan teks untuk diuji.** Ganti “Siap” yang ambigu pada sketsa dengan “Pelacakan aktif” saat pengguna bebas membaca. Setelah arah kiri melewati batas kalibrasi, tampilkan progres di bawah A–I. Pada ambang pilih, tampilkan “A–I siap · Kembali ke tengah”. Saat netral mulai terdeteksi, tampilkan “Konfirmasi A–I”. Kelompok baru muncul hanya setelah netral stabil. Jika sinyal hilang, kosongkan progres dan tampilkan “Dijeda · Lihat ke tengah saat siap”. Pertahankan ruang status agar perubahan teks tidak menggeser pilihan. Saat membaca jawaban, tampilkan posisi bagian dan petunjuk membuka kontrol sesuai [mode baca](#membaca-per-bagian).

#### Pola lintas layar

**Usulan D3 dari [pembanding interaksi mata](../Riset/01-Catatan/Sumber.md#interaksi-di-tepi-layar).** Gunakan urutan yang sama untuk tindakan mata di seluruh platform. Arah menunjukkan lokasi pilihan, isian menunjukkan progres, label menyatakan tindakan yang siap dan netral stabil mengonfirmasi sekali. Tampilkan hasil di tempat tindakan terjadi. Pertahankan arti arah selama satu gestur, termasuk saat jawaban AI atau saran baru tiba. Sistem hanya menawarkan tindakan yang tersedia di konteks aktif.

| Konteks | Kapan dan di mana cue muncul | Hasil dan jalan kembali |
|---|---|---|
| Kalibrasi dan latihan | Tunjukkan contoh arah sebelum meminta gerakan. Bedakan contoh dari input aktif. | Tawarkan ulang atau istirahat tanpa menjalankan perintah produk. |
| Draf, keyboard dan Tools | Pilihan yang perlu dipelajari terlihat sejak awal. Pakai progres pada label atau ikon yang ada. | Perbarui kelompok di tempat. Kembali memulihkan kelompok sebelumnya dan menjaga draf. |
| Saran dan tinjauan kirim | Bedakan pratinjau pasif dari pilihan aktif. Pertahankan [mekanisme A](WRITING_ASSIST.md). | Membuka tinjauan tidak menerima saran atau mengirim pesan. Batal menjaga draf. |
| Jawaban dan PDF | Gunakan perbandingan di bawah. Jaga teks, zoom dan lokasi baca. | Satu gestur memindahkan satu bagian. Kembali dari menu memulihkan bacaan. |
| Hasil video | Kaitkan cue ke [kartu aktif](#v3--carousel-video). Pertahankan nomor urut dan judul. | Menelusuri hasil tidak memutar video. Kembali dari pemutar memulihkan kartu. |
| Pemutar | Selama pemutaran hanya tahan atas yang tersedia. Tampilkan pilihan pemutar setelah konfirmasi sesuai [V4](#v4--kontrol-video). | Tunjukkan status aktual pemutar. Jangan melanjutkan otomatis saat pelacakan pulih. |
| Hilang sinyal atau gagal memuat | Hapus progres. Bedakan status pelacakan dari kegagalan konten. | Pulih dari sinyal hilang melalui netral stabil. Ulangi permintaan gagal hanya atas pilihan pengguna. |

**Uji pembaca.** Gunakan [B · Dynamic](#cue-dinamis) sebagai rancangan utama. Sebagai pembanding, tampilkan petunjuk saat pertama masuk lalu hanya sisi aktif saat gestur. Pakai teks dan ambang yang sama. Minta pengguna menemukan Menu, membaca ujung baris, membatalkan sebelum ambang, maju satu bagian lalu kembali. Catat salah aktif, waktu menemukan tindakan, kehilangan posisi baca dan rasa lelah. Jika tiga cue mengganggu tetapi satu cue menyulitkan penemuan, coba petunjuk diam setelah pembatalan. Uji ini masih rencana. Simulasi arah tidak dapat menilai kenyamanan atau keterbacaan.

#### Inventaris untuk B3

Repositori masih berisi Markdown. Ikuti [stack MVP](../ARCHITECTURE.md#stack-mvp) dan [aturan pemilihan komponen](REUSE.md#desain-ui-per-layar). Belum ada paket yang dipasang.

| Kebutuhan | Kandidat dan rekomendasi | Pemeriksaan saat prototipe tersedia |
|---|---|---|
| Tiga pilihan | Pakai tombol HTML dan CSS Grid. Adaptasi gaya [Button](https://ui.shadcn.com/docs/components/radix/button) jika memakai shadcn/ui. | Tab mengikuti urutan kiri, atas, kanan. Fokus keyboard terlihat dan tidak berpindah saat mata membaca. |
| Indikator | Bandingkan elemen progress bawaan dengan [Progress](https://ui.shadcn.com/docs/components/radix/progress). Utamakan bawaan bila cukup. Hubungkan nilai ke filter gestur karena indikator sendiri tidak mengetahui status konfirmasi. | Progres berhenti saat batal. Tanpa warna, animasi atau suara, teks tetap membedakan siap, konfirmasi dan jeda. |
| Arah | Pakai label teks dengan panah. Bila perlu ikon, gunakan ArrowLeft, ArrowUp dan ArrowRight dari [Lucide](https://lucide.dev/license) dengan pemberitahuan lisensi yang berlaku. | Panah tidak menggantikan nama kelompok atau dibaca dua kali oleh pembaca layar. |
| Template | Lewati [dashboard-01](https://ui.shadcn.com/blocks). Navigasi samping dan tabel tidak membantu tugas memilih tiga kelompok. Pertahankan susunan B3. | Uji draf panjang dan pembesaran teks. Label tidak menutupi draf atau bergeser ketika progres muncul. |
| Kit desain | [Obra shadcn/ui Community Edition](https://ui.shadcn.com/docs/figma) sebagai referensi status komponen untuk D2. | Periksa lisensi berkas sebelum menyalin. [Lisensi MIT kode shadcn/ui](https://raw.githubusercontent.com/shadcn-ui/ui/main/LICENSE.md) mensyaratkan pemberitahuan hak cipta dan izin untuk salinan kode terkait. Izin kit komunitas perlu diperiksa terpisah. |

**Risiko prioritas tinggi untuk uji berikutnya.** Baca label dan ujung baris lebih lama dari ambang menu. Harus ada nol progres dan nol aksi. Lalu putuskan sinyal setelah A–I siap dan pulihkan di kiri. Draf dan layar harus tetap sama sampai netral stabil dan gestur baru selesai. Jika salah membuka S–spasi, gunakan jalur Kembali pada sketsa B3. Periksa bahwa pengguna bisa berhenti dan pulih tanpa tangan. Ulangi dengan webcam untuk memeriksa pengaruh perubahan posisi kepala dan kelelahan. [Simulasi E1/F01/S01](../specs/interaction/F01-selection/S01-single-selection.md) hanya mencakup logika setelah arah tersedia.

### D2 · Papan arah visual

**Arahan penggagas · Konten mendapat ruang utama.** Referensi Nintendo berlaku untuk ikon besar yang mudah dikenali, jarak antarpilihan dan fokus yang jelas. Vision AI mempertahankan tampilan web sendiri. Hindari susunan seperti remote dengan tombol arah besar yang terus mengelilingi konten. Tiga arah menentukan cara mengakses tindakan. Tata letak mengikuti tugas pengguna.

- **Mengetik dan memilih alat.** Tampilkan ikon besar dengan label singkat saat dibutuhkan. Pertahankan draf sebagai pusat perhatian. Tandai pilihan dengan garis luar dan teks tanpa memperbesar elemen atau menggeser pilihan lain.
- **Membaca jawaban atau PDF.** Pertahankan lebar teks dan posisi bagian. Sisakan petunjuk ringkas untuk membuka kontrol. Saat cue menghilang, pengguna kembali ke bagian yang sama tanpa kehilangan baris yang dibaca.
- **Menonton.** Ikuti [V4](#v4--kontrol-video). Video mengisi ruang utama selama pemutaran. Kontrol besar hanya muncul saat dipanggil dan tidak menutupi video.

#### Cue dinamis

**Gelombang tatapan · dibuat 29 Desember 2026.** Pengembangan dari W05 dan W06. [Konsep FigCraft](../design/gelombang-tatapan.figcraft) memuat 12 keadaan. Baris pertama adalah prototipe: tahan panah kiri lalu lepas. Aplikasi memakai [rumus bentuk yang sama](../apps/web/src/session/wave.ts).

| Keadaan | Gelombang | Kartu |
|---|---|---|
| Arah terbaca | Tumpul, pucat, tumbuh mengikuti lama tatapan | Bingkai gelap |
| Pilihan singkat siap | Meruncing dan pekat, ujungnya melewati kartu | Terisi gelap |
| Terus ditahan | Ujung maju pelan | Tetap |
| Pilihan tahan siap | Jangkauan penuh | Nama tindakan berganti di tempat |
| Diterima atau batal | Surut ke tepi selama 260 ms | Memantul sekali hanya bila diterima |

Tumpul berarti teruskan, runcing berarti kembali ke tengah. Saat gerak dikurangi, bentuknya diam dan kartu tidak memantul. Bagian di bawah adalah usulan awal yang memakai riak setengah lingkaran. Kenyamanan dan keterlihatan dengan webcam belum diuji.

**Keputusan desain.** Tampilkan kontrol sebagai petunjuk visual (cue) langsung pada layar aktivitas, tanpa panel kontrol terpisah. Ikon dan label muncul sesuai tindakan yang tersedia. Jaga posisi konten, hindari menutup teks atau subtitel dan jangan mengubah fokus hanya karena pengguna membaca.

**B · Dynamic disepakati untuk interaksi.** Pada pembaca, cue tersembunyi saat istirahat. Saat gestur dimulai, tampilkan semua petunjuk arah bersama. Hanya arah aktif menghasilkan *splash*. Pilihan ini terpisah dari alternatif tema visual.

**Splash · respons awal.** Begitu filter mengenali awal gestur yang tersedia, satu riak setengah lingkaran mengembang dari tepi yang dilirik ke dalam layar, seperti riak saat batu jatuh ke air. Dari kiri riak melebar ke kanan, dari kanan ke kiri dan dari atas ke bawah. Lengkung luar memudar perlahan. Hindari kilatan warna, perubahan terang seluruh layar dan riak berulang selama arah ditahan. Riak berarti “arah terbaca”. Isian yang tertinggal menunjukkan progres tahan. Aksi tetap menunggu konfirmasi netral. Jika batal atau sinyal putus, hentikan riak dan kosongkan progres tanpa aksi.

**Usulan gerak untuk D4 berdasarkan lima sketsa penggagas.** Mulai riak di titik tengah sisi aktif agar posisinya konsisten. Batasi jangkauan pada ruang bebas di tepi konten. Saat gerak dikurangi, ganti riak dengan busur diam dan label arah aktif. Tepi tempat cue muncul menunjukkan arah. Kedalaman isian menunjukkan progres. Gerak mengikuti fase gestur yang diterima filter. Selesainya animasi tidak menjalankan perintah.

| Sketsa | Respons yang diusulkan |
|---|---|
| 1 · Mulai melirik | Setelah tatapan valid melewati batas kalibrasi, busur biru muda muncul dari tepi atas. Nama tindakan tetap di tempat. Membaca label di dalam layar tidak memicu busur. |
| 2 · Menahan | Lapisan kedua mengisi busur dari tepi mengikuti durasi tahan. Bila tersedia aksi singkat dan panjang, bedakan “J–R siap” dan “Tahan untuk menu”. Saat ambang panjang tercapai, ganti dengan “Menu siap · Lihat ke tengah”. Hanya tindakan terakhir yang siap dapat dikonfirmasi. |
| 3 · Mengetik | Tiga kelompok huruf besar mengelilingi draf yang tetap terang dan diam. Redupkan pinggir latar sekali saat masuk. Saat memilih huruf berulang, gunakan [respons kartu](#respons-kartu-saat-dipilih) di tempat. Keyboard tetap langsung tersedia setelah kalibrasi. |
| 4 · Membaca | Teks tetap di posisi semula tanpa gerakan di pinggir ketika mata menyusuri baris. |
| 5 · Melihat pilihan | Saat gestur baca dimulai, munculkan ketiga penanda membulat bersamaan, sebagian masuk dari tepi kiri, atas dan kanan. Beri label Sebelumnya, Menu dan Berikutnya. Tandai arah yang tidak tersedia. Hanya sisi aktif yang terisi. |

**Melihat pilihan tanpa menjalankan aksi.** Dalam mode baca, kembali ke tengah sebelum ambang panjang membatalkan progres. Usulan untuk diuji adalah membiarkan label diam sampai gestur baru agar pengguna sempat membacanya. Pergantian arah langsung tetap membatalkan kandidat. Setelah netral stabil, mulai gestur baru untuk memilih. Bila ambang tercapai, konfirmasi netral menjalankan satu aksi lalu penanda surut. Pertahankan opsi menu yang sudah dibuka sampai pengguna memilih atau kembali.

**Gerak dan pemulihan.** Hentikan isian segera saat sinyal hilang. Pertahankan draf atau posisi baca. Tunggu netral stabil dan gestur baru. Gunakan transisi CSS sederhana tanpa pantulan. Saat gerak dikurangi, tampilkan label dan status statis tanpa pergeseran. Pada layar sempit, gunakan ruang kosong di luar teks untuk petunjuk ringkas. Uji apakah label dapat dibaca setelah mata kembali ke tengah dan apakah cue mengganggu pembacaan. Ukuran riak, warna dan durasi transisi masih terbuka.

**Pemeriksaan D4.** Bandingkan jawaban yang sama saat membaca, saat kontrol dibuka dan setelah ditutup. Periksa apakah pengguna bisa menemukan Kembali, membaca hingga ujung baris tanpa memicu aksi dan melanjutkan dari posisi semula. Nilai juga ruang yang tersisa untuk isi saat teks diperbesar.

**Situasi pembanding.** Pengguna akan mengetik F. Draf masih kosong dan A–I sudah mencapai ambang. Ketiga alternatif memakai posisi B3 dan status “A–I siap · Kembali ke tengah”. Garis penuh menandai siap. Pilihan baru terjadi setelah netral stabil. Sketsa teks hanya menunjukkan perbedaan bentuk dan penekanan.

| Unsur | A · Kertas | B · Malam | C · Studio |
|---|---|---|---|
| Identitas | Ruang menulis dengan garis bawah hijau | Panel kendali gelap dengan bingkai terang | Bidang putih dengan penanda biru tegas |
| Latar / teks / aksen | #FAF8F1 / #202C29 / #08644F | #101923 / #F3F7FC / #72E5DA | #FFFFFF / #17213B / #2448C8 |
| Tipografi laptop | Georgia untuk isi draf, Segoe UI untuk kontrol | Segoe UI semibold untuk label, regular untuk isi | Arial tebal untuk label, regular untuk isi |
| Penekanan | Draf dominan, label di ruang terbuka | Label dalam bidang gelap, bingkai ganda saat siap | Tiga tombol persegi, isian biru dan teks putih saat siap |
| Risiko yang perlu diperiksa | Garis saja bisa terlewat saat mata kembali | Bingkai terang bisa bersaing dengan teks | Perubahan warna bidang besar bisa menarik mata dari draf |

~~~text
 A · Kertas                B · Malam                 C · Studio

          ↑ J–R                  ┌ ↑ J–R ┐                  [ ↑ J–R ]
                                 └───────┘
 ← A–I   Draf   S–spasi →   ╔═══════╗                  [← A–I] Draf [S–spasi →]
 ━━━━━   kosong             ║ ← A–I ║ Draf  S–spasi →   ▀▀▀▀▀▀ kosong
                            ╚═══════╝ kosong

 A–I siap                 A–I siap                  A–I siap
 Kembali ke tengah        Kembali ke tengah         Kembali ke tengah
~~~

**Referensi untuk membandingkan.** Untuk A, gunakan [skala Radix](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale) untuk membedakan peran latar, garis dan teks. Untuk B, lihat [tema gelap Carbon](https://carbondesignsystem.com/elements/color/overview/) dan perbedaan terang antarlapisan. Untuk C, bandingkan varian outline dan solid pada [Button](https://ui.shadcn.com/docs/components/radix/button). Palet dan kombinasi huruf di atas merupakan usulan lokal. Gunakan font sistem dengan cadangan serif atau sans-serif. Tidak ada aset yang disalin.

**Rekomendasi awal untuk D3 dan D4.** A masih kandidat untuk layar pengetikan karena ruang tengah bisa dipertahankan saat tugas berubah dari mengetik ke membaca jawaban. Gunakan label 28 px, draf 32 px dan status 20 px sebagai titik awal laptop. Pertahankan ukuran label saat progres bertambah. Cadangkan dua baris status agar petunjuk tetap terlihat tanpa memindahkan sasaran. Di D4 v2, garis luar menandai fokus keyboard dan bidang biru muda dari tepi aktif menandai progres tatapan. Saat jeda, hilangkan bidang dan pertahankan draf.

**Cara meninjau ulang.** Bila status siap sulit dikenali setelah kembali dari tepi, bandingkan bingkai B dan isian C pada tugas yang sama. Periksa keterbacaan I dan J, label S–spasi, pembesaran teks, kontras setiap status, posisi saat jeda dan risiko salah pilih saat membaca. Catat kebutuhan istirahat serta kesulitan menemukan Kembali. Pilihan akhir dan ukuran HP masih terbuka. Belum ada render atau pengamatan pengguna.

### Jeda otomatis

**Keputusan MVP.** Gunakan Automatic Pause saja. Pengguna dapat meninggalkan perangkat tanpa membuka menu. Saat pelacakan tidak valid, hentikan penerimaan perintah dan buang progres gestur. Pertahankan draf, konteks dan posisi selama sesi aktif. Saat sinyal kembali valid dan netral stabil, aktifkan penerimaan gestur baru tanpa panel Lanjut. Kedipan yang memutus sinyal membatalkan gestur tanpa mengganti layar.

**Contoh di atas kertas.** Saat mengetik “fase bul”, pengguna menahan kanan sampai Tinjau siap lalu pelacakan terputus. Kembali sambil melihat kanan dan kemudian netral tidak membuka Tinjau. Draf tetap “fase bul”. Jika pengguna melihat ke samping saat mata masih terlacak, sistem bisa membacanya sebagai perintah. Uji risiko ini terpisah dari kehilangan sinyal.

### Respons kartu saat dipilih

**Arahan penggagas.** Tombol atau kartu yang menerima pilihan memberi respons visual sebelum memperlihatkan hasil. Gunakan pola yang sama pada kontrol lain sesuai hasil tindakannya. Splash menandai arah terbaca. Respons kartu menandai pilihan yang sudah dikonfirmasi.

**Pilihan awal keyboard · Soft Press + Crossfade.** Pertahankan satu splash saat arah terdeteksi. Setelah konfirmasi netral, gunakan dua efek yang bertumpang tindih selama total 180 ms. Waktu ini titik awal untuk dicoba.

| Waktu sejak konfirmasi | Respons saat A–I dipilih |
|---|---|
| 0–80 ms | Tekankan kartu A–I dengan garis dalam yang tegas dan bayangan pendek. Label lama masih terbaca. |
| 80–180 ms | Lepaskan efek tekan sambil memudarkan label lama dan memunculkan A B C di kiri, D E F di atas dan G H I di kanan secara serempak. |

Gunakan transisi CSS pada opasitas label dan lapisan efek tekan. Pertahankan bingkai, fokus dan draf di tempat. Tampilkan penanda A–I dekat draf selama kelompok itu aktif agar hasil tetap terbaca setelah animasi selesai. Hindari riak kedua, pantulan dan perpindahan antarkartu.

Ulangi pola saat D E F membuka tiga huruf. Saat F dipilih, beri respons pada kartu F lalu tandai karakter yang baru masuk di draf sambil memulihkan kelompok awal. Kembali memulihkan tingkat sebelumnya dan menandai kelompok asal tanpa mengubah draf.

**Batas dan pemeriksaan D4.** Jika tahan kiri beralih ke Hapus, jangan tampilkan animasi membuka A–I. Bila batal atau sinyal hilang sebelum konfirmasi, hapus progres tanpa efek penerimaan. Animasi mengikuti hasil filter dan tidak menunda input. Saat gestur baru dimulai, selesaikan transisi visual sebelumnya langsung ke keadaan terbaru. Dalam mode gerak terbatas, ganti label langsung dan gunakan garis tegas serta penanda kelompok aktif. Periksa urutan kiri → atas → kanan saat mengetik F dengan cepat, lalu ulangi saat pengguna perlu beristirahat. Pastikan satu F masuk dan draf tetap terlihat.

## Keyboard dasar

**Batas MVP.** Gunakan huruf A–Z, spasi dan angka 0–9. Tidak ada tombol tanda baca atau simbol matematika.

**Akses angka disepakati.** Chat dimulai dengan keyboard alfabet. Buka keyboard angka melalui menu tanpa mengubah enam gestur utama. Saat kembali ke alfabet, pertahankan draf beserta angka yang sudah dimasukkan. Saat pengguna memilih [lompat ke waktu video](#v5--geser-waktu), tampilkan keyboard angka langsung. Lihat [akses dari Komposer dan pemetaan digit](#submenu-dan-pemulihan).

Tiga keputusan memberi 3³ = 27 daun. Isi dengan 26 huruf dan spasi. Urutan kiri, atas, kanan selalu sama.

| Pilihan pertama | Kiri berikutnya | Atas berikutnya | Kanan berikutnya |
|---|---|---|---|
| Kiri · A–I | A B C | D E F | G H I |
| Atas · J–R | J K L | M N O | P Q R |
| Kanan · S–spasi | S T U | V W X | Y Z ␠ |

Pilihan ketiga mengambil satu karakter dari sel. Misalnya **B** memakai kiri → kiri → atas. **AI** memakai kiri → kiri → kiri, lalu kiri → kanan → kanan. Sesudah satu karakter, kembali ke akar huruf. Tampilkan draf dan kelompok aktif sepanjang waktu.

Saat mengetik, Kembali pada menu global naik satu tingkat atau kembali ke komposer di akar tanpa kehilangan draf. Komposer menawarkan Ketik, Sunting, Tinjau. Sunting berisi Hapus terakhir, Pulihkan, Lainnya. Pulihkan membatalkan satu perubahan termasuk satu saran utuh. Lainnya berisi Bantuan tulis, Kembali ke Sunting, Komposer. Bantuan tulis menawarkan Aktif, Kembali, Mati dan kembali ke komposer sesudah memilih. Tinjau berisi Kirim, Revisi, Batal.

**Mekanisme A saat mengetik.** Saat bantuan aktif di akar huruf, atas panjang membuka [Opsi tulis](WRITING_ASSIST.md). Kiri menerima saran, atas biasa membatalkan dan kanan mengurungkan perubahan terakhir. Atas panjang berikutnya membuka menu global. Ketika mengetik, ketiga arah biasa tetap memilih kelompok huruf. Melihat pratinjau, berhenti mengetik atau memasukkan spasi tidak menerima saran. Kirim tetap melalui Tinjau.

**Biaya.** “fase bulan” memerlukan 30 pilihan karakter termasuk spasi, sebelum koreksi dan kirim. Bandingkan dengan pintasan topik atau saran kata. Hitung semua pilihan dan waktu, termasuk menolak saran. Tiga pilihan per karakter tidak menjamin pengetikan cepat.

### Pintasan Backspace

**Disepakati.** Di layar utama keyboard, kiri singkat memilih A–I. Tahan kiri (Hold Left) sampai indikator menunjukkan Hapus, lalu kembali netral untuk menghapus satu karakter terakhir tanpa konfirmasi. Menahan lebih lama tidak mengulang penghapusan. Jika draf kosong atau pelacakan terputus sebelum gestur selesai, teks tetap utuh.

Setelah menerima saran “fase bulan”, Hold Left menghasilkan “fase bula”. Urungkan setelah itu memulihkan “fase bulan”. Jalur Sunting → Hapus terakhir tetap tersedia jika menahan arah terasa melelahkan.

### Pintasan Enter

**Disepakati.** Hold Right membuka konfirmasi pesan. Pengguna memilih Kirim, Revisi atau Batal dengan gestur baru.

Di layar utama keyboard dengan draf berisi teks, kanan singkat tetap memilih S–spasi. Tahan kanan sampai indikator berubah menjadi Tinjau lalu kembali netral untuk membuka Tinjau saja. Tampilkan draf persis seperti yang akan dikirim, tanpa saran yang belum dipakai. Tunggu gestur baru untuk kiri Kirim, atas Revisi atau kanan Batal. Revisi membuka keyboard dan Batal kembali ke komposer dengan draf utuh. Kirim sekali untuk revisi yang ditinjau. Jika gestur terputus, pertahankan draf tanpa mengirim.

Pertahankan jalur komposer. Dengan bantuan aktif, jalur lama setelah karakter terakhir memakai lima gestur (atas panjang, atas panjang, Kembali, Tinjau, Kirim). Pintasan memakai dua gestur untuk mengirim. Uji risiko tertukarnya kanan singkat dan panjang, khususnya saat memilih spasi, serta kenyamanan menahan arah. Hitungan ini belum mengukur kecepatan atau kelelahan.

## Navigasi konten

- Untuk [carousel video](#v3--carousel-video), pertahankan arti arah hingga batas daftar. Pulihkan posisi kartu saat kembali.
- Saat membaca atau menonton, atas panjang membuka kontrol khusus lebih dahulu. Untuk video, ikuti [aturan V4](#v4--kontrol-video).
- Untuk jawaban AI dan PDF, gunakan navigasi per bagian di bawah. Menu PDF setelah tahan atas adalah Tanya tentang PDF ini, Kembali dan Lainnya. Lainnya menyediakan Tampilan dan Ke hasil. Tahan atas saat cue menu baca aktif membuka menu global. Kembali dari menu global menyembunyikan cue dan memulihkan posisi baca serta zoom. Geser manual saat memperbesar dokumen bersifat opsional.

## Contextual Clarification

Pertahankan pertanyaan asli. Saat rujukan ambigu, tampilkan pertanyaan singkat di tengah, dua kandidat dari konteks aktif di kiri dan kanan serta Kembali di atas. Jangan mengarang kandidat untuk mengisi kartu. Tahan atas untuk opsi lain atau Sunting. Kembali memulihkan draf dan posisi baca. Jika pelacakan hilang, batalkan progres dan tunggu gestur baru setelah pulih.

Pilihan melengkapi rujukan pertanyaan. Untuk pencarian, tampilkan kueri yang sudah diperjelas dan tunggu Cari. Memilih rujukan tidak mengizinkan pengiriman data ke pihak luar.

## Menunggu jawaban

**Animated Logo.** Setelah Kirim dikonfirmasi, sembunyikan keyboard dan pertahankan pertanyaan. Tampilkan logo Vision AI beranimasi dengan satu baris status. Teks awal “Menyiapkan jawaban” dapat diganti dengan kalimat pendek yang sesuai konteks. Untuk mode minim gerak, gunakan logo statis dengan teks yang sama. Pertahankan akses ke Hentikan dan Sunting.

**Block Streaming** menjadi pilihan awal. Saat blok lengkap pertama lolos validasi, hentikan animasi dan tampilkan isi di bawah pertanyaan. Tambahkan paragraf atau daftar berikutnya hanya jika muat tanpa menggeser bacaan. Jika ruang habis, siapkan bagian berikutnya tanpa membukanya otomatis. Blok yang melebihi satu layar mengikuti aturan [membaca per bagian](#membaca-per-bagian).

### Kontrol respons

Selama jawaban masih dibuat, tahan atas lalu kembali netral untuk membuka kontrol, termasuk ketika sebagian jawaban sudah terbaca. Tunggu gestur baru untuk memilih. Setelah respons selesai, tahan atas membuka menu baca biasa.

| Keadaan | Kiri | Atas | Kanan |
|---|---|---|---|
| Respons berlangsung | Hentikan | Kembali | Sunting |
| Jawaban terputus | Coba lagi | Kembali | Sunting |

- **Hentikan** menghentikan respons dan mempertahankan blok yang sudah tampil beserta posisi baca. Jika belum ada blok, pertanyaan tetap terlihat. **Kembali** menutup kontrol tanpa menghentikan respons atau memindahkan bacaan.
- **Sunting** menghentikan respons dan membuka pertanyaan asli di keyboard tanpa mengirim ulang. Setelah Hentikan atau Sunting, abaikan blok susulan dari permintaan lama.
- Istirahat tetap memakai [jeda otomatis](#jeda-otomatis) tanpa mengambil satu pilihan menu atau membatalkan permintaan.
- Jika respons gagal, pertahankan pertanyaan dan konteks. **Coba lagi** meminta ulang hanya atas pilihan pengguna. **Sunting** membuka pertanyaan asli di keyboard. **Kembali** memulihkan jawaban sebelumnya bila tersedia, atau draf jika belum ada jawaban.
- Jika respons selesai atau gagal di tengah gestur, batalkan progres sebelum mengganti fungsi pilihan. Kehilangan pelacakan mata hanya menjeda input. Tunggu gestur baru setelah pemulihan.

## Membaca per bagian

**Main Chat · Immersive Reading dan Adaptive Generative UI disepakati.** Utamakan jawaban yang sedang dibaca. Aplikasi menyesuaikan tampilan dengan isi melalui [komponen yang sudah ditentukan](../ARCHITECTURE.md#generative-ui). Jawaban singkat cukup berupa teks. Penjelasan panjang bisa memakai judul, paragraf dan daftar. Pertahankan posisi kontrol dan arti gestur saat bentuk isi berubah. Tampilkan pertanyaan pengguna hanya di atas jawaban pada bagian pertama, termasuk saat pengguna kembali ke bagian itu. Gunakan teks lebih kecil dan lebih redup daripada jawaban dengan kontras yang tetap terbaca. Pada bagian berikutnya, gunakan ruang tersebut untuk isi jawaban.

Satu perintah Berikutnya atau Sebelumnya memindahkan tepat satu bagian. Tampilkan posisi saat ini. Jangan berpindah otomatis ketika pengguna membaca, saat teks tambahan tiba atau saat pelacakan pulih. Jeda otomatis mempertahankan posisi. Batalkan progres gestur yang terputus.

- **Jawaban AI.** Usahakan paragraf atau butir daftar tetap utuh. Jika terlalu panjang, pecah di batas kalimat lalu baris utuh. Semua isi tetap dapat dibaca berurutan. Sebelumnya di bagian pertama tidak membuka pesan lama. Setelah bagian terakhir, pengguna bisa memilih Tanya lagi.
- **PDF.** Tampilkan halaman sesuai lebar area baca. Jika halaman lebih tinggi dari layar, pindahkan area tampilan dengan sedikit tumpang tindih untuk menjaga sambungan baris. Setelah bagian terakhir, Berikutnya membuka awal halaman selanjutnya. Sebelumnya melakukan kebalikannya. Bedakan nomor halaman asli dari posisi bagian.

**Pilihan awal untuk jawaban AI dan PDF.** Tahan kiri untuk bagian sebelumnya, tahan kanan untuk bagian berikutnya dan tahan atas untuk menu baca. Abaikan gestur pendek selama membaca. Setelah ambang tercapai, kembali ke netral untuk menjalankan satu tindakan. Menahan arah lebih lama tidak mengulang tindakan. Menu memberi akses ke Kembali dan tindakan sesuai konten.

Di awal atau akhir bacaan, tandai arah yang tidak tersedia. Buka Tanya lagi lewat [menu baca chat](#navigasi-chat-dan-tools) agar tahan kanan tetap berarti Berikutnya. Uji risiko salah pindah saat membaca tepi layar, kelelahan akibat gestur panjang berulang dan pembatalan saat sinyal hilang sebelum kembali netral. Gunakan [ambang panjang awal](#respons-gestur).

Pada tinjauan prototipe, periksa keterbacaan saat tatapan berada di tepi, urutan fokus keyboard, target yang cukup besar, status yang tetap terlihat, akses batal dan kenyamanan setelah beberapa menit. Belum ada pengamatan pengguna.

## V4 · Kontrol video

**Opsi B disepakati.** Saat video berjalan, sembunyikan cue tindakan dan abaikan gestur pendek agar pengguna bebas menonton. Setelah Hold Up selesai dan tatapan kembali netral, tampilkan [cue dinamis](#cue-dinamis) pada layar pemutar tanpa panel terpisah dan minta jeda otomatis sekali bila video sedang berjalan. Jika video sudah dijeda, pertahankan jeda. Gestur pembuka tidak boleh menjalankan salah satu tindakan yang baru muncul.

Saat pelacakan hilang, [jeda otomatis](#jeda-otomatis) hanya berlaku pada input mata. Pemutar tidak menerima perintah jeda atau putar saat sinyal hilang atau pulih. Setelah menggeser waktu atau kembali dari submenu, video tetap dijeda sampai pengguna memilih Lanjutkan video. Sediakan Kembali ke hasil.

Periksa saat pengembangan apakah Hold Up panjang hanya menampilkan cue sekali, apakah jeda benar-benar terjadi dan apakah melihat bagian atas video memicu jeda yang tidak disengaja.

## V5 · Geser waktu

**Keputusan.** Gestur diskret menjadi dasar navigasi waktu. Satu gestur yang selesai menghasilkan satu tindakan. Menahan arah tidak mengulang langkah. Pergeseran kontinu tetap opsi eksplorasi terpisah. Seluruh alur utama harus bisa diselesaikan tanpa pergeseran kontinu.

**Rancangan D3.** Setelah pemutar mengonfirmasi jeda, tampilkan waktu asal dan durasi. Kiri mundur satu langkah, kanan maju satu langkah, atas singkat membuka keyboard angka ternary untuk menuju waktu tertentu. Satu langkah awal adalah 10 detik. Batasi posisi pada awal dan akhir video.

Input waktu video memakai digit saja. Misalnya, pengguna mengetik 1532 dan pemutar menampilkan 15:32 sebelum konfirmasi. Tampilkan target dan sediakan koreksi, Terapkan dan Batal. Tolak waktu di luar durasi. Batal mempertahankan posisi sebelum input angka. Jika sinyal hilang, batalkan progres gestur tanpa menerapkan target dan ikuti pemulihan V4. Sediakan akses kembali ke cue pemutar.

Telusuri dua tugas di atas kertas, yaitu mengulang 10 detik terakhir dan menuju 15:32 pada video yang cukup panjang. Hitung juga gestur untuk membuka menu, memperbaiki digit dan mengonfirmasi. Lihat [hitungan gestur rancangan](#penelusuran-tanpa-webcam). Ukuran langkah dan kenyamanan belum diuji.

## Chat utama dan hasil pencarian

Prinsip desain yang disepakati adalah mengurangi gerakan, menjaga arti kontrol konsisten, membebaskan pandangan saat menikmati konten, menyediakan pemulihan dan menjaga keputusan pengguna. Tinjau kembali selama pengembangan. [Windows Eye Control](https://support.microsoft.com/en-us/accessibility/windows/eye-control/eye-control-basics-in-windows) memberi contoh jeda dan pengaturan durasi tatapan. Kecocokan gestur tiga arah masih perlu diuji.

### Navigasi chat dan Tools

Pemetaan tiga kartu floating disepakati. Pertahankan posisi kartu saat label berganti dan tunggu gestur baru sebelum memilih.

| Tampilan | Kiri | Atas | Kanan |
|---|---|---|---|
| Chat utama | Tools | Ketik | Menu |
| Menu baca chat | Tools | Kembali | Tanya lagi |
| Tools | Video | Kembali | PDF |
| Konfirmasi pencarian | Cari | Batal | Sunting |

- Setelah respons selesai, tahan atas lalu kembali netral untuk membuka menu baca dari bagian mana pun. Selama respons berlangsung, gunakan [kontrol respons](#kontrol-respons).
- Kembali dari Tools memulihkan tampilan asal, termasuk bagian jawaban yang sedang dibaca bila masuk melalui menu baca. Kembali dari menu baca menutup kontrol tanpa berpindah bagian.
- Hanya Cari menjalankan pencarian. Sunting memulihkan kueri di keyboard untuk ditinjau ulang sebelum mencari.
- Beranda membuka chat utama. Ketik membuka keyboard langsung. [Adaptive Focus](WRITING_ASSIST.md#keyboard-floating-dan-saran-hybrid) mengatur transisi antara chat dan keyboard floating dalam satu tampilan. Kembali ke chat mempertahankan draf. Tools membuka pilihan video atau PDF dan menyediakan Kembali. Tampilkan tujuan saat mengetik. Jangan mengganti kelompok huruf saat mengetik.
- Pertahankan draf chat dan posisi baca saat membuka Tools. Batal mengembalikan keadaan semula. Konfirmasi sebelum membuang draf. Tawarkan topik sebelumnya hanya di kolom pencarian baru, termasuk saat mencari PDF. Memilih alat atau menerima saran tidak mengirim kueri.

- Untuk video gunakan carousel V3. Untuk PDF gunakan [kartu informasi](#kartu-informasi-pdf).
- Saat meninjau kartu, sediakan mode baca bebas melalui menu. Kehilangan sinyal membatalkan progres dan mempertahankan kartu. Setelah pulih, minta gestur baru. Kembali dari pemutar atau pembaca memulihkan kartu yang dipilih dalam hasil aktif. Kembali ke input memulihkan kueri alat. Sediakan jalan kembali ke chat utama.
- Hitungan awal tanpa saran hanya mencakup karakter. “cari video fase bulan” memerlukan 63 pilihan karakter dan “fase bulan” memerlukan 30. Hitung ulang seluruh alur termasuk membuka Tools, memilih Video, mengoreksi dan menyetujui kueri sebelum membandingkan beban.

### Kartu informasi PDF

**B · Information Card disepakati.** Tampilkan satu kartu per dokumen. Letakkan pratinjau sampul di kiri dan judul, penerbit atau sumber, jumlah halaman bila tersedia serta satu kalimat pembeda di kanan. Pertahankan posisi teks dan kontrol saat berganti kartu. Buka menampilkan PDF yang dipilih.

**Pembeda tiap hasil.** Bandingkan hasil untuk kueri yang sama. Pilih satu ciri yang membantu pengguna memilih, misalnya fokus materi, kedalaman penjelasan, diagram atau latihan. Tulis secara konkret agar pengguna dapat memahami manfaat dokumen tanpa mengingat kartu sebelumnya. Hindari mengulang topik yang sama di semua kartu.

Dasarkan kalimat pada metadata katalog atau kutipan relevan yang tersedia. Jika isi tidak cukup untuk membedakan hasil, gunakan informasi yang dapat diperiksa seperti edisi atau penerbit. Jika tetap tidak ada pembeda yang didukung, tampilkan “Pembeda belum tersedia”. Jangan menyimpulkan isi dari sampul atau mengirim PDF ke model untuk mengisi kartu.

### Usulan sumber jawaban

Untuk permintaan kontekstual seperti “carikan videonya”, Kirim menyampaikan pesan ke chat. Tampilkan alat dan kueri yang diusulkan dengan pilihan Cari, Batal dan Sunting. Hanya Cari menjalankan pencarian. Batal memulihkan chat aktif. Jangan menjalankan usulan saat pelacakan pulih.

Dalam Penjelasan dan PDF + Chat, tampilkan kueri sebelum pencarian web dengan pilihan Cari, Batal dan Sunting. Pada jawaban per bagian, beri label singkat sesuai asal informasi, misalnya PDF · hlm. 8, Web · nama penerbit, atau Pengetahuan umum. Tampilkan nomor halaman hanya jika terverifikasi. Jangan meminta pengguna memilih sumber setiap kali mengetik.

### Adaptive Reader

**Opsi C disepakati.** PDF memenuhi area baca. Tahan atas, kembali netral lalu pilih Tanya tentang PDF ini. Simpan halaman, posisi dalam halaman dan zoom. [Adaptive Focus](WRITING_ASSIST.md#keyboard-floating-dan-saran-hybrid) menyembunyikan PDF saat keyboard muncul. Tampilkan judul sumber tanpa meminta pengguna mengetiknya.

Tinjau pertanyaan, sumber dan data yang akan dikirim sebelum Kirim. Setelah itu, tampilkan jawaban per bagian. Dari menu jawaban, sediakan Tanya lagi dan Kembali ke PDF. Kembali ke PDF atau Batal memulihkan halaman, posisi dan zoom semula. Jika chat gagal, tetap sediakan jalan kembali ke bacaan. Jika pelacakan terputus, pertahankan draf dan posisi baca, batalkan progres gestur dan tunggu gestur baru setelah pemulihan.

### Adaptive Context

Gunakan posisi baca saat pengguna membuka pertanyaan. Sebelum Kirim, tampilkan judul PDF dan cakupan yang diusulkan bersama pertanyaan. Jika rujukan jelas, pengguna tidak perlu memilih sumber lagi.

| Contoh pertanyaan | Cakupan yang diusulkan |
|---|---|
| Jelaskan bagian ini | Teks yang terlihat saat membuka pertanyaan |
| Sederhanakan halaman ini | Halaman aktif, termasuk bagian di luar tampilan |
| Apa maksud istilah itu? | Istilah yang dapat dikenali dan konteks terkait. Minta klarifikasi jika ada beberapa kemungkinan |
| Ringkas bab ini | Bab aktif jika batasnya dapat dikenali |
| Apa hubungannya dengan bab sebelumnya? | Bagian aktif dan bab sebelumnya jika dapat dikenali |
| Ringkas seluruh dokumen | Seluruh dokumen jika dapat diproses. Jika hanya sebagian, tampilkan batas cakupan sebelum Kirim |
| Apakah informasi ini masih relevan? | Bedakan isi PDF dari verifikasi eksternal. Tinjau kueri web dan tunggu pilihan Cari |

Jika teks atau batas bagian tidak tersedia, jelaskan keterbatasannya. Jangan diam-diam mengganti cakupan. Pada jawaban, tampilkan sumber yang benar-benar digunakan dan hanya nomor halaman terverifikasi. Tandai ringkasan parsial dengan jelas.

## V3 · Carousel video

Setelah hasil tersedia, langsung tampilkan kartu dalam alur chat. Jika diperlukan, tambahkan alasan singkat untuk rekomendasi pada kartu. Jangan sisipkan layar penjelasan atau URL mentah. Pengguna memilih kartu dengan mata untuk menonton di pemutar Vision AI.

**Opsi C disepakati.** Satu kartu utama menampilkan thumbnail, judul, kanal, durasi bila tersedia dan posisi seperti 1/5. Mulai dari rekomendasi pertama. Satu gestur navigasi yang selesai berpindah tepat satu kartu. Menahan arah tidak menggulir berulang. Menampilkan kartu tidak membuka atau memutar video.

**Transisi B · Crossfade disepakati.** Setelah perpindahan terkonfirmasi, isi kartu lama memudar saat isi kartu baru muncul di tempat yang sama. Pertahankan posisi kontrol tanpa geser horizontal atau pratinjau kartu samping. Dalam mode minim gerak, ganti isi langsung. Durasi transisi belum ditetapkan.

**Putar.** Setelah gestur Putar selesai, aplikasi membuka pemutar dan langsung meminta pemutaran satu kali tanpa halaman detail atau konfirmasi tambahan. Saat video berjalan, berlaku [kontrol V4](#v4--kontrol-video).

**B · Fixed Navigation disepakati.** Tandai arah yang tidak tersedia sebagai nonaktif. Gestur ke arah tersebut tidak menjalankan tindakan atau memindahkan kartu. Tahan atas lalu kembali netral untuk membuka menu tanpa memutar video. Sediakan Kembali, Ubah pencarian dan Kembali ke chat. Ubah pencarian memulihkan kueri di keyboard.

| Posisi | Kiri | Atas singkat | Kanan |
|---|---|---|---|
| Pertama | Nonaktif | Putar | Berikutnya |
| Tengah | Sebelumnya | Putar | Berikutnya |
| Terakhir | Sebelumnya | Putar | Nonaktif |
| Tunggal | Nonaktif | Putar | Nonaktif |

### Hasil video kosong

**B · Saran AI disepakati.** Jika pencarian berhasil tanpa menemukan video, tampilkan “Video tidak ditemukan” beserta kueri asli. Ganti carousel dengan tiga pilihan.

| Kiri | Atas | Kanan |
|---|---|---|
| Saran AI | Kembali | Sunting |

- **Saran AI** meminta satu alternatif kata kunci berdasarkan kueri asli. Tampilkan usulan lengkap di [konfirmasi pencarian](#navigasi-chat-dan-tools). Hanya Cari menjalankan pencarian baru. Batal kembali ke hasil kosong dengan kueri asli. Sunting pada konfirmasi membuka usulan di keyboard untuk ditinjau ulang.
- **Kembali** memulihkan tampilan sebelumnya. **Sunting** dari hasil kosong membuka kueri asli di keyboard.
- Jika saran tidak tersedia, pertahankan kueri serta akses ke Kembali dan Sunting. Jeda pelacakan membatalkan gestur yang belum selesai tanpa menjalankan pencarian.
- Jika pencarian gagal karena gangguan koneksi, tampilkan kegagalan dan tawarkan Coba lagi. Jangan menyimpulkan bahwa video tidak ditemukan.

Saat video gagal dimuat, jelaskan kegagalan dan pertahankan kueri serta posisi kartu. Pengguna bisa memilih alternatif atau mengubah kueri tanpa mengetik ulang. Jangan memilih pengganti otomatis.
