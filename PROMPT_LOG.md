# Log Prompt & Implementasi per Pertemuan — ViWash

Dokumentasi prompt pengembangan aplikasi **ViWash** (`https://viwash-headlesscms.vercel.app/`) yang disusun berurutan dari **Pertemuan 1 sampai Pertemuan 15**.

---

## Pertemuan 1 — Fondasi Serverless & Konfigurasi Environment
**Prompt:**
> Siapkan fondasi proyek Next.js untuk sistem manajemen laundry ViWash beserta validasi environment variable (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`) menggunakan Zod agar error konfigurasi langsung terdeteksi dengan pesan yang jelas.

**Hasil Implementasi:**
- Struktur proyek Next.js App Router, `.env.example`, `.env.local`, dan validasi env di `src/lib/validations/env.ts`.

---

## Pertemuan 2 — Next.js App Router, RSC & Desain UI (Figma → Sakura Light Mode)
**Prompt:**
> Rombak UI dan alur proyek ViWash mengikuti desain Figma (`ETDRRNKHoWNdcpySrwTlwX`: Beranda, Masuk, Papan pesanan, Pesanan baru, Detail pesanan, dan referensi gaya chat) menggunakan font Gabarito. Lalu seragamkan seluruh aplikasi ke tema Sakura Light Mode (`#FCE7F3`, `#BE185D`, `#500724`, `#FDF2F8`, `#FBCFE8`), ubah judul Beranda menjadi "Urus cucian semudah balas chat.", dan tambahkan dekorasi ringan identitas laundry (gelembung sabun mengapung CSS murni, gelombang air SVG, dan ikon tahapan).

**Hasil Implementasi:**
- Route groups `(auth)` dan `(dashboard)`, pemisahan Server/Client Components, `src/app/globals.css`, `src/app/page.tsx`, `src/components/ui/soap-bubbles.tsx`, serta tema seragam di seluruh halaman.

---

## Pertemuan 3 — Server Actions, React Form Hooks & Validasi Zod
**Prompt:**
> Gunakan Server Actions (`'use server'`), `useActionState`, `useFormStatus`, dan validasi Zod untuk seluruh form (autentikasi, pembuatan pesanan, koreksi pesanan, manajemen layanan, dan pengaturan profil) tanpa percaya data mentah dari browser.

**Hasil Implementasi:**
- `src/actions/` (`auth.ts`, `orders.ts`, `services.ts`, `profiles.ts`) dan skema validasi di `src/lib/validations/`.

---

## Pertemuan 4 — Database Relasional PostgreSQL & Supabase
**Prompt:**
> Pelajari skema database relasional PostgreSQL di `supabase/schema.sql`, lalu buat file migrasi beserta file rollback-nya (tanpa dijalankan otomatis) untuk menambah peran `kasir`, kolom `customer_name` dan `customer_phone` (nullable agar data lama aman), serta status `menunggu_ditimbang` dengan `weight_or_qty` nullable.

**Hasil Implementasi:**
- 5 tabel relasional UUID (`profiles`, `services`, `orders`, `tags`, `order_tags`), B-Tree indexes, dan file migrasi + rollback di `supabase/migrations/`.

---

## Pertemuan 5 — Autentikasi, Otorisasi & Pengaturan Akun
**Prompt:**
> Pertahankan Unified Auth Portal (GitHub OAuth, Email/Sandi, Magic Link) dengan tombol GitHub yang jelas sebagai tombol dan teks di tengah. Tambahkan input Nama pada form pendaftaran, serta modal Pengaturan Akun dengan dua tab: Profil (ubah Nama & Nomor HP) dan Kata Sandi (verifikasi kata sandi lama sebelum mengganti ke kata sandi baru, lengkap dengan tombol peek/tampilkan sandi).

**Hasil Implementasi:**
- `src/components/auth/auth-portal.tsx`, `src/app/auth/callback/route.ts`, `src/actions/auth.ts` (`changePassword`), `src/actions/profiles.ts` (`updateOwnProfile`), dan modal pengaturan akun di `src/components/layout/dashboard-sidebar.tsx`.

---

## Pertemuan 6 — Integrasi CRUD End-to-End & Multi-Role (Admin, Kasir, Pelanggan)
**Prompt:**
> Terapkan sistem peran Admin, Kasir, dan Pelanggan (`member`). Pelanggan setelah login diarahkan ke `/order` (pesan cucian gaya chat tanpa isi berat, harga tampil di tombol layanan, nomor HP otomatis dari pesanan terakhir) dan `/my-orders`. Kasir mengakses Papan pesanan, Pesanan baru (`/orders/new`), dan Detail pesanan (`/orders/[id]`). Admin mendapat tambahan Layanan & harga (`/services`), Kelola kasir (`/cashiers`, dipisah tabel Admin & Kasir vs Pelanggan), Ringkasan (`/summary`), dan pembatalan pesanan.

**Hasil Implementasi:**
- Dual arsitektur (Server Actions + REST API `/api/v1/orders` & `/api/v1/services`), pencarian URL state (`searchParams`), dan navigasi sidebar/bottom-tab berbasis peran.

---

## Pertemuan 7 — Advanced UI/UX 1 (Form, Mobile & Loading States)
**Prompt:**
> Rombak `/orders/new` menjadi satu kartu putih berisi tiga bagian (Pelanggan, Layanan, Catatan) dengan segmented control Kiloan/Satuan, kartu pilihan layanan, input jumlah kosong dengan tombol `-`/`+`, keterangan label tidak mengubah harga/waktu, serta panel estimasi sticky yang menampilkan perkiraan selesai (hari & jam) dan tombol Simpan yang menyebut data yang masih kurang. Ubah navigasi HP menjadi floating bottom tab bar, jadikan `/order` pas satu layar (`100dvh`), dan tambahkan skeleton loading khusus.

**Hasil Implementasi:**
- `src/components/orders/chat-order-builder.tsx`, `src/app/(dashboard)/loading.tsx`, `src/app/(dashboard)/order/loading.tsx`, toast `sonner`, dan responsivitas layar `360px`–`1440px`.

---

## Pertemuan 8 — UTS (Milestone 1: Prototype End-to-End)
**Prompt:**
> Pastikan alur penuh end-to-end berjalan mulus: Beranda hanya untuk yang belum login, setelah masuk langsung ke halaman sesuai peran; pesanan dari pelanggan masuk papan kasir sebagai `Menunggu ditimbang`; kasir menimbang berat lalu pesanan masuk `Antri` hingga `Selesai` (hilang dari papan); serta perbaiki seluruh error TypeScript saat `npm run build`.

**Hasil Implementasi:**
- Alur penuh Pelanggan → Kasir → Admin terintegrasi dengan bon struk dan tombol `Salin bon` 1-klik.

---

## Pertemuan 9 — Advanced UI/UX 2 (Interaktivitas Papan & Detail Pesanan)
**Prompt:**
> Poles Detail pesanan menjadi dua kolom di layar lebar (status di kiri, rincian di kanan), sidebar tetap menandai Papan pesanan, riwayat status diberi jam, tampilkan isian berat sebagai aksi utama saat `Menunggu ditimbang`, seragamkan istilah "Disetrika" dengan ikon setrika, larang kembali ke `Menunggu ditimbang` di UI dan server, serta minta konfirmasi saat mundur atau lompat status.

**Hasil Implementasi:**
- `src/components/orders/order-board-card.tsx` (ubah status langsung dari kartu), `src/components/orders/order-status-history.tsx` (`useOptimistic` + konfirmasi), `src/app/(dashboard)/orders/[id]/page.tsx`, dan validasi server di `src/actions/orders.ts`.

---

## Pertemuan 10 — Manajemen Media & Aset Ringan
**Prompt:**
> Gunakan aset vektor ringan tanpa ketergantungan CDN eksternal tambahan agar aplikasi tetap cepat dan mudah di-deploy.

**Hasil Implementasi:**
- Favicon SVG `src/app/icon.svg`, gelombang air SVG inline di `src/app/page.tsx`, ikon setrika SVG di `src/app/(dashboard)/dashboard/page.tsx`, dan animasi gelembung sabun CSS GPU (`translate3d` + `prefers-reduced-motion`).

---

## Pertemuan 11 — Supabase Real-time
**Prompt:**
> Tambahkan pembaruan status pesanan secara langsung tanpa refresh manual menggunakan Supabase Realtime (`postgres_changes`) pada papan pesanan dan halaman pesanan pelanggan.

**Hasil Implementasi:**
- `src/components/orders/realtime-orders-listener.tsx` dan `src/components/orders/my-orders-auto-refresh.tsx` pada `/dashboard` dan `/my-orders`.

---

## Pertemuan 12 — Keamanan Database (RLS & Trigger PostgreSQL)
**Prompt:**
> Perkuat keamanan langsung di database:
> 1. Cegah user mengubah `profiles.role` saat `INSERT` maupun `UPDATE` lewat trigger `SECURITY DEFINER` dengan `search_path` terkunci.
> 2. Cegah admin terakhir menurunkan perannya sendiri.
> 3. Hitung `total_price`, isi `due_at`, dan paksa status awal pesanan langsung lewat trigger PostgreSQL agar tidak bisa dimanipulasi lewat API Supabase.

**Hasil Implementasi:**
- `is_admin()`, `is_staff()`, `guard_profile_role_change()`, `enforce_order_integrity()`, dan kebijakan RLS ketat di `supabase/migrations/`.

---

## Pertemuan 13 — Optimasi Performa, Caching & Error Boundaries
**Prompt:**
> Optimalkan `proxy.ts` agar tidak memanggil `supabase.auth.getUser()` jika tidak ada cookie sesi, gunakan `React.cache()` untuk deduplikasi query profil per-request, dan lengkapi global error boundary.

**Hasil Implementasi:**
- Fast-path cookie check di `src/proxy.ts`, `src/lib/supabase/current-user.ts` (`React.cache()`), `src/app/error.tsx`, `src/app/global-error.tsx`, dan `src/app/not-found.tsx`.

---

## Pertemuan 14 — Otomasi Serverless (Vercel Cron Jobs & Webhooks)
**Prompt:**
> Buat endpoint Vercel Cron Job untuk ringkasan harian (`/api/cron/daily-summary`) dan endpoint Webhook pesanan (`/api/webhooks/orders`) yang dilindungi secret header.

**Hasil Implementasi:**
- `vercel.json`, `src/app/api/cron/daily-summary/route.ts` (`CRON_SECRET`), dan `src/app/api/webhooks/orders/route.ts` (`WEBHOOK_SECRET`).

---

## Pertemuan 15 — Finalisasi Proyek, Code Review & SEO
**Prompt:**
> Lengkapi metadata SEO & OpenGraph pada `layout.tsx`, buat dynamic OpenGraph Image (`opengraph-image.tsx`) bertema Sakura Light, serta tambahkan `robots.ts` dan `sitemap.ts`.

**Hasil Implementasi:**
- `src/app/layout.tsx` (`metadataBase`, `openGraph`, `twitter`, `viewport.themeColor`), `src/app/opengraph-image.tsx`, `src/app/robots.ts`, dan `src/app/sitemap.ts`.
