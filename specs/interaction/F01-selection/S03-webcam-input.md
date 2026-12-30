# E1/F01/S03 · Masukan webcam laptop

## Konteks dan batas

Tambahkan ruang latihan pengembang di `/gaze` sebelum integrasi akun dan alur produk. Jalankan lokal pada Chrome atau Edge dengan kamera RGB dan tanpa audio. Halaman latihan memakai teks rekaan dan tidak mengumpulkan data peserta. [Aturan interaksi](../../../docs/INTERACTION.md) dan [kontrak simulasi](../../../ARCHITECTURE.md#b5--kontrak-simulasi-satu-pilihan) tetap menjadi acuan.

WebEyeTrack tetap kandidat pembanding. Mulai dengan MediaPipe Face Landmarker karena posisi iris dapat dipetakan relatif terhadap batas baca dan arah luar layar yang dikalibrasi sendiri. Koordinat layar yang didokumentasikan WebEyeTrack berada dalam rentang layar. Kemampuan membedakan tatapan di tepi dan di luar layar belum terukur untuk kedua kandidat.

## Kriteria penerimaan

- [ ] Izin kamera diminta dari tombol penyiapan. Berhenti, tab tersembunyi, kamera terputus dan kegagalan worker menghentikan atau menjeda kendali. Frame hanya diproses dalam perangkat. Simpan kalibrasi sementara dalam RAM.
- [ ] Kalibrasi mengumpulkan titik tengah, batas baca kiri, atas dan kanan, serta tiga arah luar layar. Kalibrasi yang tidak cukup terpisah tidak mengaktifkan pilihan. Arah di luar layar dikonfirmasi dengan percobaan baru setelah kalibrasi.
- [ ] Zona antara arah dan pusat tidak mengonfirmasi pilihan. Hitungan arah berhenti ketika meninggalkan zona perintah. Sinyal hilang atau basi membatalkan progres. Setelah sinyal valid dan netral stabil, gestur baru diperlukan.
- [ ] Latihan menampilkan tiga label, aksi terakhir, jumlah aksi dalam RAM dan teks baca. Pilihan panjang atas mencatat satu aksi Menu latihan. Perubahan layar, ukuran jendela atau kehilangan kamera tidak meneruskan pilihan tertunda.

## Verifikasi

L1 format, lint, tipe dan build. L2 kalibrasi, pemetaan arah dan kontrak filter dengan sampel sintetis. L3 browser untuk izin, respons worker dan penghentian kamera. L4 webcam fisik untuk validasi tiga arah, membaca tepi, kehilangan sinyal dan pemulihan. L5 penerimaan pemilik produk setelah pengujian webcam. Semua ambang live merupakan titik awal uji. Hasil latihan tidak menetapkan akurasi atau kenyamanan.

### Bukti development · 26 Desember 2026

- L1 · Format, tipe, lint dan build Next.js lulus. `/gaze` tersedia pada server lokal.
- L2 · 56/56 tes lulus. [Tes gaze](../../../apps/web/src/gaze/calibration.test.ts) memeriksa pemisahan zona. [Tes filter webcam](../../../apps/web/src/interaction/webcam-gesture.test.ts) memeriksa waktu kembali ke pusat dan kebutuhan pusat stabil. Riwayat 681 langkah S01 memiliki SHA-256 yang sama dengan [S02](S02-web-foundation.md).
- L3 · Chrome pada build produksi membuka `/gaze` dengan Enter, memuat WASM dan model melalui loopback, serta menerima frame dari kamera palsu. Status mata tidak terbaca muncul. Hentikan kamera mengakhiri track dan melepas stream. Browser dapat mulai lagi setelah penolakan izin yang disimulasikan. Satu sesi pengembangan lebih awal menerima kejadian track berakhir; percobaan ulang dengan kamera palsu berhasil. Kondisi 1440 × 900 dan 390 × 844 ditinjau secara visual. Tampilan sempit tidak membuktikan dukungan kamera HP.
- L3 · Pemutaran input gaze sintetis dalam Chrome melewati tujuh posisi kalibrasi dan tiga validasi baru. Tepi baca tidak mengubah jumlah aksi. Tahan atas mencatat satu Menu. Sinyal hilang menghapus pilihan tertunda, dan kiri baru tercatat setelah pusat stabil. Ubah ukuran jendela mengulang kalibrasi. Worker pada pemeriksaan ini diganti dengan sumber titik sintetis.
- L4 dan L5 menunggu webcam fisik serta uji pemilik produk. S03 tetap In Review.

### Perbaikan startup model

Worker melaporkan tahap SDK, bobot model dan runtime WASM sebelum kamera meminta izin. Batas startup adalah 60 detik. Pada uji browser dengan waktu dipercepat, respons worker setelah batas lama 20 detik sebelumnya ditolak. Setelah perbaikan, respons yang sama mencapai permintaan izin. Chrome dan Edge membuka kamera palsu dengan worker asli. Simulasi HTTP 404 untuk bobot menampilkan panduan pemulihan aset. Penyebab keterlambatan pada profil browser yang pertama melaporkan error belum terkonfirmasi.

## Pemeriksaan webcam fisik yang masih terbuka

### Percobaan mode tanpa kalibrasi

Penggagas melaporkan bahwa prototipe MediaPipe memerlukan lirikan yang lebih besar dan terasa kurang lancar daripada Look to Speak. Belum ada pengukuran waktu atau salah aktif untuk perbandingan ini.

Setelah izin kamera, mode MobileGaze langsung masuk ke latihan dengan zona sudut bawaan dan menunggu netral stabil. Mode MediaPipe dengan kalibrasi menjadi pembanding. Kamera, bobot dan inferensi tetap lokal. Gestur dibatasi ke ruang latihan. Kriteria uji adalah berhasil mulai tanpa langkah kalibrasi, satu aksi untuk satu gestur, tidak aktif saat membaca, dan pulih tanpa aksi tertunda. Bandingkan per arah, latensi dan besarnya lirikan pada laptop yang sama. Jika sudut default sulit dicapai atau memicu aksi saat membaca, catat arah dan kondisi sebelum menyesuaikan zona atau mempertimbangkan pelatihan.

- L2 · 57 tes lulus. Pemetaan sudut memisahkan netral, tiga arah, zona peralihan dan sinyal tak valid. Jejak simulasi S01 tetap identik.
- L3 · Chrome menjalankan MobileOne S0 dengan tensor nol saat startup dan membuka latihan langsung dengan stream kanvas sintetis. Inferensi pemanasan pada dua percobaan yang mencapai latihan masing-masing 68 dan 72 ms. Angka ini mengecualikan kamera, deteksi wajah, pemotongan gambar dan jeda gestur. Pada pengujian browser terpisah, worker diganti dengan sudut sintetis. Zona baca tidak menambah hitungan, sinyal hilang membatalkan pilihan, dan kiri serta tahan atas menghasilkan masing-masing satu aksi. Mode landmark masih membuka kalibrasi tujuh posisi.
- L4/L5 · Besar lirikan, laju pemrosesan dengan wajah, salah aktif saat membaca, kenyamanan dan penerimaan pemilik produk masih perlu diperiksa dengan webcam fisik.

### Respons gestur pendek MobileGaze

Setelah penggagas melaporkan respons masih terasa lambat, mode tanpa kalibrasi menurunkan ambang tahan arah dari 150 ke 100 ms dan konfirmasi tengah dari 150 ke 80 ms. Filter mensyaratkan dua sampel arah yang sama atau lebih agar satu prediksi sesaat tidak cukup. Tahan atas untuk Menu tetap 600 ms. Mode landmark terkalibrasi memakai pengaturan sebelumnya.

Tes sintetis membuktikan pilihan singkat pada batas 100 + 80 ms, tidak ada aksi dari satu sampel arah, pembatalan saat pelacakan hilang, dan klasifikasi tahan atas. Riwayat S01 tetap identik. Selisih 120 ms hanya pada ambang filter. Besar perubahan latensi aktual dan risiko salah aktif masih memerlukan uji webcam fisik.

Gunakan Chrome atau Edge laptop pada jarak nyaman. Buka `/gaze`, izinkan kamera, ikuti kalibrasi dan lakukan validasi. Setelah masuk latihan, baca label kiri, atas dan kanan melampaui ambang 600 ms. Jumlah aksi harus tetap sama. Tahan satu arah luar layar, putuskan pelacakan dengan keluar bingkai, lalu kembali dengan tatapan masih ke arah yang sama. Tidak boleh ada aksi sebelum netral stabil dan gestur baru selesai. Catat arah yang sulit, kondisi perangkat, intervensi dan jumlah salah aktif. Saat dimensi jendela berubah, kalibrasi akan diulang.

### Bukti runtime lokal · 26 Desember 2026

- Browser Chrome/Edge yang dapat diakses proyek membuka `/gaze`, memuat worker MediaPipe, dan meminta izin kamera melalui tombol `Mulai kamera`.
- Worker memuat model Face Landmarker dan memasuki tahap kalibrasi. Arah luar layar ditolak dengan status “Arah luar layar belum cukup berbeda dari batas baca. Coba kalibrasi lagi.”
- Tombol `Ulang kalibrasi` memulai ulang urutan di titik 1 dari 7 dan tidak melanjutkan ke latihan sebelum profil kalibrasi baru lolos.
- Bukti ini belum menggantikan L4: belum ada jarak, pencahayaan, pose dan pola membaca tepi yang direkam pada pengguna fisik.

## Percobaan geometri 3D

Tambahkan mode Geometri 3D sebagai pembanding di `/gaze`. Gunakan landmark wajah dan iris dari Face Landmarker. Bentuk basis 3D kepala, perkirakan pusat bola mata dari sudut mata, lalu gabungkan kedua vektor iris relatif terhadap kepala. Gunakan kalibrasi tujuh posisi dan tiga validasi S03. Sinyal mata tertutup, geometri tidak valid atau pose di luar profil harus menjeda pilihan. Proses berjalan pada worker lokal.

- L2/L3 · Periksa arah vektor, perubahan rotasi kepala, penolakan sinyal buruk, pemisahan zona baca dan konfirmasi gestur dari sampel worker sintetis.
- L4/L5 · Bandingkan tiga mode pada laptop dan kondisi yang sama. Catat keberhasilan tiap arah, aktivasi saat membaca per menit, waktu konfirmasi, besar lirikan, perubahan pose, pemulihan setelah sinyal putus dan beban kalibrasi. Gunakan percobaan yang berbeda dari sampel kalibrasi.

**Bukti awal.** Tes worker memakai Face Landmarker pengganti dengan landmark sintetis. Vektor menghasilkan tiga arah yang dapat dikalibrasi, tepi baca tidak menjadi perintah, rotasi pada bidang gambar mempertahankan arah relatif, dan mata tertutup atau basis kepala yang degenerat menghasilkan sinyal kosong. Tes regresi filter bersama memeriksa pembatalan, pemulihan netral dan konfirmasi. Jejak 681 langkah S01 tetap identik.

Chromium menjalankan build produksi dengan worker dan Face Landmarker asli serta stream kanvas tanpa wajah. Mode memasuki kalibrasi, melaporkan mata belum terbaca, menerima pengulangan kalibrasi dan mengakhiri track saat dihentikan. Tidak ada permintaan ONNX dalam percobaan. Lebar 1440 dan 390 piksel tidak menghasilkan gulir horizontal. Kalibrasi fisik, pemisahan membaca dari perintah, respons dan kenyamanan belum diperiksa untuk mode ini.

### Panduan kalibrasi

Penggagas melaporkan langkah 5 membingungkan dan proses terasa ribet. Empat posisi awal menampilkan titik biru. Tiga posisi luar layar menampilkan panah di tepi yang sesuai. Pengguna melirik sedikit melewati tepi layar searah panah dan menahan sampai penanda berganti otomatis. Indikator menunjukkan progres pengumpulan sampel untuk posisi yang aktif. Sinyal hilang mengulang pengumpulan pada posisi yang sama dan sesi bisa dihentikan kapan saja.

Jumlah posisi dan validasi serta ambang pengambilan sampel mengikuti S03. MobileGaze tetap menyediakan jalur langsung untuk mencoba tanpa kalibrasi. Pengalaman dan kenyamanan panduan baru masih perlu dicoba dengan webcam fisik.

Build, lint, format dan 63 tes lulus. Chromium dengan kamera, frame dan worker pengganti mencapai langkah 5 pada lebar 390 dan 1440 piksel. Panah kiri tidak menutupi petunjuk dan progres bergerak. Pengulangan kembali ke langkah 1 dan tombol berhenti mengakhiri sesi. Percobaan awal dengan stream kanvas dan worker pengganti belum mencapai langkah 5. Pemeriksaan tampilan ini memakai waktu dan sampel sintetis.

## Penyiapan singkat · 29 Desember 2026

Penggagas menilai kalibrasi tujuh titik terlalu rumit dan menyetujui [satu tatapan ke tengah](../../../docs/INTERACTION.md#penyiapan-singkat) sebagai awal bawaan.

- L1/L2 · Tipe, lint dan 110 tes lulus. [Tes](../../../apps/web/src/gaze/center-run.test.ts) memeriksa pusat pribadi, penolakan wajah berpaling dan tatapan gelisah, pemusatan ulang sendiri, dan istirahat dengan mata tertutup.
- L3 · Worker dan model asli dimuat dengan kamera tiruan tanpa wajah. Dengan sudut tiruan, penyiapan selesai dalam sekitar 2,5 detik, tatapan ke tepi baca tidak memilih, lirikan kiri memilih satu kali, dan perubahan ukuran jendela tidak mengulang penyiapan.
- L4/L5 · Akurasi, salah pilih saat membaca, kenyamanan dan penerimaan belum diuji dengan webcam fisik.
