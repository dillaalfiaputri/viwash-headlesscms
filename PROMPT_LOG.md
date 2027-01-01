# Log Prompt Pengembangan — ViWash

Dokumentasi prompt yang digunakan selama pengembangan aplikasi **ViWash** (`https://viwash-headlesscms.vercel.app/`).

---

### Prompt 1 — Perombakan UI & Alur Berdasarkan Desain Figma
> Rombak UI dan alur proyek ViWash ini (sistem manajemen laundry, live di https://viwash-headlesscms.vercel.app/) mengikuti desain Figma https://www.figma.com/design/ETDRRNKHoWNdcpySrwTlwX/Untitled (frame 5:2 Beranda, 5:11 Masuk, 5:24 Papan pesanan, 5:56 Pesanan baru, 5:95 Detail pesanan, 3:2 referensi gaya chat). Gunakan font Gabarito dan token warna dari Figma. Pertahankan backend, auth (GitHub, email/sandi, Magic Link), dan data asli di database.

### Prompt 2 — Sistem Peran (Admin & Kasir)
> Terapkan sistem peran admin dan kasir. Kasir dapat mengakses Papan pesanan, Pesanan baru, dan Detail pesanan. Admin mendapat semua akses kasir ditambah halaman Layanan & harga, Kelola kasir, Ringkasan pendapatan, dan pembatalan pesanan. Menu sidebar harus mengikuti peran, hak akses wajib dicek di server dan database (RLS), serta akun yang baru daftar tidak boleh otomatis menjadi admin.

### Prompt 3 — Migrasi Database & Penguatan Keamanan (RLS + Trigger)
> Sebelum migrasi dijalankan, buat file migrasi dan rollback saja dulu dengan syarat keamanan berikut:
> 1. Pastikan user tidak bisa mengubah `profiles.role` miliknya sendiri saat `INSERT` maupun `UPDATE` (trigger `SECURITY DEFINER` dengan `search_path` terkunci).
> 2. Cegah admin terakhir menurunkan perannya sendiri.
> 3. Kolom `customer_name` dan `customer_phone` wajib di form kasir dan nullable di database.
> 4. Hitung `total_price`, isi `due_at`, dan paksa status awal pesanan langsung melalui trigger PostgreSQL agar tidak bisa dimanipulasi lewat API Supabase langsung.

### Prompt 4 — Optimasi Performa Middleware & Server Components
> Optimalkan waktu respons halaman karena `proxy.ts` memanggil `supabase.auth.getUser()` pada setiap request. Lewati `getUser()` jika tidak ada cookie sesi Supabase, dan gunakan `React.cache()` agar query profil tidak dipanggil berulang kali dalam satu request.

### Prompt 5 — Perancangan Ulang Form Pesanan Baru (`/orders/new`)
> Rapikan halaman `/orders/new` menjadi satu kartu putih dengan tiga bagian (Pelanggan, Layanan, Catatan). Gunakan label teks biasa di atas kolom, input putih bergaris tipis dengan fokus hijau tua, segmented control untuk Kiloan/Satuan, kartu pilihan layanan (nama, harga, estimasi jam), jumlah kosong di awal dengan tombol kurang/tambah, tag di bawah catatan dengan judul "Tambahkan ke catatan" beserta keterangan tidak mengubah harga/waktu, dan panel estimasi sticky yang menampilkan perkiraan selesai (hari & jam) serta tombol Simpan yang menyebut data yang masih kurang.

### Prompt 6 — Alur Pelanggan & Status "Menunggu Ditimbang"
> Tambahkan alur login untuk pelanggan (role `member` = Pelanggan). Setelah login, arahkan ke halaman pesan bergaya chat (referensi Figma 3:2) tanpa input berat dengan harga per kg/pcs, serta halaman riwayat pesanan sendiri (`/my-orders`). Pesanan dari pelanggan masuk ke papan kasir/admin sebagai status "Menunggu ditimbang". Buat file migrasi dan rollback-nya terlebih dahulu.

### Prompt 7 — Penyempurnaan Detail Pesanan, Chat Pelanggan & Mobile
> Poles halaman Detail pesanan (dua kolom di layar lebar, sidebar tetap menandai Papan pesanan, riwayat status diberi jam, larang kembali ke "Menunggu ditimbang" di UI dan server, minta konfirmasi saat mundur/lompat status, tampilkan isian berat sebagai aksi utama saat menunggu ditimbang, dan seragamkan istilah "Disetrika"). Poles juga halaman chat pelanggan (harga di tombol layanan, nomor HP berlatar putih dan terisi otomatis dari pesanan terakhir, info kekurangan di bawah tombol Kirim), auto-refresh pada `/my-orders`, serta responsivitas di lebar 360px.

### Prompt 8 — Pembaruan Real-time, Error Boundary & Otomasi Serverless
> Tambahkan pembaruan status pesanan secara langsung menggunakan Supabase Realtime (`postgres_changes`) pada `/dashboard` dan `/my-orders`, lengkapi global error boundary (`global-error.tsx`), serta buat endpoint Vercel Cron Job (`/api/cron/daily-summary`) dan Webhook (`/api/webhooks/orders`) yang dilindungi secret header.

### Prompt 9 — Debugging & Perbaikan Build
> Diagnosis error `Runtime TypeError: Cannot set property message of [object Object] which has only a getter` pada `proxy.ts` saat menjalankan Next.js, perbaiki validasi environment variable di `getPublicEnv()`, dan perbaiki error TypeScript saat `npm run build` di `new-order-form.tsx`, `edit-order-form.tsx`, serta `status-badge.tsx`.

### Prompt 10 — Tema Sakura Light Mode, Navigasi Mobile & Dekorasi Identitas Laundry
> Seragamkan seluruh aplikasi ke tema Sakura Light Mode (`#FCE7F3`, `#BE185D`, `#500724`, `#FDF2F8`, `#FBCFE8`), ubah navigasi mobile menjadi floating bottom tab bar, jadikan halaman `/order` penuh satu layar (`100dvh`) dengan batas pemisah di desktop, tambahkan skeleton loading per halaman, tombol Salin bon, serta dekorasi identitas laundry (gelembung sabun mengapung, gelombang air di beranda, ikon tahapan cucian, dan kilau logo).

---

## Penjelasan Teknis Cara Kerja Dekorasi & Animasi

1. **Gelembung Sabun Mengapung (`src/components/ui/soap-bubbles.tsx` & `src/app/globals.css`)**
   - Menggunakan 10 elemen `<span>` statis yang diposisikan absolut di belakang konten (`pointer-events-none`, `z-0`, konten di `z-10`).
   - Digerakkan murni oleh CSS `@keyframes viwash-bubble-float` memakai `transform: translate3d()` dan `opacity` sehingga diproses langsung oleh **GPU** tanpa *JavaScript loop* dan tanpa memicu *layout reflow*.
   - Setiap gelembung memakai CSS custom properties (`--duration`, `--delay`, `--drift`) agar ritme naik, memudar, dan muncul kembalinya terasa natural.
   - Mendukung aksesibilitas `@media (prefers-reduced-motion: reduce)` sehingga animasi otomatis berhenti pada perangkat yang menonaktifkan animasi.

2. **Gelombang Air Lembut di Beranda (`src/app/page.tsx`)**
   - Menggunakan satu elemen `<svg>` inline ringan (`aria-hidden="true"`, `pointer-events-none`) dengan kurva Bézier (`<path>`) yang menempel di bagian bawah hero untuk memberi nuansa air cucian tanpa memuat file gambar eksternal.

3. **Ikon Identitas Laundry & Tahapan (`src/app/page.tsx`, `src/app/(dashboard)/dashboard/page.tsx`, `src/app/icon.svg`)**
   - Menggunakan ikon vektor ringan dari `lucide-react` (`Sparkles` untuk kilau bersih pada logo & *empty state*, `Clock` untuk Antri, `Waves` untuk Dicuci, `Sparkles` untuk Disetrika, `PackageCheck` untuk Siap Diambil).
   - Favicon (`src/app/icon.svg`) dan warna tab browser (`viewport.themeColor` di `src/app/layout.tsx`) memakai palet Sakura Light agar menyatu dengan tema aplikasi.
