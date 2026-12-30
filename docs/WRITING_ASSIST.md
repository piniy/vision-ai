# Bantuan menulis dengan tatapan

> **Prototipe menyimpang dari Mekanisme A sejak 29 Desember 2026.** Kode memakai satu lirikan per huruf dan [tiga kandidat kata](../specs/keyboard/F02-writing-assist/S02-core-flow.md). Rancangan di bawah dipertahankan sampai pemilik produk memilih salah satunya.

**E2 · Rancangan interaksi.** Pengguna dapat mengetik dengan tiga arah, memperbaiki salah ketik dan menyelesaikan kalimat tanpa kehilangan kendali atas ucapannya. Berlaku untuk draf chat dan kueri pencarian. Semua contoh di bawah adalah ilustrasi, belum ada model yang dijalankan.

## Apa yang dibantu?

| Kebutuhan | Draf asli | Pratinjau perubahan | Draf setelah memilih Pakai |
|---|---|---|---|
| Koreksi ejaan | `fase bulna` | Ganti “bulna” dengan “bulan” | `fase bulan` |
| Lengkapi kata | `foto` | Tambah “sintesis” | `fotosintesis` |
| Prediksi kata berikut | `fase ` | Tambah “bulan” | `fase bulan` |
| Lanjutkan kalimat | `aku ingin tahu` | Tambah “ mengapa bulan berubah bentuk” | `aku ingin tahu mengapa bulan berubah bentuk` |

Usulan awal membatasi koreksi pada kata terakhir dan pelengkapan pada akhir draf. Pertahankan semua teks di luar bagian yang ditandai. Tampilkan hasil lengkap sebelum diterima, termasuk batas kata. Jangan memasukkan spasi tambahan setelah kata atau mengubah tulisan saat pengguna memilih spasi.

**Koreksi otomatis atau saran?** Mulai dengan deteksi salah ketik otomatis dan penggantian atas pilihan pengguna. Contohnya, “bisa” dan “biasa” sama-sama dapat disengaja. Nama, singkatan, campuran bahasa dan kata negasi layak masuk kasus uji. Penggantian otomatis setelah spasi merupakan alternatif yang perlu diuji terpisah jika pengguna menginginkannya. Jangan mengaktifkannya secara bawaan.

## Keputusan · Mekanisme A

Tampilkan paling banyak satu saran pasif dekat draf. Saat draf kosong, jangan tampilkan templat. Mulai dari pelengkapan kata. Koreksi ejaan, kata berikutnya dan lanjutan kalimat memakai panel yang sama saat tersedia. Satu-satunya jalur menerima saran adalah Hold Up → kembali netral → kiri (Pakai). Pengguna dapat mengabaikan saran tanpa gestur tambahan.
**Topik sebelumnya.** Saat bantuan aktif dan kolom pencarian alat baru masih kosong, tampilkan satu pratinjau berlabel Topik sebelumnya bila tersedia dan muat utuh. Pakai mengisi draf sekali dan dapat diurungkan. Mengetik langsung membuang saran tanpa kehilangan huruf pertama. Jangan munculkan kembali setelah hapus atau urungkan. Tinjau dan Kirim tetap terpisah.


Pertimbangkan kecocokan prediksi dan penghematan gestur terhadap waktu membaca, risiko salah pilih dan biaya koreksi. Kosongkan pratinjau bila manfaatnya meragukan. Ambang belum ditetapkan dan perlu diuji.

**Contoh untuk draf “bela”.** Jika pratinjau menampilkan “belakang”, pengguna cukup mengetik huruf J. Saran lama gugur dan huruf J tetap masuk. Jika pratinjau menampilkan “belajar”, pengguna dapat membuka panel dan memilih Pakai. Jangan mengubah tata letak huruf mengikuti prediksi.

## Keyboard floating dan saran hybrid

Tiga pilihan mengambang mengelilingi draf di tengah. “Panel” Opsi tulis berarti ketiga label berganti di tempat tanpa membuka wadah baru.

**Adaptive Focus.** Saat keyboard muncul, percakapan di belakangnya berangsur kabur dan meredup hingga tidak terlihat. Percakapan tetap tersembunyi selama mengetik dan meninjau saran. Saat keyboard ditutup, balikkan transisi secara halus hingga percakapan terlihat jelas kembali tanpa berpindah halaman. Pertahankan sesi dan draf saat pengguna kembali ke chat. Utamakan pesan singkat. Gunakan draf satu sampai tiga paragraf sebagai contoh untuk memeriksa tata letak, tanpa memotong teks atau membatasi jumlah paragraf. Penyuntingan dokumen panjang di luar prioritas MVP.

