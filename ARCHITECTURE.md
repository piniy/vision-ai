# Arsitektur usulan Vision AI

Satu aplikasi Next.js dengan TypeScript menjadi kandidat awal. Satu sesi harus tetap bisa mengendalikan konten yang sudah tersedia saat layanan AI gagal. Kamera dan inferensi direncanakan lokal.

~~~mermaid
flowchart LR
  subgraph Browser
    C[Kamera] --> G[Estimasi arah] --> I[Filter gestur] --> N[Navigasi]
    N --> K[Keyboard dan chat]
    K -->|Akhir draf dan revisi| W[Bantuan menulis lokal]
    W -->|Kandidat teks| K
    N --> P[Pemutar dan pembaca]
    K --> V[Tinjau usulan]
    V --> N
  end
  subgraph Server
    A[Orkestrasi AI] --> L[Provider model]
    T[Validasi tindakan] --> S[Pencarian video atau PDF]
  end
  K -->|Teks disetujui| A
  A -->|Usulan terstruktur| V
  N -->|Pencarian disetujui| T
  S -->|Hasil dan ID| N
~~~

## Kontrak antarmodul

| Pemilik | Masukan dan keluaran | Batas |
|---|---|---|
| Gaze | Frame lokal → arah, waktu, kualitas dan validitas | Tidak mengetahui halaman, tidak mengirim frame ke AI |
| Interaksi | Sampel → pilihan 1–3, menu atau pembatalan | Menangani jeda, netral, kedaluwarsa dan kalibrasi. Tidak memilih URL |
| Navigasi | Peristiwa dan layar aktif → status baru, draf, riwayat | Satu pemilik transisi. Abaikan hasil lama setelah batal |
| Bantuan menulis | Konteks akhir draf, bahasa dan nomor revisi → jenis saran, rentang penggantian, teks dan revisi asal | Hanya mengusulkan teks. Tanpa akses ke alat chat, kamera, video, PDF atau jaringan |
| Chat AI | Teks dan konteks minimum → usulan operasi beserta argumen | Tidak punya akses kamera, DOM, kode bebas, rahasia atau hak mengonfirmasi |
| Pencarian | Kueri disetujui → daftar ID, judul, asal, metadata | Server membatasi jenis, panjang, jumlah, waktu dan kuota. Tautan berasal dari konektor |
| Konten | ID hasil sesi dan perintah valid → posisi dan status aktual | Hanya tindakan yang didukung pemutar atau pembaca. Laporkan gagal bila tidak terlaksana |

## Bantuan sebelum kirim

Keyboard menampilkan [pratinjau](docs/WRITING_ASSIST.md) hanya untuk revisi aktif. Perbarui kandidat di akar setelah satu karakter atau suntingan selesai, tanpa mengganti target saat ada gestur aktif. Bekukan kandidat selama panel terbuka. Buang keluaran terlambat saat draf berubah, sesi berakhir atau mode berganti. Bila model gagal atau lambat, keyboard manual tetap tersedia.

Navigasi memvalidasi revisi, rentang dan teks asal saat pengguna memilih Pakai. Terapkan sekali sebagai satu suntingan yang bisa diurungkan. Naikkan nomor revisi juga saat mengurungkan. Riwayat suntingan hanya berada di memori sesi. Jangan mencatat penekanan huruf atau draf dalam log. Hanya Kirim dari layar Tinjau yang meneruskan draf ke chat. Menerima teks “cari video” tidak menjalankan pencarian.

## Contoh otorisasi

Pengguna mengirim “cari video fotosintesis”. AI mengusulkan pencarian video dengan kueri yang terlihat. Pengguna menyetujui, merevisi atau membatalkan. Server memeriksa bentuk, jenis dan kecocokan dengan kueri yang disetujui. Perubahan argumen membatalkan persetujuan lama. Pengguna memilih ID hasil untuk membuka. Jika AI mengusulkan membuka ID lain, tolak. Perintah lokal seperti jeda dan pindah halaman tersedia langsung tanpa panggilan AI.

Judul, deskripsi dan isi PDF adalah data tak tepercaya. Abaikan instruksi di dalamnya. Jangan mengambil URL arbitrer dari model. Batasi dokumen awal ke katalog berizin dengan tipe dan ukuran tervalidasi. Jika dokumen tidak dapat dibuka, tampilkan alasan dan kembali ke hasil. Jangan mengirim isi PDF ke model secara otomatis.

Simpan draf, posisi dan kalibrasi dalam memori sesi secara default. Jelaskan tujuan pengiriman teks ke provider, kueri ke pencarian dan pemuatan embed sebelum digunakan. Pisahkan kunci server dari konfigurasi publik. Tangani jaringan terputus, kuota habis dan respons kedaluwarsa dengan opsi ulang atau kembali, tanpa pengiriman ulang otomatis.

## Catatan keputusan arsitektur

Semua berstatus **usulan**.

| ID | Pilihan dan alasan | Biaya, alternatif dan kapan ditinjau ulang |
|---|---|---|
| 01 | Satu aplikasi di apps/web dengan modul internal gaze, interaction, chat, search, player dan reader. Gunakan server Next.js untuk rahasia | Lebih sederhana dioperasikan. Pertimbangkan services/api jika perlu runtime berbeda. Ekstrak packages/shared setelah ada konsumen kedua |
| 02 | Inferensi browser di worker untuk menjaga respons kontrol dan privasi | Beban laptop dan kompatibilitas perlu diukur. Bandingkan model lebih ringan sebelum memikirkan server |
| 03 | AI SDK sebagai kandidat integrasi di balik kontrak tindakan aplikasi | Ada biaya integrasi. Bandingkan dengan pencarian langsung tanpa LLM. Pertahankan jalur manual bila AI gagal |
| 04 | [YouTube IFrame API](https://developers.google.com/youtube/iframe_api_reference) dengan kontrol tatapan di luar video, [Data API](https://developers.google.com/youtube/v3/docs/search/list) untuk pencarian dan [PDF.js](https://mozilla.github.io/pdf.js/) untuk pembaca | Patuhi [aturan pemutar](https://developers.google.com/youtube/terms/required-minimum-functionality), hindari overlay. Uji play yang ditolak browser, video tak dapat di-embed, pembatasan lintas asal PDF dan dokumen pindai. Jika kontrol eksternal menghalangi akses penuh, catat batas atau uji media berizin sendiri |
| 05 | Pisahkan bantuan menulis lokal dari model chat. Mulai dari kandidat tetap, lalu kamus dan prediksi kata sebelum pelengkapan kalimat | Uji beban inferensi bersamaan dengan gaze. Bila terlalu berat, kurangi panjang konteks atau nonaktifkan lanjutan kalimat. Jangan otomatis mengalihkan draf ke layanan eksternal |

Belum ada pemilihan hosting, provider, basis data, versi dependensi atau layanan berbayar. Peta folder di atas hanya rancangan.
