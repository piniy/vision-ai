# E1/F01/S02 · Fondasi web lokal

Pengembang perlu menjalankan aplikasi di laptop sambil mempertahankan [simulasi S01](S01-single-selection.md) tanpa browser. Ikuti [stack MVP](../../../ARCHITECTURE.md#stack-mvp). Root mengelola npm workspaces dan lockfile. Aplikasi di apps/web memiliki halaman statis, tanpa kamera, akun, layanan AI atau alur pengguna baru.

## Kriteria dan verifikasi

- [x] L1 · npm ci dari root memakai satu lockfile. Format, lint, tipe ketat dan build produksi lulus.
- [x] L2 · 52 tes S01 tetap berjalan tanpa Next.js aktif dan menghasilkan riwayat yang sama.
- [x] L3 · Server lokal development dan produksi melayani halaman Vision AI dan CSS. Rute tidak dikenal mengembalikan 404, kemudian halaman utama tetap tersedia.

### Bukti lokal · 26 Desember 2026

- L1 · Windows, Node 24.13.0 dan npm 11.6.2. Sebelum migrasi skrip build tidak ada. Setelah integrasi, npm ci berhasil dari root. Tujuh berkas perlu diformat pada pemeriksaan pertama. Setelah format, pemeriksaan Prettier, TypeScript, ESLint dan build Turbopack lulus. Lihat [perintah](../../../README.md#menjalankan-simulasi-lokal). ESLint 10 di workspace, npm memperingatkan ESLint 9.39.5 yang ikut dipasang untuk kompatibilitas plugin import, react dan jsx-a11y. Periksa kembali saat plugin mendukung ESLint 10.
- L2 · 52/52 tes lulus sebelum dan sesudah migrasi. Seluruh 681 langkah pada .gesture-trace.jsonl identik (SHA-256 F8B1DDCB079CCBD8B413D09BB5A9529F0D55801CC28A8B1EA06F790F399DE6E7).
- L3 · Jalankan Next dev dan start bergantian di 127.0.0.1 (41871 dan 41872). Fetch Node menerima 200 di /, lang id, judul Vision AI, CSS 200 dengan utilitas text-3xl, 404 di /missing-test lalu 200 di /. Server dihentikan. Dev tidak meninggalkan AGENTS.md di workspace.
- L4 dan L5 belum dilakukan. Halaman statis tidak menjalankan gestur, mengakses kamera atau menguji kenyamanan.
