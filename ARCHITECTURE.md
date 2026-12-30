# Arsitektur usulan Vision AI

**Akun dan sesi.** [Level 2](docs/PRODUCT.md) mensyaratkan sesi login aktif sebelum penggunaan dan uji aplikasi. Simulasi logika terisolasi tetap bebas SDK. Pisahkan akun pengguna dari kredensial layanan AI yang dikelola server. Kandidat pertama adalah [Clerk Account Portal](https://clerk.com/docs/guides/account-portal/overview) karena menyediakan halaman pendaftaran, login dan profil siap pakai. Alternatifnya [Auth0 Universal Login](https://auth0.com/docs/authenticate/login/auth0-universal-login). Sebelum integrasi, periksa bahasa Indonesia, SDK, biaya, data akun yang keluar dan alur kembali ke aplikasi. Usulan saat sesi habis adalah menghentikan pengiriman, memberi tahu pengguna dan tidak mengulang tindakan otomatis setelah login ulang.

[Stack MVP](#stack-mvp) memakai Next.js dan TypeScript. Satu sesi harus tetap bisa mengendalikan konten yang sudah tersedia saat layanan AI gagal. Kamera dan estimasi tatapan berjalan di browser dalam rancangan ini. Lokasi model chat mengikuti [rancangan hybrid](#platform-web-hybrid).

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
    A[Orkestrasi AI] --> L[Model chat sesuai lingkungan]
    T[Validasi tindakan] --> S[Pencarian video atau PDF]
  end
  K -->|Teks disetujui| A
  A -->|Usulan terstruktur| V
  N -->|Pencarian disetujui| T
  S -->|Hasil dan ID| N
~~~

## Platform web hybrid

**Pilihan C disepakati.** Targetnya satu situs untuk banyak pengguna, dengan satu sesi tugas aktif per pengguna. Pengembangan awal tetap lokal dengan laptop sebagai perangkat utama. Akses lewat browser HP adalah target tambahan. Periksa tata letak sempit sejak desain awal. Uji kamera depan, kalibrasi, salah pilih saat membaca dan pemulihan tanpa sentuhan pada HP fisik secara terpisah. Emulasi layar hanya memeriksa tampilan dan interaksi simulasi. Keputusan ini menentukan pembagian kerja perangkat dan server. Penyedia, biaya, pengiriman data ke layanan eksternal dan deployment belum disetujui.

| Lokasi | Tanggung jawab | Saat koneksi terganggu |
|---|---|---|
| Browser pengguna | Kamera, kalibrasi, estimasi arah, filter gestur, navigasi, bantuan menulis dan draf. Muat aset model dari sumber aplikasi yang diperiksa. Jangan unggah frame, koordinat tatapan, profil kalibrasi atau draf yang belum dikirim, kecuali draf saat pengguna memilih [Rapikan kalimat](PLAN.md#rapikan-kalimat). | Selama aplikasi masih terbuka, pertahankan draf, kontrol lokal dan konten yang sudah tersedia. Tampilkan status koneksi serta opsi kembali. |
| Backend cloud | Next.js melayani web dan API. Verifikasi login, pisahkan sesi, batasi kuota dan teruskan hanya permintaan yang disetujui ke konektor terkait. | Setelah tersambung, periksa sesi dan revisi sebelum menawarkan Coba lagi. Jangan kirim ulang otomatis. |
| Layanan model | Untuk pengembangan, Next.js dan Ollama berjalan di mesin yang sama. Untuk layanan daring, pilih host inferensi yang dapat dijangkau backend atau provider yang diizinkan. | Backend cloud tidak mengakses localhost pengguna. Jika model gagal, pertahankan keyboard dan navigasi tanpa berpindah provider otomatis. |

**Data multi-pengguna.** Pisahkan data sementara menurut ID akun terverifikasi dan ID tugas. Untuk beberapa instans, gunakan penyimpanan bersama dengan TTL seperti Redis. PostgreSQL terkelola seperti Supabase menjadi kandidat jika katalog perlu diperbarui secara permanen. V6 tetap tanpa riwayat chat permanen. Vercel, Clerk, Supabase dan Redis belum dipilih sebagai paket layanan wajib.

**Pemeriksaan sebelum rilis daring.** Dengan dua akun uji yang diizinkan, pastikan akun kedua tidak dapat membaca atau menghapus sesi dan hasil akun pertama. Periksa lalu lintas kamera dan draf, putuskan koneksi saat mengetik serta setelah Cari, lalu pastikan pemulihan tidak menggandakan aksi. Verifikasi penghapusan state saat logout dan pergantian akun. Belum diuji.

## Alur yang sudah berjalan

| Modul di `apps/web/src` | Tanggung jawab |
|---|---|
| `gaze/gaze-session.ts` | Kamera, kalibrasi dan pembacaan arah. Mengulang kalibrasi sendiri saat gagal atau posisi kepala berubah |
| `interaction/select-gesture.ts` | Mengubah arah menjadi satu perintah. Menolak gestur yang tidak ditawarkan layar |
| `keyboard/` | Kelompok huruf, daftar kata dan kandidat |
| `session/session.ts` | Satu-satunya pemilik draf, layar, jawaban dan riwayat |
| `session/options.ts` | Arti setiap gestur per layar. Tampilan dan filter membaca sumber yang sama |
| `app/api/tidy/route.ts` | Menyusun draf menjadi usulan kalimat hanya saat pengguna memilih Rapikan. Kedua rute AI memakai model dari `server/ai-model.ts` |
| `app/api/chat/route.ts` | Validasi Zod dan streaming blok jawaban lewat AI SDK ke server yang kompatibel dengan API OpenAI |
| `documents/` | Katalog PDF, posisi baca, pembaca berbasis react-pdf dan pemeriksaan kutipan |
| `app/api/documents/[id]/ask/route.ts` | Mengirim halaman terkait ke model AI, lalu mencocokkan setiap kutipan dengan teks PDF sebelum nomor halaman ditampilkan |
| `app/api/search/route.ts` | Mengirim kueri yang disetujui ke Tavily, menyusun jawaban dengan model AI, lalu mencocokkan setiap kutipan dengan teks hasil |
| `server/answer-stream.ts` | Satu-satunya pemanggil streaming model AI untuk chat, PDF dan web |
| `app/api/videos/route.ts` | Mengirim kueri yang disetujui ke YouTube Data API dan membuang video yang tidak bisa disematkan |
| `videos/` | Hasil, status pemutar dan pemutar resmi YouTube. Layar mengikuti status yang dilaporkan pemutar |

Alur ini berjalan tanpa login, Redis dan rute sesi. Pilihan alat terbaru untuk pencarian web, PDF, YouTube, login, suara dan stopkontak ada di [rencana](PLAN.md). Bagian di bawah adalah rancangan sebelumnya.

## Stack MVP

**Keputusan rancangan B5.** Gunakan satu aplikasi TypeScript di `apps/web`. Frontend dan backend dirilis bersama. Modul interaksi tetap dapat diuji tanpa React, kamera atau jaringan. Pilihan bertanda **kandidat** perlu pembuktian sebelum dipakai. Fondasi web dan simulasi lokal sudah diuji secara terpisah. Kamera tersedia di ruang latihan pengembang `/gaze`. API dan AI belum terintegrasi.

### Frontend dan kendali mata

| Bagian | Pilihan | Cara pakai |
|---|---|---|
| Framework | [Next.js App Router](https://nextjs.org/docs/app/getting-started/installation), React, TypeScript strict, Turbopack | Server Components menyiapkan halaman dan sesi. Client Components menjalankan kamera, keyboard, pembaca dan pemutar. Pertahankan pengendali kamera saat panel berganti. |
| UI | HTML semantik, Tailwind CSS, variabel CSS, [shadcn/ui](https://ui.shadcn.com/docs/installation/next), Lucide React | Ambil hanya komponen yang diperlukan. Adaptasi dialog, tombol dan indikator untuk tiga posisi tetap, fokus terlihat, Batal dan Kembali. Sediakan input keyboard untuk pengujian dan pendamping. |
| Gerak dan suara | Transisi CSS, prefers-reduced-motion, Web Audio API | Progres mengikuti waktu filter. Sediakan label siap dan bunyi opsional. Animasi selesai tidak memicu aksi. |
| State | Reducer TypeScript, React useReducer dan Context per sesi | Satu pemilik navigasi. Simpan frame dan sampel berfrekuensi tinggi di luar state render. UI menerima perubahan fase, progres dan aksi. Bekukan target saat gestur aktif. |
| Kamera | [getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia), video tanpa audio, Web Worker | Target awal Chrome dan Edge desktop di localhost atau HTTPS. Hanya proses frame terbaru saat worker siap. Sinyal putus atau tab tersembunyi membatalkan kandidat. Hentikan track dan worker saat keluar. |
| Estimasi arah | MediaPipe Face Landmarker melalui `@mediapipe/tasks-vision` untuk prototipe S03. Kandidat pembanding [WebEyeTrack](https://github.com/RedForestAI/WebEyeTrack/blob/main/js/README.md) dengan BlazeGaze dan TensorFlow.js | Adaptasi keluaran ke zona terkalibrasi dan status tidak terbaca. Uji kalibrasi tanpa klik, gerak kepala, tatapan tepi dan salah aktif saat membaca. Verifikasi lisensi bobot sebelum distribusi. Lihat [catatan model](Riset/01-Catatan/Sumber.md). |
| Keyboard | Modul TypeScript lokal, kandidat tetap lalu kamus berbobot dan n-gram berizin | Ikuti [Mekanisme A](docs/WRITING_ASSIST.md). Prediksi lambat atau gagal tidak menghambat ejaan manual. |

### Masukan webcam laptop

[E1/F01/S03](specs/interaction/F01-selection/S03-webcam-input.md) memakai MediaPipe Face Landmarker sebagai kandidat pertama yang diintegrasikan ke ruang latihan. Browser mengambil satu frame terbaru ketika worker siap, lalu worker mengembalikan posisi iris relatif terhadap mata dan perkiraan posisi kepala. Frame tidak meninggalkan perangkat. Tahap kalibrasi membandingkan pusat, batas baca dan arah luar layar. Setelah validasi, modul gaze menerjemahkan hasil ke `left`, `up`, `right`, `neutral`, `transit` atau `unreadable`. Zona `transit` tidak mengonfirmasi aksi. Batas usia, jeda dan waktu melintasi zona masih parameter prototipe. Konfigurasi B6 tetap menjadi acuan simulasi S01.

SDK dan bobot disajikan dari origin aplikasi setelah `npm run gaze:setup`. Bobot diunduh ke folder lokal yang diabaikan Git. WebEyeTrack tetap pembanding penelitian. Penambahan akun dan pemakaian kamera dalam alur produk menunggu tahap integrasi terkait.

Mode SaccadeJS di `/gaze` memakai [model mata SaccadeJS](Riset/01-Catatan/Sumber.md#saccadejs) di worker yang sama, dengan WebGPU dan cadangan WASM. MediaPipe tetap menyediakan landmark, pemeriksaan mata terbuka dan batas pose. Sembilan titik di layar melatih regresi, lalu tiga lirikan ke luar layar menentukan ambang arah. Lirikan itu tidak ikut melatih regresi, jadi kalibrasi gagal bila model tidak bisa membedakannya dari tatapan ke tepi. Mode ditolak bila satu gambar butuh lebih dari 100 ms. MediaPipe tetap mode bawaan sampai SaccadeJS terbukti lebih baik di webcam fisik.

Mode bawaan memakai [penyiapan singkat](docs/INTERACTION.md#penyiapan-singkat) di `gaze/center-run.ts`. Mode ini menjalankan MobileGaze MobileOne S0 dengan ONNX Runtime Web WASM di worker yang sama. MediaPipe masih menyediakan potongan wajah dan pemeriksaan mata terbuka. Sudut kamera MobileGaze dipetakan ke tiga arah dan netral dengan ambang tetap yang bergeser mengikuti pusat pribadi. Mode landmark terkalibrasi tetap tersedia sebagai pembanding. Bobot MobileGaze dipakai untuk evaluasi riset lokal. Lisensi data pelatihan dan izin distribusi model perlu diperiksa sebelum penggunaan di luar tahap ini.

Mode eksperimen Geometri 3D mengambil vektor iris relatif terhadap basis kepala dari Face Landmarker di worker yang sama. Pendekatan bola mata virtual mengacu pada [JEOresearch](Riset/01-Catatan/Sumber.md#webcam3dtracker-dari-jeoresearch) dengan pusat diperkirakan dari sudut mata. Worker mengirim komponen horizontal dan vertikal melalui kontrak titik terkalibrasi yang sama. Mode ini memakai pemeriksaan mata terbuka, batas pose, kalibrasi tujuh posisi dan filter gestur S03. Kedalaman landmark relatif terhadap citra dan radius mata merupakan perkiraan. Pertahankan status eksperimen sampai [perbandingan webcam](specs/interaction/F01-selection/S03-webcam-input.md#percobaan-geometri-3d) menunjukkan manfaat pada tugas membaca dan memilih.

### Backend dan data

Gunakan [Next.js Route Handlers](https://nextjs.org/docs/app/guides/backend-for-frontend) pada runtime Node.js 24. Letakkan HTTP di `src/app/api`, konektor dan rahasia di `src/server`, skema Zod di `src/contracts`, serta logika fitur di modul masing-masing di `src`. Pakai Fetch dan AbortController. Pisahkan layanan Python hanya jika model terpilih memerlukan runtime tersendiri.

#### API internal

Usulan B5 untuk satu aplikasi dengan origin yang sama. Browser memanggil rute sesuai tindakan pengguna. Login, logout akun dan profil memakai SDK penyedia autentikasi. Sesi tugas Vision AI terpisah dari sesi login.

| Metode dan rute | Pemicu dan masukan | Hasil |
|---|---|---|
| POST `/api/session` | Mulai tugas setelah login. Identitas berasal dari sesi login terverifikasi | 201 untuk sesi baru atau 200 untuk sesi aktif yang sama. Kembalikan ID sesi tugas dan revisi. Jangan menggandakan sesi saat muat ulang. |
| GET `/api/session` | Periksa status setelah koneksi kembali | 200 dengan status aktif, revisi dan waktu kedaluwarsa atau status tidak aktif. Tanpa isi percakapan. |
| DELETE `/api/session` | Akhiri tugas, sertakan ID sesi tugas yang dituju di header | 204 setelah membersihkan state tugas terkait. Pengulangan tidak menghapus sesi baru. Logout akun tetap melalui penyedia. |
| POST `/api/chat` | Kirim pertanyaan, konteks minimum dan, untuk chat PDF, ID serta revisi dokumen terpilih | 200 dengan bagian jawaban, rujukan atau usulan alat. Satu rute melayani chat utama dan PDF. Tanpa pencarian otomatis. |
| POST `/api/search` | Pengguna memilih Cari setelah memeriksa jenis alat, kueri dan revisi. Sertakan ID usulan bila berasal dari chat | 200 dengan daftar hasil ber-ID untuk web, video atau katalog PDF. Hasil kosong tetap sah. |
| GET `/api/documents/[id]` | Buka PDF dari hasil yang tersedia bagi sesi | 200 application/pdf. Gunakan ID katalog, tolak URL bebas, tipe salah dan ukuran berlebih. |

**Aturan bersama.** Ikat setiap tugas ke identitas login yang diverifikasi server. Untuk chat dan pencarian, kirim ID tugas, requestId unik dan revisi. Cegah panggilan ganda dengan mencatat requestId sebelum menghubungi provider. Jika ID yang sama dipakai untuk muatan berbeda, tolak dengan 409. Setelah edit, tinjau ulang kueri. Usulan yang diedit menjadi pencarian manual baru. Saat batal, hentikan Fetch bila memungkinkan dan abaikan respons lama. Pembatalan tidak menjamin provider berhenti memproses data yang telah terkirim.

**Kesalahan.** Kembalikan kode, pesan aman dan requestId. Gunakan 400 untuk format salah, 401 untuk login tidak aktif, 403 untuk akses ditolak, 404 untuk dokumen tidak tersedia, 409 untuk konflik sesi atau revisi, 429 untuk kuota, 502 untuk respons provider tidak valid dan 504 untuk timeout. PUT dan PATCH ditunda sampai ada sumber daya yang perlu diganti atau diedit di server. Penyuntingan draf terjadi di browser.

#### Konektor dan validasi AI

| Pemilik | Antarmuka yang dipakai | Data yang boleh melintas |
|---|---|---|
| Server → [Ollama](https://docs.ollama.com/api/chat) | POST `/api/chat` pada host model lokal, terpisah dari rute aplikasi bernama sama | Model pilihan server, pesan minimum, potongan PDF relevan jika diminta, skema keluaran dan stream=false untuk respons JSON pertama |
| Server → [YouTube Data API](https://developers.google.com/youtube/v3/docs/search/list) | GET `/youtube/v3/search` | Kueri video yang disetujui dan filter video yang dapat disematkan. Pemutar di browser memakai IFrame API setelah pemilihan. |
| Server → [Brave Search](https://api-dashboard.search.brave.com/app/documentation/web-search/get-started) | POST `/res/v1/web/search` | Kueri web yang disetujui dan parameter pencarian. Jangan lampirkan percakapan atau PDF. |
| Server → katalog lokal | Pencarian indeks melalui fungsi internal | ID, metadata, potongan teks dan nomor halaman. Tanpa API pencarian PDF eksternal. |
| Browser → perangkat | MediaDevices, Worker, Web Audio, PDF.js dan fungsi keyboard lokal | Tidak ada endpoint untuk frame, arah mata, tiap ketukan atau prediksi draf. |

**Zod 4** memvalidasi input, hasil konektor dan jawaban model. Turunkan skema JSON dari bagian yang kompatibel melalui [z.toJSONSchema](https://zod.dev/json-schema). Validasi kembali respons dengan safeParse sebelum dirender. Pisahkan jawaban dari usulan alat melalui kolom kind. Hanya izinkan nama alat yang dikenal. Server tetap memeriksa izin, revisi, kepemilikan ID dan kecocokan referensi dengan sumber. Skema yang valid tidak membuktikan kebenaran jawaban atau persetujuan.

**Orkestrasi.** Mulai dengan Fetch, Zod dan fungsi TypeScript. Untuk PDF, ambil potongan teks berdasarkan pertanyaan, sertakan halaman lalu periksa rujukan jawaban. Untuk pencarian, model hanya mengusulkan. Handler pencarian memanggil satu konektor setelah Cari. Jika dibutuhkan streaming atau pergantian provider, evaluasi [AI SDK Core](https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling) di balik kontrak ini. Tidak perlu LangChain, MCP atau agen otonom untuk alur tersebut.

**Akses.** Kandidat utama [Clerk untuk Next.js](https://clerk.com/docs/nextjs/getting-started/quickstart). Periksa sesi di setiap handler dan halaman privat. Validasi origin permintaan yang mengubah state, ukuran, skema, hak akses ID dan kuota per sesi sebelum memanggil konektor. Simpan kunci hanya di lingkungan server. Gunakan respons privat tanpa cache. Abaikan hasil yang tiba setelah pembatalan atau pergantian sesi.

**Pemulihan.** Untuk 401 hentikan pengiriman dan minta login ulang. Untuk 409 buang revisi lama dan tampilkan tinjauan terbaru. Untuk 429, batas waktu atau gangguan provider, pertahankan draf dan posisi terakhir, sediakan Coba lagi dan Kembali. Jangan mengulang permintaan otomatis. Hilang sinyal mata hanya menjeda input mata.

#### Server dan penyimpanan

Target demo lokal adalah satu proses Next.js dan satu proses Ollama terpisah pada laptop yang sama. Hanya Next.js menerima permintaan aplikasi. Gunakan satu penyimpanan sesi bersama antarhandler dalam proses tersebut. Uji akses lintas rute dan restart sebelum demo. Jika runtime mengisolasi handler, gunakan Redis dengan TTL untuk state bersama. PostgreSQL baru dipertimbangkan jika ada kebutuhan persistensi yang disetujui, misalnya katalog yang disunting melalui aplikasi.

**Penyimpanan.** Browser menyimpan kalibrasi, draf, konteks aktif dan posisi baca dalam RAM. Muat ulang penuh dapat menghilangkannya. Server lokal satu proses memakai memori berbatas dengan masa berlaku untuk ID hasil, revisi, deduplikasi dan kuota, terikat sesi. Setelah restart, minta pencarian atau tinjauan baru. Hapus data sesi sementara saat logout, pergantian akun atau akhir sesi. Akun dikelola penyedia autentikasi. Tanpa database riwayat, ORM atau vector database untuk MVP. Bila memakai beberapa proses, pindahkan state sementara ke Redis dengan TTL sebelum rilis. Jangan mengandalkan memori fungsi serverless.

### AI dan integrasi konten

| Fitur | Pilihan awal | Batas dan verifikasi |
|---|---|---|
| Penjelasan AI | Kandidat lokal [Ollama](https://docs.ollama.com/capabilities/structured-outputs) dengan [Qwen3 4B](https://ollama.com/library/qwen3:4b). Server memanggil API chat lokal melalui Fetch dan meminta keluaran sesuai JSON Schema. Validasi ulang dengan Zod. | Ukur waktu respons, penggunaan RAM, kualitas bahasa Indonesia dan gangguan terhadap gaze. Jika terlalu berat, uji model lebih kecil. Evaluasi AI SDK saat perlu beberapa provider atau streaming. Peralihan ke cloud perlu izin. |
| Generative UI | Komponen React yang sudah ditentukan untuk teks, sumber, usulan dan kartu video | Petakan hanya jenis yang lolos skema. Tolak kode, HTML bebas dan tindakan tak dikenal. Pertahankan bagian yang dibaca saat hasil baru tiba. |
| Web | Kandidat [Brave Search API](https://api-dashboard.search.brave.com/app/documentation/web-search/get-started) via Fetch server | Kirim hanya kueri yang disetujui. Periksa biaya, izin penggunaan hasil dan mutu sumber Indonesia. Jika gagal, tandai jawaban belum diverifikasi. |
| Video | YouTube Data API v3 dan IFrame Player API sesuai keputusan 04 | Cari melalui server. Muat pemutar setelah pilihan pengguna. Uji embed ditolak, jeda, kembali ke kartu dan pemulihan tanpa tangan. |
| PDF dan tanya jawab | Katalog JSON terkurasi, PDF berizin, [PDF.js](https://mozilla.github.io/pdf.js/) melalui `pdfjs-dist` dan worker. Indeks teks per halaman dengan kandidat MiniSearch di server aplikasi. | Ambil potongan relevan dari satu ID terpilih. Cocokkan kutipan dan halaman dengan teks sumber. Jika teks tidak tersedia, beri tahu pengguna dan pertahankan navigasi. OCR ditunda. |

**Data keluar.** Login melibatkan penyedia akun. Pencarian eksternal melibatkan penyedia pencarian dan pemutar terhubung ke YouTube. Jangan aktifkan layanan sebelum izin, biaya, kebijakan data dan lisensi diperiksa. Kamera, contoh tatapan dan draf yang belum dikirim tetap lokal, kecuali saat pengguna memilih [Rapikan kalimat](PLAN.md#rapikan-kalimat). Gunakan respons sintetis untuk pengujian konektor terisolasi.

### Fondasi web lokal

**Disepakati dan diterapkan · [E1/F01/S02](specs/interaction/F01-selection/S02-web-foundation.md).** Root npm workspaces → apps/web → src/app. Root juga menjalankan tes Node langsung pada src/interaction. Satu lockfile memudahkan instalasi ulang. Dua konfigurasi TypeScript menjaga pemeriksaan modul Node terpisah dari bundler web. Tinjau kembali jika ada konsumen kedua.

Gunakan template kosong create-next-app 16.5.3 dengan Tailwind melalui Turbopack untuk menghindari duplikasi konfigurasi manual. Server hanya mendengarkan loopback. Pengelolaan otomatis AGENTS.md dan pengingat upgrade agent dinonaktifkan agar aturan tetap di root. Tinjau pembaruan keamanan Next.js secara manual saat pemeliharaan.

### Tools dan rilis

| Tahap | Alat dan pemeriksaan |
|---|---|
| Pengembangan | Git, npm 11, satu package-lock.json untuk aplikasi, TypeScript strict, ESLint dengan eslint-config-next dan Prettier. Kunci versi kompatibel saat setup dan periksa lisensi aset serta dependensi sebelum distribusi. |
| Pengujian | node:test dan node:assert/strict untuk logika, kontrak dan konektor dengan respons sintetis. Playwright untuk alur browser dan [axe-core](https://playwright.dev/docs/accessibility-testing) untuk pemeriksaan otomatis. Uji login aplikasi dengan akun uji yang diizinkan. Periksa layar laptop, zoom, fokus, pembatalan dan pemulihan. Uji webcam secara terpisah. |
| Performa | Chrome DevTools Performance, Memory dan Network. Bandingkan kamera sendiri dengan kamera saat model menjawab dan PDF dirender. Ukur usia sampel, frame terlewat, jeda UI dan waktu respons. |
| Integrasi berkelanjutan | Rencana GitHub Actions setelah izin. Instal dari lockfile, cek format, lint, tipe, tes sintetis dan build. Pisahkan tes aplikasi yang memerlukan akun. Jangan unggah jejak sesi atau rekaman kamera. |
| Operasi | Mulai dengan [server Next.js lokal](https://nextjs.org/docs/app/guides/self-hosting) dan Ollama pada loopback mesin yang sama. Untuk demo jaringan yang disetujui, gunakan satu host Node.js di belakang Caddy dengan HTTPS. Jangan membuka port model ke publik. Simpan build sebelumnya untuk pemulihan. |
| Observasi | Log lokal terbatas pada ID permintaan acak, nama operasi, status, durasi dan kode gagal. Hindari isi chat, kueri, token, identitas, dokumen dan frame wajah. |

**Urutan adopsi.** E1 mulai dari simulasi B5, kemudian aplikasi dengan login dan kamera. E2 menambahkan keyboard lokal. E3 menguji chat dan komponen jawaban. E4 menambahkan konektor satu per satu sesuai [roadmap](ROADMAP.md). Pasang alat hanya saat story membutuhkannya.

## Kontrak antarmodul

| Pemilik | Masukan dan keluaran | Batas |
|---|---|---|
| Gaze | Frame lokal → arah, waktu, kualitas dan validitas | Tidak mengetahui halaman, tidak mengirim frame ke AI |
| Interaksi | Sampel → pilihan 1–3, menu atau pembatalan | Menangani jeda, netral, kedaluwarsa dan kalibrasi. Tidak memilih URL |
| Navigasi | Peristiwa dan layar aktif → status baru, draf, posisi hasil aktif | Satu pemilik transisi. Abaikan hasil lama setelah batal |
| Bantuan menulis | Konteks akhir draf, bahasa dan nomor revisi → jenis saran, rentang penggantian, teks dan revisi asal | Hanya mengusulkan teks. Tanpa akses ke alat chat, kamera, video atau PDF. Tanpa jaringan, kecuali [Rapikan kalimat](PLAN.md#rapikan-kalimat) yang dipilih pengguna |
| Chat AI | Teks dan konteks minimum → jawaban atau usulan operasi beserta argumen | Tidak punya akses kamera, DOM, kode bebas, rahasia atau hak mengonfirmasi |
| Pencarian | Kueri disetujui → daftar ID, judul, asal, metadata | Server membatasi jenis, panjang, jumlah, waktu dan kuota. Tautan berasal dari konektor |
| Konten | ID hasil sesi dan perintah valid → posisi dan status aktual | Hanya tindakan yang didukung pemutar atau pembaca. Laporkan gagal bila tidak terlaksana |

## B5 · Kontrak simulasi satu pilihan

Keputusan teknis ini hanya berlaku untuk [E1/F01/S01](specs/interaction/F01-selection/S01-single-selection.md). Pilihan aplikasi lengkap tercatat di [Stack MVP](#stack-mvp). Alur satu langkah adalah **sampel sintetis → filter interaksi → paling banyak satu aksi navigasi**.

| Pemilik | Kontrak |
|---|---|
| Penguji lokal | Mulai tiap kasus dengan filter baru yang menunggu netral stabil. Tetapkan ambang dalam milidetik bulat positif, T = 150, M = 600 dan N = 100 atau 150 per percobaan. Tolak konfigurasi dengan T ≥ M. Hanya atas mendukung perintah panjang dalam simulasi ini. |
| Sumber sintetis | Berikan satu sampel per langkah. Sertakan revisi layar saat sampel dibuat (`screenId`), waktu pengambilan (`capturedAtMs`) dan nilai `left`, `up`, `right`, `neutral` atau `unreadable`. Penguji menyediakan waktu penerimaan `nowMs`. Kedua waktu memakai titik nol yang sama, dalam milidetik bulat nonnegatif. Pertahankan urutan kedatangan. |
| Interaksi | Simpan fase, arah kandidat, awal arah, awal netral dan waktu sampel valid terakhir untuk layar aktif. Hitung durasi dari waktu pengambilan, tanpa menunggu waktu nyata. Sampel netral pertama mengakhiri durasi arah. Sampel netral valid pertama yang mencapai N mengeluarkan aksi sekali dan menghapus kandidat. |
| Navigasi | Miliki revisi layar aktif dan ganti dengan ID baru setiap transisi. Terima hanya `select(1)` untuk kiri, `select(2)` untuk atas, `select(3)` untuk kanan atau `menu`. Setiap aksi membawa revisi layar dan waktu sampel pemicu. Navigasi menentukan arti pilihan. |

**Pembatalan dan pemulihan.** Tanpa aksi, riwayat navigasi tetap sama. Jika kandidat dibuang, laporkan `cancel(reason)` sekali kepada penguji. Pergantian arah langsung, durasi terlalu singkat atau konfirmasi terputus mengikuti [aturan gestur](docs/INTERACTION.md#aturan-gestur). Sinyal tidak terbaca, waktu tidak valid atau data kedaluwarsa membuang progres dan menunggu netral stabil tanpa perintah Lanjut. Pergantian layar mereset filter. Abaikan sampel dari revisi lain sebelum menghitung waktu agar sampel lama tidak mengganggu gestur baru.

### B6 · Waktu simulasi

Gunakan batas usia dan batas jeda masing-masing 50 ms agar penguji bisa membandingkan interval 50 dan 51 ms. Keduanya parameter sintetis yang belum dikalibrasi untuk webcam.

1. Abaikan revisi lain terlebih dahulu. Di layar aktif, tolak format waktu yang salah, waktu terima yang mundur, waktu ambil yang tidak meningkat atau usia (nowMs dikurangi capturedAtMs) di luar 0–50 ms inklusif. Buang progres, pertahankan patokan waktu terakhir yang diterima dan jangan gunakan sampel tertolak untuk pemulihan.
2. Jika selisih waktu ambil melebihi 50 ms, putus rangkaian sebelum memproses sampel baru. Netral baru yang valid boleh memulai pemulihan. Sinyal tidak terbaca selalu memutus rangkaian. Tanpa sampel baru tidak ada aksi.
3. Saat mulai, setelah pembatalan atau saat layar berubah, tunggu netral valid beruntun selama N yang sama dengan konfirmasi. Arah sebelum N mengulang penantian tanpa kandidat. Netral yang mengakhiri arah terlalu singkat boleh memulai hitungan ini. Konfirmasi yang berhasil juga memenuhi syarat awal gestur berikutnya pada layar yang sama. Ganti layar menghapus seluruh patokan waktu.

**Batas data.** Simpan hanya konfigurasi, urutan sintetis, keluaran dan selisih lokal. Tanpa kamera, identitas, data peserta, API, akun atau koneksi layanan. Hasil hanya menguji logika.

### Alat dan rencana uji pertama

Gunakan TypeScript, Node.js 24 dan npm 11. Versi yang ditemukan di perangkat adalah Node.js 24.13.0 dan npm 11.6.2. [Runner bawaan Node.js](https://nodejs.org/download/release/v24.13.0/docs/api/test.html) dan `node:assert/strict` cukup untuk membandingkan urutan. Tinjau kembali Vitest jika integrasi UI membutuhkan lingkungan uji lain. Batasi sumber ke [sintaks TypeScript yang dapat dihapus Node.js](https://nodejs.org/download/release/v24.13.0/docs/api/typescript.html) dengan ekstensi eksplisit pada impor lokal. Jalankan pemeriksaan tipe ketat secara terpisah saat development.

Lihat [perintah lokal](README.md#menjalankan-simulasi-lokal) dan [hasil simulasi](specs/interaction/F01-selection/S01-single-selection.md).

## Generative UI

**Dibuat 29 Desember 2026.** Model mengirim daftar blok lewat `Output.array` dari AI SDK. SDK memeriksa tiap blok terhadap [skema](apps/web/src/chat/blocks.ts) sebelum rute chat meneruskannya sebagai satu baris JSON, lalu browser memeriksanya lagi.

| Blok | Tampilan | Kendali mata |
|---|---|---|
| `text`, `steps`, `points`, `comparison` | Teks, urutan bernomor, daftar bernama, tabel dua hal | Hanya tahan: sebelumnya, menu, berikutnya |
| `choices` | Pertanyaan dengan satu sampai tiga pilihan di tepi layar | Lirik singkat memilih, lalu layar Kirim meminta konfirmasi |
| `video` | Kartu dari hasil pencarian yang sudah disetujui | Lirik atas memutar di pemutar aplikasi |
| `document` | Halaman PDF katalog dengan kutipan yang ditemukan | Lirik atas membuka halaman itu |
| `clarify` | Pertanyaan dengan dua arti dari konteks | Kiri dan kanan memilih, atas kembali, tahan atas untuk opsi lain |

- Tiap blok mulai di halaman baru, jadi blok yang datang belakangan tidak menggeser bacaan. Isi yang terlalu besar untuk komponennya berubah menjadi halaman teks tanpa ada yang hilang.
- Model hanya mengisi komponen. Arah, gestur, dan tindakan ditentukan aplikasi di [options.ts](apps/web/src/session/options.ts).
- Untuk `video`, `document` dan `clarify`, model hanya menyebut nomor atau kata dari konteks. [Server](apps/web/src/chat/offers.ts) melengkapi isinya dan membuang yang tidak pernah ditawarkan.
- Memilih saran tidak mengirim apa pun dan tidak mengubah draf yang belum selesai.

Paragraf berikut adalah rancangan awal. [Spec S04](specs/keyboard/F02-writing-assist/S04-answer-cards.md) mencatat bagian yang sudah dibuat.

Untuk [Contextual Clarification](docs/INTERACTION.md#contextual-clarification), rancangan awal memakai respons terstruktur berisi pertanyaan singkat dan kandidat yang merujuk konteks aktif. Aplikasi memeriksa bentuk respons, ID rujukan dan revisi sebelum menampilkan kartu. Validasi skema tidak membuktikan ketepatan tafsir. Uji juga pertanyaan yang seharusnya dijawab tanpa klarifikasi.

Pilihan awal untuk [Block Streaming](docs/INTERACTION.md#menunggu-jawaban) adalah memvalidasi setiap blok lengkap sesuai skema sebelum menampilkannya dalam urutan jawaban. Satu blok isi dapat melintasi beberapa bagian layar. Dukungan model dan jalur pengiriman per blok belum diverifikasi.

Gunakan [komponen Vision AI](docs/PRODUCT.md#generative-ui-dalam-tampilan-vision-ai) yang sudah ditentukan aplikasi. Integrasi SDK memisahkan isi jawaban dari hasil alat. Model dapat menyusun judul, paragraf dan daftar. Aplikasi menentukan tata letak, batas layar dan tindakan yang tersedia. Teks atau URL dari model tidak dapat membuka pemutar.

| Tahap | Contoh pemeriksaan | Hasil yang diharapkan |
|---|---|---|
| E3 · Penjelasan | Baca jawaban panjang sambil menunggu sisa teks | Posisi baca tetap. Setelah respons selesai, semua isi dapat dibaca berurutan tanpa bagian hilang atau ganda. Pindah bagian tidak memanggil model lagi. |
| E4 · Video | Setelah pencarian disetujui, lewati kartu pertama dan pilih kartu kedua | Kartu tampil tanpa URL mentah. Pemutar dalam aplikasi meminta pemutaran sekali untuk ID kartu kedua dari hasil pencarian aktif. Hold Up menjeda dan membuka kontrol. Kembali memulihkan kartu kedua. |

## Pembagian tampilan bacaan

Usulan untuk [navigasi per bagian](docs/INTERACTION.md#membaca-per-bagian). Aplikasi menentukan batas berdasarkan ruang aktual setelah tata letak. Simpan penanda teks pada jawaban aktif atau nomor halaman dan posisi relatif pada PDF. Saat ukuran layar atau zoom berubah, hitung ulang bagian dengan penanda yang sama tetap terlihat. Berikutnya menampilkan lanjutan konten yang tersedia tanpa meminta AI menulis ulang. Saat jawaban masih mengalir, pertahankan bagian yang sedang dibaca dan tunda jumlah total sampai selesai.

## Bantuan sebelum kirim

Keyboard menampilkan [pratinjau](docs/WRITING_ASSIST.md) hanya untuk revisi aktif. Perbarui kandidat di akar setelah satu karakter atau suntingan selesai, tanpa mengganti target saat ada gestur aktif. Bekukan kandidat selama panel terbuka. Buang keluaran terlambat saat draf berubah, sesi berakhir atau kolom input berganti. Bila model gagal atau lambat, keyboard manual tetap tersedia.

Navigasi memvalidasi revisi, rentang dan teks asal saat pengguna memilih Pakai. Terapkan sekali sebagai satu suntingan yang bisa diurungkan. Naikkan nomor revisi juga saat mengurungkan. Riwayat suntingan hanya berada di memori sesi. Jangan mencatat penekanan huruf atau draf dalam log. Hanya Kirim dari layar Tinjau yang meneruskan draf ke chat. Menerima teks “cari video” tidak menjalankan pencarian.

## Contoh otorisasi

Pengguna memilih Video dan mengirim “fotosintesis”. AI mengusulkan pencarian video dengan kueri yang terlihat. Pengguna menyetujui, merevisi atau membatalkan. Server memeriksa bentuk, jenis dan kecocokan dengan kueri yang disetujui. Perubahan argumen membatalkan persetujuan lama. Pengguna memilih ID hasil untuk membuka. Jika AI mengusulkan membuka ID lain, tolak. Perintah lokal seperti jeda dan pindah halaman tersedia langsung tanpa panggilan AI.

Judul, deskripsi dan isi PDF adalah data tak tepercaya. Abaikan instruksi di dalamnya. Jangan mengambil URL arbitrer dari model. Batasi dokumen awal ke katalog berizin dengan tipe dan ukuran tervalidasi. Jika dokumen tidak dapat dibuka, tampilkan alasan dan kembali ke hasil. Membuka atau membaca PDF tidak mengirim isinya ke model AI.

Untuk MVP, batasi konteks navigasi ke tugas aktif, termasuk kueri, daftar hasil dan indeks kartu. Jangan membangun arsip percakapan per akun. Buang konteks tugas saat sesi berakhir. Riwayat suntingan untuk Urungkan tetap terpisah dari chat.

**Profil kalibrasi lintas sesi.** Untuk [Adaptive Recalibration](docs/INTERACTION.md#adaptive-recalibration), hanya simpan parameter numerik kalibrasi yang telah divalidasi di browser setelah persetujuan eksplisit. Pisahkan profil per akun dan perangkat. Jangan simpan foto, video mata atau sampel tatapan mentah. Jangan unggah profil. Lepaskan profil aktif saat keluar dan sediakan penghapusan lokal. Validasi kembali sebelum mengaktifkan kendali pada sesi baru.

Simpan draf, posisi dan kalibrasi dalam memori sesi secara default. Jelaskan tujuan pengiriman teks ke provider, kueri ke pencarian dan pemuatan embed sebelum digunakan. Pisahkan kunci server dari konfigurasi publik. Tangani jaringan terputus, kuota habis dan respons kedaluwarsa dengan opsi ulang atau kembali, tanpa pengiriman ulang otomatis.

## Catatan keputusan arsitektur

Status pilihan dan kandidat integrasi mengikuti [Stack MVP](#stack-mvp). Keputusan [B5](#b5--kontrak-simulasi-satu-pilihan) terbatas pada simulasi.

| ID | Pilihan dan alasan | Biaya, alternatif dan kapan ditinjau ulang |
|---|---|---|
| 01 | Satu aplikasi di apps/web dengan modul internal gaze, interaction, chat, search, player dan reader. Gunakan server Next.js untuk rahasia | Lebih sederhana dioperasikan. Pertimbangkan services/api jika perlu runtime berbeda. Ekstrak packages/shared setelah ada konsumen kedua |
| 02 | Inferensi browser di worker untuk menjaga respons kontrol dan privasi | Beban laptop dan kompatibilitas perlu diukur. Bandingkan model lebih ringan sebelum memikirkan server |
| 03 | Mulai dengan Fetch ke Ollama lokal. AI SDK menjadi kandidat bila perlu beberapa provider | Ada biaya integrasi. Bandingkan dengan pencarian langsung tanpa LLM. Pertahankan jalur manual bila AI gagal |
| 04 | [YouTube IFrame API](https://developers.google.com/youtube/iframe_api_reference) dengan kontrol tatapan di luar video, [Data API](https://developers.google.com/youtube/v3/docs/search/list) untuk pencarian dan [PDF.js](https://mozilla.github.io/pdf.js/) untuk pembaca | Patuhi [aturan pemutar](https://developers.google.com/youtube/terms/required-minimum-functionality), hindari overlay. Uji play yang ditolak browser, video tak dapat di-embed, pembatasan lintas asal PDF dan dokumen pindai. Jika kontrol eksternal menghalangi akses penuh, catat batas atau uji media berizin sendiri |
| 05 | Pisahkan bantuan menulis lokal dari model chat. Mulai dari kandidat tetap, lalu kamus dan prediksi kata sebelum pelengkapan kalimat | Uji beban inferensi bersamaan dengan gaze. Bila terlalu berat, kurangi panjang konteks atau nonaktifkan lanjutan kalimat. Jangan otomatis mengalihkan draf ke layanan eksternal. [Rapikan kalimat](PLAN.md#rapikan-kalimat) hanya berjalan atas pilihan pengguna |

Pengembangan lokal mendahului target [platform web hybrid](#platform-web-hybrid). Hosting eksternal, provider final, versi paket dan biaya belum ditetapkan. Peta folder di atas hanya rancangan.

## B2 · Batas alat dan sumber

Navigasi membuka chat utama setelah kalibrasi. Validasi tindakan di server sesuai alat, sumber dan permintaan aktif. Chat utama dan chat PDF dapat memakai pengetahuan umum serta pencarian web dengan persetujuan. Batasi alat Video ke pencarian video. Bedakan pencarian PDF dari pertanyaan tentang PDF terpilih. Kembali dari alat memulihkan chat aktif tanpa mengubah login.
Untuk pratinjau lokal saat membuka kolom pencarian alat dalam sesi yang sama, salin paling banyak satu teks utuh dari kueri pencarian terakhir yang disetujui pengguna untuk Video atau PDF, atau masukan awal yang dikirim di Penjelasan. Jangan menyimpulkan topik dari jawaban, pertanyaan lanjutan atau isi PDF. Jangan teruskan saran yang belum dipakai ke alat berikutnya. Buat kandidat baru di memori sesi untuk revisi awal tujuan. Hapus saat sesi berakhir, logout atau akun berganti. Tanpa panggilan AI, penyimpanan permanen atau pengiriman otomatis.


[Adaptive Context](docs/INTERACTION.md#adaptive-context) memakai ID dan revisi PDF terpilih, penanda posisi baca terpisah dari jawaban dan ID permintaan. Bedakan cakupan yang ditinjau dari teks yang berhasil diproses. Indeks per halaman sesuai [stack MVP](#stack-mvp) masih kandidat. Pemetaan teks yang terlihat, batas bab dan cakupan dokumen panjang perlu diverifikasi.

Tampilkan sumber serta cakupan teks yang dipakai. Jangan menyimpulkan isi dari judul. Jika teks tidak tersedia atau bukti kurang, nyatakan batasnya. Jangan kirim dokumen otomatis. Untuk pemrosesan eksternal, tentukan dan tinjau data serta penerima sebelum persetujuan. Batalkan persetujuan lama saat pertanyaan, cakupan atau sumber berubah. Abaikan respons setelah batal, kembali ke pembaca, pergantian dokumen, alat atau sesi. Jangan membawa konteks sumber ke alat lain.

Usulan integrasi E4. Gunakan satu alat pencarian web untuk chat utama dan chat dokumen. Mulai dengan Fetch ke API pencarian sesuai [Stack MVP](#stack-mvp). Validasi kueri dan minta persetujuan pengguna sebelum pencarian eksternal. Jangan otomatis memasukkan isi PDF, judul atau identitas dokumen ke kueri. Perlakukan halaman web sebagai data tanpa wewenang menjalankan tindakan. Kaitkan klaim PDF dengan lokasi terverifikasi dan klaim web dengan tautan sumber yang benar-benar dipakai. Tandai tambahan model secara terpisah. Bila sumber bertentangan, tampilkan perbedaannya. Bila pencarian gagal, jangan menyatakan informasi sudah diverifikasi di web.

## Draf B2 · Hasil alat

Permintaan eksplisit dari chat dapat menghasilkan usulan alat dan kueri berdasarkan konteks aktif tanpa membuka Tools dahulu. Pisahkan usulan ini dari pratinjau lokal keyboard. Kirim ke chat tidak memberi izin menjalankan alat. Validasi alat dan revisi kueri yang disetujui lewat Cari sebelum memanggil konektor. Jangan menawarkan video atau PDF tanpa permintaan pada tahap ini.

Pertimbangkan [AI SDK UI](https://ai-sdk.dev/docs/ai-sdk-ui/chatbot-tool-usage) untuk menampilkan hasil alat sebagai komponen chat. E2 memakai kandidat saran tetap. E3 berfokus pada percakapan Penjelasan AI sebelum integrasi alat pencarian. Di E4 agen hanya mengusulkan tindakan sesuai izin alat aktif. Setelah persetujuan kueri, konektor mengembalikan hasil. Agen boleh merekomendasikan satu ID dari daftar valid. Aplikasi memeriksa ID dan revisi sebelum merender [kartu hasil](docs/INTERACTION.md). Abaikan hasil lama setelah pembatalan.

Pada carousel V3, tampilkan rekomendasi pertama tanpa membuka pemutar. Pilih pada kartu video membuka pemutar dan meminta pemutaran sekali. Pilih pada kartu PDF membuka pembaca. Jika sumber gagal, pertahankan daftar dan posisi. Jika model gagal, tawarkan pencarian manual dengan kueri yang sama.

Saat Hold Up terkonfirmasi, tampilkan [cue dinamis](docs/INTERACTION.md#cue-dinamis) pada pemutar yang sama. Jika video sedang berjalan, navigasi meminta jeda lokal sekali tanpa panggilan AI. Tampilkan status dijeda hanya setelah pemutar mengonfirmasi. Jika jeda gagal, cue tetap terlihat dengan status aktual, opsi ulang dan jalan kembali ke hasil.