- Pelengkapan kata, kata berikut dan lanjutan kalimat muncul setelah kursor dengan bobot lebih ringan dan garis bawah. Koreksi muncul di bawah draf berlabel “Koreksi” dengan pengganti digarisbawahi.
- Di akar keyboard, selama saran bisa dibuka, tampilkan petunjuk pasif di bawah pratinjau. Usulan **Tahan ↑ untuk membuka saran**. Teks ringan tetap terbaca, tanpa kotak, batas waktu atau sasaran keempat.
- Saat ambang panjang tercapai, usulan petunjuk berubah menjadi “Kembali ke tengah untuk membuka saran”. Sembunyikan petunjuk ketika saran gugur, fungsi atas berubah, Opsi tulis terbuka atau kendali dijeda. Jaga posisi ketiga pilihan.

## Contoh layar A

~~~text
MENGETIK                         ↑ J–R

  ← A–I                     fase bul│an                   S–␠ →
                  Tahan ↑ untuk membuka saran

~~~

Dalam sketsa, “an” setelah kursor masih berupa prediksi pasif. Draf dan pratinjau berada di zona baca tengah. Saat meninjau, gunakan label “Draf” dan “Hasil” serta garis bawah pada bagian yang berubah. Sisakan ruang tetap agar sasaran tidak bergeser. Bila lanjutan terlalu panjang, tawarkan potongan yang lebih pendek dan utuh. Jangan menyembunyikan akhir teks yang akan disisipkan.

~~~text
OPSI TULIS                       ↑ Batal

  ← Pakai                  Draf   fase bul             Urungkan →
                           Hasil  fase bulan
                     Atas lama untuk menu
~~~

**Aturan panel Mekanisme A**

1. Saat di akar huruf dengan bantuan aktif, atas biasa tetap memilih J–R. Atas panjang lalu kembali netral membuka Opsi tulis. Gestur pembuka tidak memilih apa pun di panel. Di dalam kelompok huruf atau ketika bantuan dimatikan, aturan [menu global](INTERACTION.md) tetap berlaku.
2. Bekukan draf, kandidat dan posisi tombol ketika panel terbuka. Tunggu gestur baru. Kiri **Pakai** menerapkan tepat satu perubahan. Atas biasa **Batal** menutup panel tanpa mengedit. Kanan **Urungkan** memulihkan keadaan sebelum perubahan terakhir. Ketiganya kembali ke akar keyboard.
3. Urungkan bekerja per perubahan. Satu saran yang menambahkan lima kata dapat dibatalkan sekaligus. Bila sesudahnya pengguna mengetik huruf lain, urungkan huruf itu dahulu. Tampilkan apa yang akan diurungkan. Jika tidak ada riwayat atau kandidat, tandai opsi terkait tidak tersedia dan pertahankan posisinya. Batal tetap aktif.
4. Atas panjang di panel membuka menu global. Kembali menuju komposer di akar. Jika sinyal hilang, buang progres pilihan dan kandidat, pertahankan draf, ikuti pemulihan standar. Tidak ada penerimaan saat pelacakan kembali.
5. Usulan pengaturan melalui komposer → Sunting → Lainnya → Bantuan tulis dengan pilihan Aktif, Kembali, Mati. Pertahankan akses pemulihan dan kembali seperti dijabarkan di [interaksi](INTERACTION.md). Mengubah pengaturan bantuan tidak mengubah draf.

Panel ini menambah satu gestur panjang menuju menu global dari akar. Jika pengguna sulit menahan arah, uji akses lewat komposer dengan pemindaian bergiliran sebelum menetapkan pintasan. Jangan mewajibkan arah bawah atau kedipan.

## Contoh biaya interaksi

Target “fase bulan” berisi sepuluh karakter. Tiga pilihan per karakter menghasilkan 30 pilihan manual. Jika setelah “fase ” muncul “bulan”, pengguna sudah melakukan 15 pilihan. Membuka panel dan menerima menambah dua gestur, sehingga totalnya 17. Jika pengguna membatalkan lalu mengetik sisanya sendiri, totalnya 32. Mengabaikan pratinjau tanpa membuka panel tetap 30.

Hitungan tersebut mengecualikan tinjau dan kirim yang sama pada semua jalur. Satu gestur panjang dihitung satu kali, tetapi waktunya bisa lebih lama. Ini contoh aritmetika, bukan pengukuran kecepatan. Lihat [rencana perbandingan](../Riset/README.md).

## Urutan eksplorasi model

1. Uji alur dengan kandidat yang sudah ditentukan agar bisa memisahkan masalah interaksi dari kesalahan prediksi.
2. Bandingkan kamus Indonesia berbobot frekuensi untuk awalan dan koreksi ejaan dengan model n-gram lokal untuk kata berikutnya. Periksa asal dan izin data sebelum digunakan.
3. Evaluasi model bahasa ringan untuk lanjutan kalimat bila pengguna membutuhkan frasa bebas. Periksa kualitas makna, latensi dan gangguan terhadap pelacakan mata pada laptop sasaran. Saat tidak ada saran yang layak, biarkan kosong.

Kontrak data ada di [arsitektur](../ARCHITECTURE.md). [Spesifikasi pertama](../specs/keyboard/F02-writing-assist/S01-review-suggestion.md) menguji pilihan dan pembatalan sebelum memilih model.
