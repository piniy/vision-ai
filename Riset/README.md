# Vision AI · Ringkasan riset aktif

**Prioritas saat development.** Bangun dan verifikasi software sesuai spesifikasi. Gunakan sumber di sini saat membantu keputusan teknis. Pertanyaan dan perbandingan ilmiah di bawah merupakan rencana untuk [E5](../ROADMAP.md). Penulisan paper dilakukan setelah alur produk siap. Izin dan perlindungan peserta berlaku sejak pengumpulan data pertama.

**Fase E0.** Sasaran penggagas adalah akses informasi lewat tatapan, keyboard ternary, AI, video dan PDF. Usulan fokus awal adalah menyelesaikan satu tugas pada laptop dengan webcam RGB. [Brief produk](../docs/PRODUCT.md) memuat batas dan pengguna. [Tinjauan sumber](01-Catatan/Sumber.md) memuat kandidat model dan perangkat.

## Pertanyaan

Dapatkah pengguna dengan hambatan motorik dan komunikasi menemukan satu sumber yang sesuai, mengendalikannya dan kembali ke hasil tanpa bantuan tangan setelah penyiapan? Apakah penambahan saran AI mengurangi jumlah pilihan tanpa menambah kegagalan atau tindakan tidak disengaja?

Kontribusi yang hendak diuji adalah pengendalian pencarian hingga konsumsi informasi melalui tiga pilihan yang konsisten, termasuk biaya untuk mengoreksi AI dan kemampuan membaca tanpa memicu perintah. Kebutuhan pengguna dan kebaruan kombinasi ini belum dibuktikan.

## Urutan pembuktian yang diusulkan

| Pertanyaan | Pembanding dan unit | Ukuran dan keputusan |
|---|---|---|
| Apakah pemilihan aman secara logika? | Urutan sintetis [E1/F01/S01](../specs/interaction/F01-selection/S01-single-selection.md) terhadap keluaran yang diharapkan | Semua kasus harus sesuai. Jika ada pemilihan ganda, revisi aturan sebelum uji kamera |
| Model mana yang layak? | WebEyeTrack dan landmark terkalibrasi pada target arah, kondisi cahaya dan posisi kepala yang sebanding. Satu percobaan per instruksi | Pilihan benar per seluruh percobaan, tidak terbaca, waktu sampai aksi, aktivasi per menit membaca, latensi dan beban perangkat. Jika gagal saat membaca, tinjau aturan aktivasi sebelum melatih ulang |
| Apakah ternary membantu? | Kelompok tiga dibanding pembagian dua pada frasa setara, tanpa saran, latihan seimbang | Waktu per frasa, pilihan per karakter akhir, koreksi, kenyamanan dan kegagalan. Jika arah ketiga sulit, pertahankan alternatif dua arah |
| Apakah saran keyboard membantu? | Bandingkan manual, [pratinjau tetap dan saran saat diminta](../docs/WRITING_ASSIST.md) tanpa asisten pencarian | Waktu sampai draf sesuai maksud, jumlah gestur, kesalahan akhir, urungkan, kelelahan dan persentase tugas selesai |
| Apakah asisten pencarian membantu? | Tugas sepadan dengan dan tanpa asisten, pengaturan keyboard dan sumber sama, urutan diimbangi per peserta | Selesai mandiri per semua percobaan, jumlah pilihan termasuk revisi, waktu, salah sumber, bantuan dan kelelahan. Pertahankan jalur manual jika AI menambah beban |

### Memisahkan manfaat saran dari biaya memilih

Mulai dengan kandidat tetap yang sama untuk kedua antarmuka bantuan. Imbangi urutan kondisi per peserta dan gunakan frasa sepadan. Sertakan kandidat benar, keliru tetapi masuk akal, dan kosong. Bedakan menyalin teks sasaran dengan menulis permintaan bebas. Untuk tugas bebas, minta pengguna menilai apakah makna akhir sesuai maksudnya. Sertakan negasi seperti “tidak” yang mengubah arti bila hilang.

Ukur dari gestur pertama hingga draf siap ditinjau, termasuk membaca, membatalkan dan mengurungkan. Laporkan perubahan makna yang tidak dikehendaki serta waktu menuju Istirahat. Jangan memilih desain hanya karena tingkat penerimaan tinggi. Jika pilihan berkurang tetapi waktu, beban atau kesalahan memburuk, tinjau kembali posisi dan cara membuka saran. Setelah desain dipilih, baru bandingkan keluaran model pada antarmuka yang sama.

**Percobaan pertama setelah izin pengembangan** adalah E1/F01/S01. Sebelum itu, lakukan penelusuran di atas kertas dari salah pilih sampai berhasil kembali. Jangan menafsirkan keberhasilan simulasi sebagai keberhasilan pengguna.

Untuk uji tugas, tetapkan sumber sasaran, batas waktu, posisi akhir dan aturan bantuan sebelum sesi. Contoh video mengharuskan memilih video target, memutar, menjeda dan kembali. Catat bantuan awal izin kamera secara terpisah. Pertahankan percobaan gagal, terhenti dan tanpa prediksi di penyebut. Pisahkan kalibrasi dari evaluasi, kelompokkan hasil per peserta dan sesi. Jika melatih model, pisahkan peserta latih dan uji untuk klaim pengguna baru. Ukuran sampel, ambang toleransi dan kriteria partisipasi belum ditetapkan.

| ID samaran | Sesi dan kondisi | Tugas | Selesai mandiri | Waktu (s) | Pilihan | Salah aktif | Bantuan | Alasan berhenti |
|---|---|---|---|---|---|---|---|---|

## Izin, status dan penyimpanan

Pedoman resmi, edisi AISEEF, tenggat dan format belum dikonfirmasi. Sebelum merekrut peserta, verifikasi ketentuan etik, persetujuan yang dapat diakses, izin wali bila berlaku, hak berhenti, waktu istirahat dan retensi minimum. Jangan menyimpan rekaman wajah secara default.

Belum ada pengujian Vision AI. [Hasil](01-Catatan/Hasil.md) hanya untuk observasi sesungguhnya dengan jenis bukti. Gunakan 02-Bukti untuk rujukan bukti berizin, 03-Analisis untuk perhitungan, 04-Publikasi untuk materi eksternal dan Contoh untuk ilustrasi.
