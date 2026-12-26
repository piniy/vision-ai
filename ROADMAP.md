# Roadmap Vision AI

## Tahap pengembangan dan evaluasi

### Fase persiapan dalam E0

| Fase | Fokus | Hasil |
|---|---|---|
| 00 | Inisialisasi proyek | Struktur dokumen dan aturan kerja |
| 01 | Definisi produk | B1–B3 menetapkan pengguna, tugas pertama dan aturan interaksi |
| 02 | [UI/UX dan desain visual](docs/PREDEVELOPMENT.md#fase-02) | D1–D9 mencakup arah visual, sistem desain dan prototipe per fitur |
| 03 | [Persiapan teknis](docs/PREDEVELOPMENT.md#b-sebelum-coding-pertama) | B4–B6 menetapkan kriteria, kontrak dan kesiapan simulasi pertama |

Target [platform web hybrid](ARCHITECTURE.md#platform-web-hybrid) dimulai dengan pengembangan lokal pada laptop. Akses lewat HP menjadi tujuan tambahan. Uji HP tidak menghalangi simulasi atau uji laptop pertama. Sebelum rilis daring, periksa isolasi pengguna, batas data dan pemulihan koneksi.

Setelah simulasi kendali E1, siapkan pengujian masukan webcam secara terpisah. Tunda wireframe dan prototipe visual. Catat kebutuhan UI di Markdown dan tinjau saat mengembangkan fitur terkait.

### Epic dan bukti

| Epic | Hasil yang diinginkan | Bukti untuk melanjutkan |
|---|---|---|
| E0 · Konsep | Satu tugas dan aturan kendali disepakati | [Tinjauan awal](docs/PREDEVELOPMENT.md) dan satu story siap |
| E1 · Kendali | Memilih, membatalkan, beristirahat dan pulih | [E1/F01/S01](specs/interaction/F01-selection/S01-single-selection.md) dalam simulasi, kemudian uji terpisah dengan webcam termasuk membaca bebas |
| E2 · Menulis | Susun dan koreksi pertanyaan secara manual, lalu coba [bantuan menulis](docs/WRITING_ASSIST.md) | [E2/F02/S01](specs/keyboard/F02-writing-assist/S01-review-suggestion.md) dengan kandidat tetap. Periksa apakah saran bisa diabaikan, diterima dan diurungkan tanpa mengirim pesan |
| E3 · Penjelasan AI | Bangun fondasi chat dalam satu sesi aktif sebelum menambahkan alat pencarian | [Tugas pertama](docs/PRODUCT.md#b2--tugas-pertama) mencakup tinjau, kirim, baca, Tanya lagi dan pemulihan saat jawaban gagal. Bedakan simulasi dari respons AI nyata |
| E4 · Alat pencarian dan konten | Tambahkan pencarian video beserta pemutarnya, PDF + Chat dan pencarian web dengan persetujuan, satu per satu | Periksa persetujuan, pembatalan, argumen salah, kegagalan pemuatan dan kembali ke hasil yang sama. Bandingkan tugas dengan dan tanpa asisten pencarian pada pengaturan keyboard yang sama |
| E5 · Evaluasi ilmiah dan paper | Setelah alur produk siap, nilai manfaat dan keterbatasan sesuai [rencana riset](Riset/README.md) | Bukti per peserta dan kondisi, termasuk kegagalan dan bantuan. Tulis naskah berdasarkan hasil aktual |

E1–E4 berfokus pada software. Selama pengembangan, uji kebutuhan teknis saat muncul dan ikuti [aturan pemilihan solusi](docs/REUSE.md). E5 tidak menghalangi penyelesaian fitur. Urutan ini belum menjadi jadwal lomba.

## Future Development

Semua usulan di bawah bersifat opsional dan berada di luar kriteria keberhasilan MVP awal. Tinjau kembali setelah pengguna mencoba fitur terkait.

### Kendali mata dan kenyamanan

| Usulan | Kapan perlu ditinjau |
|---|---|
| **Istirahat manual** untuk menonaktifkan perintah sementara | Pengguna masih terlihat kamera dan sering memicu perintah saat mengalihkan perhatian. |
| **Audio Minimal atau Silent** untuk mengurangi atau mematikan bunyi gestur | Bunyi berulang mengganggu konsentrasi atau terasa melelahkan saat mengetik. |

### Keyboard dan percakapan

| Usulan | Kapan perlu ditinjau |
|---|---|
| **Tanda baca dan simbol** pada keyboard | Pengguna kesulitan menyampaikan maksud dengan huruf, spasi dan angka saja. |
| **Rekomendasi video atau PDF** atas inisiatif AI | Pengguna sering meminta sumber tambahan setelah membaca jawaban. Periksa apakah tawaran tersebut membantu atau mengganggu percakapan. |

### Pemutaran video

| Usulan | Kapan perlu ditinjau |
|---|---|
| **Jeda video otomatis** saat pelacakan terputus cukup lama. Pemutaran dilanjutkan atas perintah pengguna. | Pengguna sering melewatkan isi video saat meninggalkan perangkat. Tiga detik dapat dicoba sebagai ambang awal. |
