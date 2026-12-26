# Penelusuran awal · 25 Desember 2026

Penelusuran terarah berbahasa Indonesia dan Inggris tentang deteksi arah, keyboard tiga tombol, akses konten dan sensor. Sumber mencakup dokumentasi produk, makalah serta repositori. Belum berupa tinjauan sistematis atau verifikasi performa lokal.

## Model lokal dan alat

[Qwen3 4B di Ollama](https://ollama.com/library/qwen3:4b) mencantumkan dukungan alat dan varian Q4_K_M berukuran 2,5 GB. [Tool calling](https://docs.ollama.com/capabilities/tool-calling) dan [keluaran terstruktur](https://docs.ollama.com/capabilities/structured-outputs) mendukung rancangan usulan pencarian dan klarifikasi. [Panjang konteks](https://docs.ollama.com/context-length) memengaruhi memori saat berjalan. Ukuran unduhan tidak membuktikan kecukupan memori atau kualitas jawaban Vision AI.

## Interaksi di tepi layar

- [Tinjauan FAA, Snap Clutch](https://www.faa.gov/sites/faa.gov/files/data_research/research/med_humanfacs/oamtechreports/201704.pdf#page=11) membahas lirikan melewati tepi untuk mengganti mode kendali. Relevan untuk memisahkan pengamatan dan perintah. Ini sumber sekunder.
- [Urbina, disertasi tentang kendali tatapan dan pEYEwrite](https://www.db-thueringen.de/servlets/MCRFileNodeServlet/dbt_derivate_00042960/Dissertation_Urbina_2012_pdfa.pdf#page=63) membahas kelompok huruf bertingkat yang dipilih dengan melintasi batas sektor. Vision AI memakai tiga arah dan konfirmasi netral.
- [EyeWrite, University of Washington](https://depts.washington.edu/ewrite/eyewrite.html) memakai urutan tatapan ke sudut untuk membentuk huruf. Pembanding untuk pemakaian ruang, dengan beban mengingat pola yang perlu diperiksa.

Referensi tersebut memberi contoh bagian dari [pola lintas layar](../../docs/INTERACTION.md#pola-lintas-layar). Belum ada bukti dari sumber ini bahwa kombinasi tiga cue animasi dan webcam laptop cocok untuk seluruh tugas Vision AI.

## Apa yang dapat diambil dari Look to Speak?

[Google, pengantar produk](https://blog.google/company-news/outreach-and-initiatives/accessibility/look-to-speak/) menjelaskan pemilihan frasa melalui kiri, kanan dan atas. [Deskripsi aplikasi](https://play.google.com/store/apps/details?id=com.androidexperiments.looktospeak) menerangkan penggunaan kamera depan dan pembelajaran mesin waktu nyata. Sumber yang ditinjau belum memberikan arsitektur rinci, data latih, bobot resmi atau bukti bahwa Google memakai MediaPipe untuk aplikasi ini. Gunakan prinsip gestur diskret. Jangan menyebut implementasi kita sebagai reproduksi model Google.

[Panduan resmi Look to Speak](https://storage.googleapis.com/experiments-uploads/LTS_GUIDE.pdf#page=3), halaman 2–5, membahas latihan tiga arah, tatapan melewati tepi perangkat, bunyi opsional dan pengaturan jarak serta durasi per arah. Google memperingatkan bahwa ambang dekat dan cepat meningkatkan risiko salah aktivasi. Panduan ponsel ini belum membuktikan kenyamanan atau akurasi pada laptop Vision AI.

## Pilihan teknis

| Kandidat dan lokasi bukti | Kegunaan | Batas dan biaya pengujian |
|---|---|---|
| [WebEyeTrack](https://github.com/RedForestAI/WebEyeTrack) dan [JS README, Getting Started dan License](https://github.com/RedForestAI/WebEyeTrack/blob/main/js/README.md) | Proyek menyebut MIT dan bobot BlazeGaze terlatih untuk TensorFlow.js serta inferensi di worker. Prioritas pertama untuk evaluasi browser | Keluaran koordinat layar memerlukan pemetaan ke zona. Uji kalibrasi tanpa klik dan gestur tepi. Verifikasi aset dan izin distribusi sebelum bundling |
| [MediaPipe Face Landmarker Web](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker/web_js) dan [catatan Iris](https://github.com/google-ai-edge/mediapipe/blob/master/docs/solutions/iris.md?plain=1) | Pembanding menggunakan posisi iris relatif ke sudut mata dan kalibrasi pengguna | Landmark saja tidak menentukan tujuan tatapan. Perlu aturan arah dan pengujian terhadap gerak kepala |
| [L2CS-Net, Usage](https://github.com/Ahmednull/L2CS-Net) | Contoh PyTorch dengan bobot Gaze360 untuk estimasi sudut sebagai kandidat pembanding di luar browser | Perlu pemetaan sudut ke arah, audit lisensi bobot, konversi dan pengukuran biaya inferensi bila ingin dibawa ke web |
| [ETH-XGaze, syarat akses](https://xgaze.ait.ethz.ch/) | Kandidat data penelitian untuk variasi tatapan dan pose kepala | Registrasi dan batas nonkomersial serta redistribusi. Jangan menyertakan data atau model dalam aplikasi publik tanpa memeriksa cakupan izin |

Jika dua kandidat awal gagal, identifikasi penyebab dari matriks kekeliruan per arah, waktu hilang dan aktivasi selama membaca. Bandingkan kalibrasi ulang dengan pengklasifikasi ringan berbasis landmark sebelum mempertimbangkan pelatihan jaringan baru. Jangan menganggap model koordinat layar dapat mendeteksi gerakan jauh di luar layar.

## Keyboard dan navigasi

[EyeWrite](https://faculty.washington.edu/wobbrock/pubs/etra-08.pdf) meneliti urutan gestur tatapan untuk mengetik. [Mobile text entry using three keys](https://www.yorku.ca/mack/nordichi2002.html) membahas kendali tiga tombol termasuk kiri, kanan dan pilih. [Studi keyboard virtual PENS](https://riyanto.lecturer.pens.ac.id/course/Eye%20Gaze%20System%20to%20Operate%20Virtual%20Keyboard.pdf) memberi konteks penelitian Indonesia. Teknik dan perangkatnya berbeda. Tidak satu pun dijadikan bukti keunggulan susunan 27 daun [Vision AI](../../docs/INTERACTION.md). Uji biaya gerakan vertikal, mengingat kelompok dan memperbaiki salah ketik.

[Sengupta dkk., ETRA 2019](https://doi.org/10.1145/3317956.3318152) membandingkan tiga posisi prediksi pada keyboard QWERTY berbasis tatapan. [Naskah, bagian 4.1 dan hasil](https://raphaelmenges.github.io/assets/pubs/sengupta2019ivp.pdf) melaporkan analisis sembilan peserta. Mendekatkan saran ke fokus pandangan tidak menghasilkan peningkatan laju mengetik yang signifikan. Penulis juga melaporkan tambahan penekanan tombol dan penghapusan. Temuan ini mendasari perbandingan [dua cara menampilkan saran](../../docs/WRITING_ASSIST.md). Hasilnya belum bisa digeneralisasi ke tiga arah atau pengguna Vision AI.

## Apakah perlu perangkat tambahan?

[Tobii](https://www.tobii.com/resource-center/learn-articles/how-do-eye-trackers-work) menjelaskan pendekatan pelacakan mata dengan kamera dan iluminasi inframerah dekat. Citra NIR berpotensi berbeda dari citra RGB yang digunakan model webcam. [ICNIRP](https://www.icnirp.org/en/frequencies/infrared/index.html) menjelaskan risiko pada mata dan ketergantungan batas paparan pada sumber dan durasi.

Mulai dengan webcam bawaan, pencahayaan ruangan dan posisi laptop yang terkontrol. Jika tangkapan buruk, bandingkan kamera USB RGB pada tugas sama. Bila perlu, evaluasi perangkat pelacak mata komersial yang terdokumentasi keselamatannya dan periksa akses SDK. Jangan menguji pemancar IR rakitan pada mata. Perangkat tambahan perlu pembuktian manfaat terhadap biaya, kalibrasi dan pemasangan. Belum ada dasar untuk memilih IoT atau membeli komponen.
