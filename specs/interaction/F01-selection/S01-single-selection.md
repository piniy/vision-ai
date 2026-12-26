# S01 · Satu tatapan menghasilkan satu pilihan

**E1 / F01 / Interaksi.** Pengguna yang menahan pandangan tidak boleh memilih opsi berikutnya secara tidak sengaja.

## Batas

Masukan berupa urutan arah sintetis bertanda waktu. Keluaran berupa pilihan, permintaan menu atau pembatalan. Gunakan ambang pilihan T dan menu M dengan 0 < T < M sebagai parameter uji. Di luar lingkup ada kamera, estimasi arah, layar menu lengkap, AI dan pengukuran kenyamanan.

Untuk [konfirmasi netral](../../../docs/INTERACTION.md#konfirmasi-netral), uji N = 100 ms dan N = 150 ms secara terpisah. Dalam skenario berikut, kembali netral berarti menerima sampel netral valid berurutan selama minimal N sejak sampel netral pertama.

Gunakan [konfigurasi awal](../../../docs/INTERACTION.md#respons-gestur) T = 150 ms dan M = 600 ms. Untuk setiap N, tahan atas selama 149, 150, 599 dan 600 ms pada percobaan terpisah, lalu kembali netral. Hasil yang diharapkan berturut-turut adalah tanpa aksi, atas, atas dan menu. Jangan menghitung waktu konfirmasi netral sebagai bagian dari durasi atas.

## Kriteria penerimaan

- [x] Diberikan posisi netral stabil, ketika kiri ditahan minimal T, tidak ada pilihan sebelum kembali netral. Setelah kembali netral, tepat satu pilihan kiri tercatat.
- [x] Ketika durasi kurang dari T atau arah berubah langsung ke kanan, tidak ada pilihan sampai gestur baru dimulai dari netral.
- [x] Setelah kiri siap, belum ada aksi pada N − 1 ms netral. Jika tetap netral pada N, pilih kiri tepat sekali. Dalam percobaan terpisah, jika kanan atau sinyal hilang terdeteksi sebelum N, batalkan tanpa aksi saat netral pulih.
- [x] Ketika atas ditahan dari T hingga kurang dari M lalu kembali netral, hanya opsi atas yang dipilih. Pada durasi minimal M, hanya permintaan menu yang tercatat saat kembali netral.
- [x] Ketika sinyal hilang di tengah pilihan, progres dibuang. Pulih dalam posisi kiri tidak memicu aksi. Setelah netral stabil, tidak ada aksi atau konfirmasi Lanjut. Gestur kiri baru yang valid menghasilkan tepat satu pilihan setelah kembali netral.
- [x] Ketika layar berubah setelah pilihan, sampel lama tidak memilih opsi di layar baru.
- [x] Sebelum netral stabil, tahan arah tidak menghasilkan pilihan. Waktu tidak valid, data basi atau jeda berlebih membatalkan kandidat sekali. Sampel revisi lain tidak mengganggu kandidat aktif.

## Uji penerimaan simulasi

Bandingkan riwayat aksi yang diterima navigasi **setelah setiap langkah** untuk kedua nilai N. Mulai tiap kasus dari netral stabil. Tanda `[]` berarti belum ada pilihan atau permintaan menu. Catat pembatalan terpisah. Pembatalan tidak menghapus aksi yang telanjur terkirim.

| Kasus | Urutan masukan | Riwayat aksi yang diharapkan |
|---|---|---|
| Tahan kiri | Kiri 300 ms → netral N − 1 ms → genap N → tetap netral | `[]` → `[]` → `[kiri]` → `[kiri]` |
| Terlalu singkat | Kiri atau atas 149 ms → netral stabil | `[]` → `[]` |
| Ganti arah | Kiri 150 ms → langsung kanan 150 ms → netral stabil | `[]` → `[]` → `[]` |
| Batal saat konfirmasi | Kiri 150 ms → netral N − 1 ms → kanan atau sinyal hilang → netral stabil | `[]` pada setiap langkah |
| Pulih tanpa tangan | Kiri 150 ms → sinyal hilang → sinyal kembali saat masih kiri selama 300 ms → netral stabil → kiri baru 150 ms → netral stabil | `[]` pada lima langkah pertama, lalu `[kiri]` |
| Atas singkat | Atas 150 atau 599 ms → netral stabil | `[]` → `[atas]` |
| Atas panjang | Atas 600 ms → netral stabil → tetap netral | `[]` → `[menu]` → `[menu]` |
| Layar baru | Pilih kiri hingga terkonfirmasi → layar berganti → sampel kiri lama tiba → netral stabil | `[kiri]` pada setiap langkah |

Uji setiap alternatif secara terpisah. Satu aksi dini, ganda, salah, hilang atau tertunda dari gestur yang dibatalkan menggagalkan kasus, sekalipun jumlah akhir sesuai. Simpan masukan bertanda waktu, N, urutan aktual dan selisih saat pengujian. Lihat hasil verifikasi di bawah.

### Contoh bertanda waktu

Modul interaksi mengikuti [kontrak simulasi](../../../ARCHITECTURE.md#b5--kontrak-simulasi-satu-pilihan) dan [aturan waktu](../../../ARCHITECTURE.md#b6--waktu-simulasi). Gunakan sumber sintetis lokal dan pencatat navigasi. [L1](../../../docs/WORKFLOW.md#lima-level-pengujian-development) memeriksa tipe dan lint yang tersedia. L2 membandingkan setiap langkah pada kedua tabel, termasuk waktu, revisi dan pembatalan.

Z = netral, K = kiri, A = atas, R = kanan, X = tidak terbaca. Angka setelah huruf adalah waktu ambil dalam ms. Waktu terima sama kecuali ditulis setelah garis miring. Isi sela dengan nilai sebelumnya setiap 50 ms sebelum titik berikutnya, kecuali jika tertulis **kosong**. Awali tiap baris dengan Z0 sampai Z150 di layar a, kecuali baris pertama. Sertakan sampel tepat di akhir setiap rentang. Jalankan untuk kedua N.

| Kriteria | Sampel | Keluaran yang diharapkan | Hasil aktual |
|---|---|---|---|
| 7 · Awal | Z0, Z(N−1), K(N), Z(N+150) sampai 2N+150 | Tanpa kandidat atau aksi | Sesuai pada kedua N |
| 1, 3 · Konfirmasi | K200, Z350, Z(349+N), Z(350+N), Z(400+N) | Hanya select(1) pada 350+N | Sesuai pada kedua N |
| 2, 4 · Durasi | A200, Z(200+d) sampai 200+d+N untuk d = 149, 150, 599, 600 | 149 batal saat Z pertama. Sisanya berturut-turut select(2), select(2), menu hanya pada Z terakhir | Sesuai pada kedua N |
| 2 · Ganti arah | K200, R350, Z500 sampai 500+N | Batal di 350, tanpa aksi | Sesuai pada kedua N |
| 3 · Konfirmasi putus | K200, Z350, Z(349+N), R atau X pada 350+N, Z550 sampai 550+N | Batal saat R atau X, tanpa aksi | Sesuai pada kedua N |
| 5 · Pulih | K200, X350, K400, Z700 sampai 700+N, K900, Z1050 sampai 1050+N | Batal di 350, hanya select(1) pada 1050+N | Sesuai pada kedua N |
| 6 · Revisi | K200, Z350 sampai 350+N. Ganti ke b di 550, Z550 sampai 700, R750, R800, R850, Z900 sampai 900+N. Sisipkan K200/810 dari a setelah R800 | select(1) di a pada 350+N lalu select(3) di b pada 900+N, tanpa pembatalan | Sesuai pada kedua N |
| 7 · Usia | K200, Z350 sampai 350+N. Tunda penerimaan Z terakhir 50 atau 51 ms | 50 menghasilkan select(1) bertanda 350+N. Pada 51 batal tanpa aksi | Sesuai pada kedua N |
| 7 · Jeda | K200, K250, K300, **kosong**, Zt sampai t+N untuk t = 350 atau 351 | 350 menghasilkan select(1) pada 350+N. Pada 351 batal tanpa aksi | Sesuai pada kedua N |
| 7 · Waktu salah | K200, K250/270, lalu satu dari K250/280, K240/280, K280/275 atau K260/265, **kosong**, Z350 sampai 350+N | Masing-masing batal sekali tanpa aksi karena waktu duplikat, mundur, masa depan atau penerimaan mundur | Sesuai pada kedua N |

Tinjau [aturan interaksi](../../../docs/INTERACTION.md) bila hasil yang diharapkan berubah. Simulasi ini hanya menguji logika pemilihan.

## Verifikasi simulasi · Done · 26 Desember 2026

Windows, Node.js 24.13.0, npm 11.6.2. Dari akar repo jalankan `npm ci --ignore-scripts`, lalu `npm run typecheck` dan `npm test`. L1 TypeScript ketat lulus. Lint belum dikonfigurasi. L2 menjalankan [tes](../../../apps/web/src/interaction/select-gesture.test.ts) terhadap [filter](../../../apps/web/src/interaction/select-gesture.ts). Tes kiri awal gagal karena tidak ada aksi saat 600 ms. Setelah implementasi, 52/52 tes lulus. Pada 681 langkah sintetis tidak ada selisih keluaran termasuk pembatalan. Konfirmasi kiri dari netral 350 ms terjadi sekali pada 450 atau 500 ms sesuai N. Interupsi pada N−1 maupun tepat N membatalkan pilihan.

Setiap eksekusi mengganti berkas lokal `.gesture-trace.jsonl` berisi masukan, waktu, N, harapan, keluaran dan riwayat. Tidak ada UI, webcam atau peserta. Batas waktu ini hanya untuk simulasi.
