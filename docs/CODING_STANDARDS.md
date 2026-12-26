# Standar pengembangan Vision AI

**Diadopsi untuk Vision AI pada 25 Desember 2026.** Bagian 1–3 memuat prinsip umum. Bagian 4 memperlihatkan penerapan pada produk. Bagian 5 berlaku bila TypeScript dan React dipilih. Keputusan ini mencakup standar kerja lokal. Lihat [stack MVP](../ARCHITECTURE.md#stack-mvp) untuk pilihan alat. Konfigurasi aktual menunggu implementasi.

## 1. Lingkup dan kepemilikan

| Prinsip | Yang diperiksa saat review |
|---|---|
| Satu perubahan punya satu tujuan yang dapat dijelaskan | Setiap file yang berubah mendukung tujuan, pengujian atau dokumentasinya. Pisahkan perapian yang tidak terkait. Pertahankan perubahan milik orang lain. |
| Pilih solusi sederhana untuk kebutuhan saat ini | Setiap abstraksi dan dependensi menyelesaikan masalah konkret. Tunda layanan, lapisan dan konfigurasi untuk kebutuhan spekulatif. |
| Satu pemilik untuk setiap aturan dan keadaan yang berubah | Sebutkan modul yang berhak mengubah nilai. Modul lain meminta perubahan melalui antarmuka pemilik. Hindari salinan yang harus disinkronkan manual. |
| Kelompokkan berdasarkan kemampuan | Letakkan aturan, tipe dan tes yang berubah bersama berdekatan. Pindahkan ke modul bersama bila pemakai berbagi makna dan alasan perubahan. Kemiripan bentuk saja belum cukup. |
| Jaga arah dependensi | Logika inti dapat diuji tanpa memuat layar, jaringan atau SDK vendor. Kode integrasi menerjemahkan format eksternal. Hindari impor melingkar dan akses langsung ke isi privat modul lain. |
| Batasi perubahan kontrak | Sebelum mengubah masukan, keluaran, satuan atau arti kegagalan, telusuri pemanggil dan tesnya. Untuk perubahan yang memutus kompatibilitas, catat cara migrasi dan pemulihan. |

## 2. Konsistensi kode

- **Istilah.** Gunakan satu nama untuk satu konsep di kontrak, log dan tes. Bedakan permintaan tindakan dari hasilnya. Misalnya, `requestPlayback` berarti meminta pemutaran dan `playbackStarted` berarti pemutar telah mengonfirmasinya.
- **Nama.** Pilih kata kerja untuk operasi, kata benda untuk data, dan nama yang dapat dibaca sebagai pertanyaan untuk nilai benar/salah. Cantumkan satuan pada nilai yang rentan tertukar. Hindari singkatan lokal yang belum dikenal pembaca.
- **Nilai dan komentar.** Beri nama pada ambang bermakna dan dokumentasikan asalnya. Komentar menjelaskan alasan, asumsi atau konsekuensi yang tidak tampak dari kode. Hindari menyalin aturan yang sama ke beberapa berkas.
- **Format.** Ikuti pola yang sudah berlaku di modul dan konfigurasi formatter proyek. Saat ada dua pola, tentukan satu untuk kode baru dan pisahkan migrasi massal dari perubahan fitur.
- **Keterbacaan.** Gunakan pengembalian awal bila membantu mengurangi percabangan bersarang. Di sekitar 300 baris, tinjau apakah tanggung jawab berkas masih utuh. Panjang saja tidak menggagalkan review.
- **Dependensi.** Ikuti [urutan pemilihan solusi](REUSE.md). Kunci versi aplikasi dengan mekanisme resmi ekosistemnya agar instalasi dapat diulang.

## 3. Data, kegagalan dan verifikasi

1. Validasi bentuk **dan makna** data saat melewati batas kepercayaan. Periksa hak melakukan aksi saat eksekusi. Perlakukan keluaran layanan eksternal sebagai masukan yang mungkin salah.
2. Bedakan hasil kosong, dibatalkan, kedaluwarsa dan gagal. Tentukan apa yang tetap tersimpan, apa yang terlihat oleh pengguna dan cara mencoba lagi. Abaikan respons yang sudah kehilangan konteks. Hindari mengulang operasi yang dapat menghasilkan efek ganda.
3. Simpan rahasia di lingkungan yang berwenang. Gunakan data rekaan untuk contoh dan tes. Catat jenis kejadian, kode kegagalan dan durasi seperlunya. Hindari isi permintaan pribadi, kredensial atau data mentah dalam log.
4. Uji perilaku melalui antarmuka yang dipakai pemanggil. Untuk bug, reproduksi kegagalan dan pertahankan tes regresinya. Untuk refaktor, pastikan perilaku yang dijanjikan tetap sama. Jangan melemahkan tes atau mematikan pemeriksaan hanya agar perubahan lolos.
5. Sebutkan kesalahan yang seharusnya membuat tes gagal. Jika tes tetap lulus saat perilaku itu rusak, perbaiki pemeriksaannya atau persempit nama dan klaim tes. Contohnya, tes Urungkan harus membandingkan isi draf dengan teks asli, termasuk spasi. Memeriksa keberadaan tombol hanya membuktikan tombol tersedia.

## 4. Contoh penerapan di Vision AI

| Keputusan | Contoh pemeriksaan |
|---|---|
| Interaksi mengenali gestur. Navigasi menentukan artinya sesuai layar. | Atas panjang menghasilkan satu permintaan menu. Di akar keyboard dengan bantuan aktif, navigasi membuka Opsi tulis. Di layar lain, ikuti aturan layar tersebut. |
| Navigasi memiliki draf dan revisi. Model hanya memberi kandidat. | Ketika pengguna melanjutkan “bela” menjadi “belaj”, kandidat “belakang” dari revisi sebelumnya tidak bisa diterapkan. Uji tanpa model nyata. |
| Persetujuan menulis dan mengirim merupakan dua tindakan berbeda. | Menerima teks “cari video” menghasilkan satu suntingan dan nol permintaan pencarian. |
| Akses pemulihan termasuk perilaku yang diuji. | Putuskan sinyal sebelum pilihan selesai, lalu pulihkan. Pastikan pengguna bisa melanjutkan tanpa aksi tertunda. Uji kamera terpisah dari simulasi. |

Rujuk [kontrak modul](../ARCHITECTURE.md), [interaksi](INTERACTION.md) dan [bantuan menulis](WRITING_ASSIST.md) untuk rincian produk.

## 5. Konvensi jika TypeScript dan React dipilih

| Elemen | Konvensi | Contoh |
|---|---|---|
| Folder fitur, berkas komponen dan hook | Nama berkas dan folder dalam `kebab-case`, fungsi hook berawalan `use` | `writing-assist/`, `suggestion-preview.tsx`, `useGazeTracking` |
| Berkas sumber dan tes | `kebab-case`, tes memakai akhiran `.test` | `select-gesture.ts`, `select-gesture.test.ts` |
| Komponen dan tipe | `PascalCase` | `SuggestionPreview`, `GazeSample` |
| Fungsi dan nilai | `camelCase`, satuan eksplisit | `applySuggestion`, `isTracking`, `dwellMs` |
| Tipe dan ekspor | Mode ketat, validasi nilai luar dari `unknown`, jelaskan pengecualian `any`, utamakan ekspor bernama | Ikuti pengecualian penamaan dan ekspor yang diwajibkan framework |
| Bahasa | Nama kode dalam bahasa Inggris, teks antarmuka mengikuti bahasa pengguna | `undoEdit` ditampilkan sebagai “Urungkan” |

Perintah instalasi, format, lint, tes dan build baru dicatat setelah berhasil dijalankan. [Workflow](WORKFLOW.md) menentukan bukti yang dibutuhkan untuk setiap jenis perubahan.

### Deklarasi dan styling

**TypeScript dan React**

- Gunakan `const` secara default, `let` hanya jika variabel perlu diberi nilai ulang. Hindari `var`. Utamakan deklarasi `function` untuk komponen dan fungsi utama modul, serta fungsi panah untuk callback singkat.
- Kelompokkan impor eksternal lalu lokal. Pertahankan urutan impor yang memiliki efek samping. Susun tipe, konstanta, fungsi bantu dan komponen sesuai dependensi. Hapus impor dan deklarasi yang tidak terpakai.
- Dalam komponen, kelompokkan hook, nilai turunan, penangan kejadian dan JSX sesuai alur data. Panggil hook biasa sebelum pengembalian bersyarat. Pisahkan logika domain dari tampilan bila logika itu bisa diuji sendiri.

**Tema dan class**

- Simpan nilai warna literal (hex, RGB, HSL atau OKLCH) hanya di definisi tema. Petakan variabel CSS ke class semantik. Gunakan misalnya `bg-primary text-primary-foreground` alih-alih `bg-[#2563eb] text-white` atau `bg-blue-600`. Aturan ini juga berlaku untuk border, ikon, fokus dan status interaksi.
- Gunakan skala tema untuk jarak, tipografi, radius, bayangan dan gerak. Gunakan nilai khusus hanya bila skala yang tersedia tidak memenuhi kebutuhan. Hindari `!important` tanpa alasan teknis yang jelas.
- Satukan pola berulang dalam komponen yang sudah tersedia. Pilih varian atau pemetaan status ke class untuk menghindari kondisi bertingkat di `className`. Gunakan utilitas penggabung class yang sudah ada bila membantu.
- Batasi style inline pada nilai yang dihitung saat aplikasi berjalan, misalnya persentase progres tatapan melalui variabel CSS. Atur tampilan lainnya lewat class. Sertai perubahan warna status dengan label, bentuk atau ikon yang jelas.
