# Bantuan menulis dengan tatapan

**E2 · Usulan desain.** Pengguna dapat mengetik dengan tiga arah, memperbaiki salah ketik dan menyelesaikan kalimat tanpa kehilangan kendali atas ucapannya. Berlaku untuk draf chat dan kueri pencarian. Semua contoh di bawah adalah ilustrasi, belum ada model yang dijalankan.

## Apa yang dibantu?

| Kebutuhan | Draf asli | Pratinjau perubahan | Draf setelah memilih Pakai |
|---|---|---|---|
| Koreksi ejaan | `fase bulna` | Ganti “bulna” dengan “bulan” | `fase bulan` |
| Lengkapi kata | `foto` | Tambah “sintesis” | `fotosintesis` |
| Prediksi kata berikut | `fase ` | Tambah “bulan” | `fase bulan` |
| Lanjutkan kalimat | `aku ingin tahu` | Tambah “ mengapa bulan berubah bentuk” | `aku ingin tahu mengapa bulan berubah bentuk` |

Usulan awal membatasi koreksi pada kata terakhir dan pelengkapan pada akhir draf. Pertahankan semua teks di luar bagian yang ditandai. Tampilkan hasil lengkap sebelum diterima, termasuk batas kata. Jangan memasukkan spasi tambahan setelah kata atau mengubah tulisan saat pengguna memilih spasi.

**Koreksi otomatis atau saran?** Mulai dengan deteksi salah ketik otomatis dan penggantian atas pilihan pengguna. Contohnya, “bisa” dan “biasa” sama-sama dapat disengaja. Nama, singkatan, campuran bahasa dan kata negasi layak masuk kasus uji. Penggantian otomatis setelah spasi merupakan alternatif yang perlu diuji terpisah jika pengguna menginginkannya. Jangan mengaktifkannya secara bawaan.

## Keputusan desain sementara

**Penggagas memilih Desain A sebagai tampilan utama.** Pengguna bisa memeriksa satu saran sebelum memutuskan apakah perlu membuka panel. Desain B tetap menjadi pembanding untuk menilai gangguan visual. Keduanya belum diuji dengan pengguna.

| Rancangan | Saat mengetik | Hal yang perlu diamati |
|---|---|---|
| A · Satu pratinjau tetap | Satu baris berlabel Saran dekat draf di zona netral. Tidak perlu menolak untuk lanjut mengetik | Apakah pengguna bisa melihat manfaat sebelum membuka panel? Apakah pergantian teks mengganggu konsentrasi? |
| B · Saran saat diminta | Draf terlihat sendiri. Kandidat baru ditampilkan ketika pengguna membuka panel | Apakah layar lebih tenang? Berapa kali pengguna membuka panel tanpa menemukan saran yang berguna? |

**Batas Desain B.** Misalnya pengguna mengetik “bela” untuk menulis “belajar”. Indikator “Saran tersedia” bisa memberi tahu bahwa ada kandidat, tetapi “belakang” juga cocok dengan awalan itu. Pengguna baru bisa menilai kecocokan setelah membuka panel. Jika memilih B untuk mengurangi gangguan, pengguna bisa terus mengetik tanpa memeriksa saran. Membuka lalu membatalkan panel menghabiskan dua gestur tambahan.

**Aturan Desain A.** Jika pratinjau menampilkan “belakang”, pengguna cukup mengetik huruf J. Saran lama gugur dan huruf J tetap masuk. Jika pratinjau menampilkan “belajar”, pengguna dapat membuka panel dan memilih Pakai. Jangan mengubah tata letak huruf mengikuti prediksi.

## Contoh layar A

~~~text
MENGETIK                         ↑ J–R

  ← A–I                     fase bul│                     S–␠ →
                    Saran kata · fase bulan
                     Atas lama untuk opsi
~~~

Baris saran bersifat pasif. Draf dan pratinjau berada di zona baca tengah. Gunakan label “Draf” dan “Saran” serta garis bawah pada bagian yang berubah. Sisakan ruang tetap agar sasaran tidak bergeser. Bila lanjutan terlalu panjang, tawarkan potongan yang lebih pendek dan utuh. Jangan menyembunyikan akhir teks yang akan disisipkan.

