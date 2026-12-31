# Lumineye · rancangan UI

31 Desember 2026, versi 2. **Arah disetujui pemilik produk pada 31 Desember 2026. Belum diterapkan di aplikasi dan belum diuji dengan webcam.** Buka [konsep](coba/index.html): tahan tombol panah = lirik, lepas = kembali ke tengah.

**Nama.** Produk bernama **Lumineye**. Fitur chat AI tetap bernama **Vision AI**. Gestur mengikuti [rancangan navigasi](../../docs/superpowers/specs/2026-12-31-navigasi-design.md). [Versi 1](konsep.html) dengan kotak besar tidak dipakai karena pemilik produk tidak menyukainya.

## Konsep: "Kecil, lalu hadir"

Tombol tepi [sudah diterapkan di aplikasi](../../specs/interaction/F01-selection/S04-small-edge-keys.md), tanpa ikon dan gerak pegas.

Tidak ada kotak di layar. Pilihan hanya tulisan kecil di tiga tepi, dan baru menjadi tombol saat dilirik. Ini mungkin karena yang dibaca adalah **arah lirikan melewati tepi layar**, bukan titik tatap pada tombol, jadi tombol tidak perlu besar agar mudah dipilih.

| Tingkat | Tampilan |
|---|---|
| Diam | Teks atau ikon kecil 20 px ke atas, tanpa bingkai |
| Dilirik | Membesar menjadi kapsul kaca, terisi warna sesuai lama tahan, cahaya muncul dari tepi, pilihan tahan ikut tampil |
| Pilihan lain | Memudar ke 12% tanpa bergerak |
| Siap | Kapsul penuh warna, berbunyi, tengah menulis "… siap, lihat ke tengah" |

## Kapan disembunyikan

- **Membaca dan menonton:** sembunyi sampai tinggal titik. Pilihannya selalu sama, jadi mudah diingat.
- **Beranda, menu dan mengetik:** tetap terlihat kecil. Isinya berubah-ubah. Jika disembunyikan, pengguna harus melirik untuk mencari tahu, padahal lirikan adalah perintah.
- **Pilihan tahan:** hanya muncul setelah arahnya dilirik.

## Gerak yang menjelaskan

