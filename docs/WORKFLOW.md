# Dari masalah pengguna ke bukti

**Epic** menyatakan hasil bagi pengguna. **Feature** mengelompokkan kemampuan dalam satu domain. **Story** mendeskripsikan satu perilaku yang dapat diperiksa. **Task** adalah langkah kecil di dalam story. Contoh E1 → F01 pemilihan → S01 satu gestur menghasilkan satu pilihan → periksa tatapan yang ditahan.

## Satu fitur aktif

**Batas pekerjaan aktif Vision AI (WIP = 1).** Maksimal satu fitur dalam pengerjaan, dengan satu story aktif pada satu waktu. In Progress dan In Review sama-sama dihitung aktif. Backlog dan Ready boleh berisi banyak rencana.

1. **Mulai atau lanjutkan.** Baca [PROGRESS](../PROGRESS.md). Jika ada pekerjaan aktif, lanjutkan dari langkah terakhir. Jika kosong, ambil satu story Ready sesuai prioritas dan mandat. Catat ID, tautan spec, tujuan fitur dan status sebelum mengubah kode.
2. **Kerjakan satu perilaku.** UI, logika, tes dan dokumentasi boleh berubah bersama untuk memenuhi satu kriteria perilaku yang utuh. Catat ide fitur lain di backlog. Pisahkan perubahan independen agar masing-masing dapat ditinjau, diuji dan dibatalkan sendiri.
3. **Tutup story.** Periksa [Definition of Done](#definition-of-done). Jika review menemukan kegagalan, perbaiki story yang sama. Setelah Done, lanjutkan story berikutnya dalam fitur yang sama selama masih dalam mandat.
4. **Tutup fitur.** Pastikan seluruh story dalam cakupan fitur yang disepakati sudah Done. Verifikasi alur fitur secara terintegrasi, termasuk kegagalan dan pemulihan yang relevan. Tautkan bukti, catat keterbatasan dan perbarui memo. Baru kemudian ambil fitur lain. Pisahkan rilis per fitur jika rilis diizinkan. Done tidak memberikan izin publikasi.

**Jika terhambat**, catat penyebab, bukti terakhir dan langkah untuk melanjutkan. Fitur tetap aktif. Bila penggagas mengubah prioritas, tandai pekerjaan lama Ditunda beserta titik lanjutnya sebelum mengaktifkan pengganti. Pekerjaan tertunda tidak dihitung Done.

Saat status berubah atau sesi berakhir, ikuti [serah terima sesi](../AGENTS.md#serah-terima-sesi).

## Alur kerja

| Status | Syarat untuk maju |
|---|---|
| Backlog | Tulis siapa, tujuan, kendala, ketergantungan dan hal yang sengaja dikecualikan. |
| Ready | Tinjau kebutuhan pengguna, batas modul, risiko dan kriteria penerimaan. Setiap kriteria harus bisa gagal. Status ini tidak memberi izin implementasi. |
| In Progress | Setelah ada mandat, [cek solusi yang tersedia](REUSE.md) untuk perilaku aktif. Uji dahulu, ubah seperlunya, catat keputusan yang mengubah kontrak. |
| In Review | Cocokkan perubahan dengan spec, tinjau data yang keluar dan periksa bukti untuk level yang berlaku. Bedakan simulasi dari perangkat nyata. |
| Done | Kriteria terpenuhi dengan bukti sesuai lingkup, perubahan ditinjau dan terintegrasi. Perbarui progres serta batas klaim. Jika pengujian wajib tertunda, tetap di review. |

Gunakan [template](../specs/TEMPLATE.md) di `specs/<domain>/Fnn-<fitur>/Snn-<perilaku>.md`. Pertahankan jalur dokumen. Status story dicatat di PROGRESS. Simpan keputusan lintas modul di ARCHITECTURE dengan status, alasan, alternatif, konsekuensi dan pemicu revisi.

## Definition of Ready

Sebelum memindahkan story dari Backlog ke Ready, pastikan tujuan pengguna, cakupan, pengecualian, pemilik modul, dependensi, kondisi gagal, kriteria yang dapat diuji dan metode verifikasi sudah jelas. Catat hal yang sengaja ditunda agar tidak dianggap sebagai hasil. Status tetap di [PROGRESS](../PROGRESS.md).

## Pemeriksaan sesuai pekerjaan

Gunakan ID lengkap seperti E1/F01/S01 dalam rujukan lintas dokumen. Satu perubahan kecil boleh memakai catatan singkat di spesifikasi yang sudah ada. Buat rencana terpisah bila urutan migrasi, risiko atau ketergantungan antarmodul perlu ditelusuri.

### Lima level pengujian development

Sebelum implementasi, kaitkan setiap kriteria dengan risiko, hasil yang diharapkan dan level yang relevan. Uji perilaku terdampak dan regresi terkait. Perluas cakupan jika kontrak bersama berubah. Tidak ada kuota tes atau kewajiban menjalankan kelima level untuk setiap perubahan.

Gunakan kembali bukti jika perilaku, dependensi dan kondisi yang diuji masih setara. Tautkan bukti sebelumnya dan jelaskan mengapa masih berlaku. Jika perubahan memengaruhi hasil atau pengalaman pengguna, uji ulang bagian itu. Persetujuan lama tidak mencakup interaksi baru.

| Level | Kapan digunakan | Bukti yang dicari |
|---|---|---|
| L1 · Code health | Perubahan kode | Jalankan pemeriksaan yang tersedia dan relevan seperti lint, tipe, batas impor dan build. Hasilnya terbatas pada pemeriksaan teknis tersebut. |
| L2 · Perilaku | Aturan fitur, perbaikan bug dan refaktor | Periksa keadaan akhir dan efek yang tidak boleh terjadi. Untuk bug, ulangi reproduksi yang sama sebelum dan sesudah perbaikan serta cek regresi terkait. Untuk refaktor, bandingkan masukan yang sama. |
| L3 · Integrasi | Perubahan pada hubungan antarmodul, model, perangkat atau layanan | Periksa data yang benar-benar diterima, kegagalan, pembatalan dan respons terlambat. Nyatakan komponen pengganti. Klaim integrasi nyata memerlukan perangkat atau layanan sebenarnya sesuai izin. |
| L4 · End-to-end | Alur pengguna baru atau berubah | Jalankan tugas di aplikasi dari titik masuk hingga hasil terlihat. Uji jalur utama dan kegagalan paling berisiko beserta pemulihannya. Catat perangkat dan metode input. Uji mouse atau simulasi tidak membuktikan kendali webcam. |
| L5 · Human UAT | Sebelum menutup fitur yang mengubah pengalaman pengguna | Pemilik produk mencoba alur pada aplikasi dan menilai kesesuaian, kejelasan serta kenyamanan. Catat keputusan aktual dan temuan. Jika perlu perbaikan, uji ulang alur tersebut. Agent tidak dapat mewakili persetujuan pengguna. |

**Pelaporan singkat.** Di spec aktif, tulis hasil yang terbukti, yang gagal dan yang belum diuji beserta alasannya. Sertakan kondisi dan bukti secukupnya untuk mengulang pemeriksaan. Jumlah tes hanya informasi tambahan. Klaim kelancaran perlu ukuran yang relevan, misalnya latensi input hingga respons layar pada perangkat sasaran dan perbandingan dengan target yang ditentukan sebelumnya.

**Batas lingkup.** Simulasi logika E1/F01/S01 cukup dengan L1–L2. Fitur kendali tatapan yang digunakan langsung memerlukan pengujian integrasi kamera, perjalanan dengan webcam dan penerimaan manusia. Jika penerimaan masih tertunda, fitur tetap In Review. Untuk dokumentasi saja, periksa rujukan dan konsistensi isi.

[Evaluasi ilmiah](../Riset/README.md) dilakukan terpisah saat menilai manfaat bagi target pengguna. Catat sumber data, pembanding, pemisahan kalibrasi atau pelatihan dari uji, unit independen dan batas generalisasi di Riset. Evaluasi ini tidak menjadi syarat tambahan untuk menutup pekerjaan development.

## Definition of Done

1. Cocokkan perubahan dengan tujuan dan hal yang dikecualikan. Periksa risiko kehilangan data, tindakan tanpa izin dan pengguna terjebak terlebih dahulu.
2. Telusuri perubahan kontrak ke semua pemanggil. Periksa penamaan, format dan urutan deklarasi sesuai [standar pengembangan](CODING_STANDARDS.md). Untuk perubahan UI, periksa [class semantik, token tema dan penggunaan style inline](CODING_STANDARDS.md#deklarasi-dan-styling). Kaitkan temuan dengan lokasi, kondisi pemicu, dampak dan cara menguji ulang.
3. Cocokkan tiap kriteria dengan bukti aktual. Perbarui dokumen pemilik bersama perubahan. Laporkan sisa risiko dan pengujian yang belum dilakukan. Jangan menandai pemeriksaan yang dilewati sebagai lulus.
4. Nyatakan Done setelah kriteria dan pemeriksaan wajib sesuai lingkup lulus, perubahan terintegrasi, temuan penghambat terselesaikan dan status diperbarui. Jika bukti wajib belum tersedia, catat penghambat di In Review.

**Contoh batas Done.** [E1/F01/S01](../specs/interaction/F01-selection/S01-single-selection.md) dapat selesai dengan simulasi bila semua kriteria simulasi terbukti. Epic E1 masih memerlukan uji webcam. Untuk [E2/F02/S01](../specs/keyboard/F02-writing-assist/S01-review-suggestion.md), kandidat tetap dapat membuktikan perilaku panel. Kualitas prediksi memerlukan pengujian tersendiri.

## Catatan pengujian dan tindak lanjut

- Untuk hasil pengujian, catat input, perangkat, versi, harapan, observasi dan sumber bukti. Pengujian dengan mouse tidak membuktikan akses melalui mata.
- Saat menutup epic pengembangan, periksa alur produk, masalah yang tersisa dan bukti sesuai lingkup. Simpan hasil teknis yang relevan di spec. Analisis per peserta dan penulisan paper dilakukan pada tahap penelitian berikutnya.
- Untuk bug, catat langkah reproduksi, harapan, aktual, konteks dan dampaknya. Dahulukan risiko privasi, tindakan tanpa izin atau pengguna terjebak, lalu tugas gagal, kemudian masalah tampilan. Tambahkan uji regresi.