~~~text
OPSI TULIS                       ↑ Batal

  ← Pakai                  Draf   fase bul             Urungkan →
                           Hasil  fase bulan
                     Atas lama untuk menu
~~~

**Aturan panel yang diusulkan untuk A dan B**

1. Saat di akar huruf dengan bantuan aktif, atas biasa tetap memilih J–R. Atas panjang lalu kembali netral membuka Opsi tulis. Gestur pembuka tidak memilih apa pun di panel. Di dalam kelompok huruf atau ketika bantuan dimatikan, aturan [menu global](INTERACTION.md) tetap berlaku.
2. Bekukan draf, kandidat dan posisi tombol ketika panel terbuka. Tunggu gestur baru. Kiri **Pakai** menerapkan tepat satu perubahan. Atas biasa **Batal** menutup panel tanpa mengedit. Kanan **Urungkan** memulihkan keadaan sebelum perubahan terakhir. Ketiganya kembali ke akar keyboard.
3. Urungkan bekerja per perubahan. Satu saran yang menambahkan lima kata dapat dibatalkan sekaligus. Bila sesudahnya pengguna mengetik huruf lain, urungkan huruf itu dahulu. Tampilkan apa yang akan diurungkan. Jika tidak ada riwayat atau kandidat, tandai opsi terkait tidak tersedia dan pertahankan posisinya. Batal tetap aktif.
4. Atas panjang di panel membuka menu global. Dari sana Istirahat tetap tersedia dan Kembali menuju komposer di akar. Lanjutkan dari istirahat ke keyboard dengan panel tertutup. Jika sinyal hilang, buang progres pilihan dan kandidat, pertahankan draf, ikuti pemulihan standar. Tidak ada penerimaan saat pelacakan kembali.
5. Usulan pengaturan melalui komposer → Sunting → Lainnya → Bantuan tulis dengan pilihan Pratinjau, Saat diminta, Mati. Pertahankan akses pemulihan dan kembali seperti dijabarkan di [interaksi](INTERACTION.md). Perubahan mode tidak mengubah draf.

Panel ini menambah satu gestur panjang menuju menu global dari akar. Jika memperlambat istirahat atau pengguna sulit menahan arah, uji akses lewat komposer dengan pemindaian bergiliran sebelum menetapkan pintasan. Jangan mewajibkan arah bawah atau kedipan.

## Contoh biaya interaksi

Target “fase bulan” berisi sepuluh karakter. Tiga pilihan per karakter menghasilkan 30 pilihan manual. Jika setelah “fase ” muncul “bulan”, pengguna sudah melakukan 15 pilihan. Membuka panel dan menerima menambah dua gestur, sehingga totalnya 17. Jika pengguna membatalkan lalu mengetik sisanya sendiri, totalnya 32. Mengabaikan pratinjau tanpa membuka panel tetap 30.

Hitungan tersebut mengecualikan tinjau dan kirim yang sama pada semua jalur. Satu gestur panjang dihitung satu kali, tetapi waktunya bisa lebih lama. Ini contoh aritmetika, bukan pengukuran kecepatan. Lihat [rencana perbandingan](../Riset/README.md).

## Urutan eksplorasi model

1. Uji alur dengan kandidat yang sudah ditentukan agar bisa memisahkan masalah interaksi dari kesalahan prediksi.
2. Bandingkan kamus Indonesia berbobot frekuensi untuk awalan dan koreksi ejaan dengan model n-gram lokal untuk kata berikutnya. Periksa asal dan izin data sebelum digunakan.
3. Evaluasi model bahasa ringan untuk lanjutan kalimat bila pengguna membutuhkan frasa bebas. Periksa kualitas makna, latensi dan gangguan terhadap pelacakan mata pada laptop sasaran. Saat tidak ada saran yang layak, biarkan kosong.

Kontrak data ada di [arsitektur](../ARCHITECTURE.md). [Spesifikasi pertama](../specs/keyboard/F02-writing-assist/S01-review-suggestion.md) menguji pilihan dan pembatalan sebelum memilih model.