- Sembilan huruf yang dipilih **berpencar ke tiga arah**, sehingga langkah berikutnya terlihat.
- Huruf terpilih **terbang ke draf** di tengah, searah dengan mata yang kembali ke tengah.
- Titik kecil di tengah condong ke arah lirikan sebagai tanda mata terbaca.
- Hanya sisi yang dilirik yang bergerak. [Apple HIG Eyes](https://developer.apple.com/design/human-interface-guidelines/eyes) mengingatkan gerak di tepi pandangan menarik mata.

## Tampilan per fitur

| Fitur | Di tengah | Saat dilirik |
|---|---|---|
| Vision AI dan Percakapan | Draf, lalu jawaban atau kalimat yang dibacakan | Kapsul di tepi, teks tidak bergeser |
| PDF | Halaman, dengan ruang kosong di tiga sisi | Kapsul muncul di ruang kosong itu |
| Video | Pemutar hampir memenuhi layar | Pemutar mengecil dulu agar kapsul tidak menutupinya |
| Geser waktu dan lompat | Garis waktu, bagian terpilih disorot | Label waktu ikut membesar |
| Kontrol IoT | Empat lampu yang menyala atau padam | Saklar terpilih membesar, lalu diminta konfirmasi |
| Istirahat | Hampir kosong | Hanya tahan atas yang berfungsi |

## Satu Vision AI dan Akses cepat

[Rancangan singkat](../../docs/superpowers/specs/2026-12-31-akses-cepat-design.md) disetujui pemilik produk 31 Desember 2026, dan sudah diterapkan di aplikasi. Pengguna mengetik dulu, lalu saat meninjau memilih Tanya AI atau Cari video. **Akses cepat** menggantikan menu Alat dan membuka lagi video, jawaban serta PDF terakhir di tempat terakhir. Keterangan kecil menunjukkan menit, bagian dan halamannya.

## Jawaban, PDF dan video

Disetujui pemilik produk 31 Desember 2026. Jawaban AI dan keadaan menunggu [sudah diterapkan](../../specs/keyboard/F02-writing-assist/S05-answer-display.md). Dari PDF dan video baru penanda akhir bagian, peta halaman, kertas redup dan tiga warna Lompat; hasil yang mengintip di sisi dan sorotan kutipan belum. Tombol **Daftar keadaan** di kiri bawah konsep membuka setiap tampilan di bawah ini langsung.

**Jawaban AI**

- Satu layar berisi satu bagian yang sudah jadi. Teks yang sedang dibaca tidak bertambah atau bergeser. Bagian baru hanya menambah garis kecil di bawah.
- Bentuk mengikuti [blok jawaban aplikasi](../../apps/web/src/chat/blocks.ts): penjelasan, langkah, poin, perbandingan, kartu video, kutipan PDF, pilihan lanjutan dan klarifikasi.
- Asal jawaban selalu tertulis. Hanya "Belum terbukti" yang diberi warna.
- Lirik atas memutar video atau membuka halaman PDF yang dikutip. Kembali dari video menuju jawaban. Ini memperluas rancangan navigasi, yang hanya menyebut Ke hasil.

**PDF**

- Halaman dibaca per bagian dari atas ke bawah. Garis ungu di tepi kertas menandai akhir bagian sebelumnya, supaya mata tahu harus lanjut dari mana.
- Peta kecil di bawah menunjukkan bagian halaman yang sedang tampil.
- Kutipan dari jawaban disorot kuning. Menu PDF menyediakan Posisi semula.
- Kertas diredupkan pada tema gelap.

**Video**

- Semua tulisan berada di bawah pemutar, bukan di atasnya, karena pemutar YouTube tidak boleh ditutupi.
- Di Lompat, garis waktu dibagi tiga dengan warna ketiga arah, sehingga pilihan dan tempatnya terlihat sebagai satu hal.
- Hasil sebelum dan sesudahnya mengintip di sisi yang sesuai arah lirikan.

**Memuat**

| Keadaan | Tampilan |
|---|---|
| Kurang dari 0,3 detik | Tidak ada tanda memuat, supaya tidak berkedip |
| Menunggu AI atau pencarian | Cahaya mengitari titik tengah, satu putaran 2,4 detik |
| Menunggu 5 detik ke atas | Lama menunggu tertulis, diperbarui tiap 5 detik. Sejak 10 detik ada petunjuk cara membuka pilihan |
| Membuka PDF | Bentuk halaman kosong di tempat yang sama |
| Video disiapkan atau tersendat | Gambar tetap ada, keterangan di bawah pemutar |
| Jawaban siap atau gagal | Bunyi berbeda, karena mata mungkin sedang beristirahat |

Tidak ada persentase, karena aplikasi tidak tahu berapa lama lagi. Angka waktu di atas adalah nilai awal, belum diukur dengan pengguna.

## Saat ada gangguan

- **Mata tidak terbaca:** pilihan di tepi menghilang, titik tengah menjadi lingkaran kosong, isi layar tetap ada. Lirikan yang sedang ditahan dibatalkan. Setelah terbaca lagi, pilihan baru berfungsi sesudah jeda 0,9 detik (nilai awal, belum diukur).
- **Penyiapan singkat dan kalibrasi lengkap:** cincin menutup selama titik dilihat, dan mulai lagi bila mata hilang. Konsep hanya memakai empat titik dan tidak mengukur apa pun.
- **Proses gagal atau hasil kosong:** satu bentuk untuk semua fitur, tanpa warna merah. Isinya apa yang terjadi, tulisan pengguna yang masih ada, lalu saran. Pilihannya mengikuti rancangan navigasi.
- **Jawaban terputus:** bagian yang sudah datang tetap bisa dibaca. Coba lagi ada di menu.
- **Saran lanjutan dari AI:** hanya di halaman terakhir jawaban. Memilihnya membuka konfirmasi dulu, belum mengirim.

Isi semua layar adalah contoh. Kontrol IoT dan bacaan suara hanya simulasi. Dua tombol kanan bawah memicu mata hilang dan proses gagal. Belum digambar: panduan kalibrasi yang gagal. Layar konfirmasi IoT adalah usulan baru karena fitur itu belum dibuat di aplikasi.

## Library

| Kebutuhan | Pilihan | Lisensi |
|---|---|---|
| Pegas, membesar, huruf berpindah | [Motion](https://motion.dev) 15 | MIT |
| Teks status yang berubah halus | [Torph](https://torph.dev) 0.2 | MIT |
| Ikon | [Lucide](https://lucide.dev) | ISC |
| Gaya | Tailwind 4, sudah dipakai aplikasi | MIT |
| Komponen dialog dan pengaturan nanti | [Base UI](https://base-ui.com), belum dipasang | Periksa saat dipakai |

Yang ditulis sendiri hanya logika lirikan dan susunan tiga tepi, karena tidak ada di library tersebut. Sumber ada di `konsep/`, terpisah dari `apps/web`. Bangun ulang dengan `npm install --no-workspaces` lalu `npm run build` di folder itu.

## Belum pasti

- Apakah tulisan 20 px terbaca dari jarak duduk pengguna. Aplikasi sekarang memakai huruf lebih besar.
- Beban blur dan animasi saat kamera serta model tatapan berjalan.
- Apakah huruf yang terbang terasa membantu atau melelahkan setelah mengetik lama.
- Nama "Lumineye" pernah dipakai [perusahaan radar AS](https://www.ycombinator.com/companies/lumineye) yang kini tidak aktif. Periksa merek dan domain sebelum publikasi.
