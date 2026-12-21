# ViWash — Sistem Manajemen Laundry (UTS Milestone 1: Minggu 1–8)

MVP full-stack serverless berbasis **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, **Framer Motion**, **Supabase (PostgreSQL + Auth + RLS)**, dan **Zod**.

## Setup Cepat

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Salin file environment:**
   ```bash
   cp .env.example .env.local
   ```
   Isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `SUPABASE_SERVICE_ROLE_KEY` dari dashboard Supabase Anda.

3. **Jalankan migrasi database:**
   Buka **Supabase SQL Editor**, tempel dan jalankan isi file [`supabase/schema.sql`](./supabase/schema.sql).

4. **Jalankan server development:**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000`.

5. **Generate tipe TypeScript dari Supabase (opsional):**
   ```bash
   npm run typegen
   ```

## Pengujian REST API (cURL)

```bash
# 1. Daftar layanan (publik)
curl http://localhost:3000/api/v1/services

# 2. Daftar pesanan (wajib Bearer JWT dari Supabase Auth)
curl -H "Authorization: Bearer <ACCESS_TOKEN>" \
  "http://localhost:3000/api/v1/orders?status=antri&page=1"

# 3. Buat pesanan baru
curl -X POST http://localhost:3000/api/v1/orders \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"service_id":"<UUID_SERVICE>","weight_or_qty":3,"notes":"Pisah warna"}'
```

## Validasi Skema dengan Zod (`src/lib/validations/`)

Seluruh batas input aplikasi (Environment Variables, Form Server Actions, REST API Payload, URL Params/UUID, dan Query Filter) divalidasi secara ketat menggunakan **Zod**:

- `env.ts` — Validasi environment variables publik & server (`getPublicEnv`, `getServerEnv`).
- `auth.ts` — Validasi login/register email-sandi, Magic Link, dan query callback OAuth (`authCallbackQuerySchema`).
- `order.ts` — Validasi pembuatan pesanan (`createOrderSchema`), pembaruan status (`updateOrderStatusSchema`), parameter UUID (`orderIdSchema`), dan filter pencarian/pagination (`orderFilterQuerySchema`).
- `service.ts` — Validasi pembuatan & pembaruan katalog layanan laundry (`createServiceSchema`, `updateServiceSchema`, `serviceIdSchema`).
- `tag.ts` — Validasi label pesanan & format warna hex (`createTagSchema`).
- `profile.ts` — Validasi pembaruan profil pelanggan & peran pengguna (`updateProfileSchema`, `userRoleSchema`).
- `index.ts` — Barrel export untuk seluruh skema dan tipe hasil inferensi (`z.infer`).

## Hak Akses Berbasis Peran (RBAC)

- **Member (Pelanggan):** Dapat membuat pesanan laundry baru dan memantau progres 5 tahap cucian (*Antri → Dicuci → Setrika → Siap Diambil → Selesai*), tetapi **tidak memiliki akses** untuk mengubah status maupun menghapus pesanan (baik di UI, Server Actions, REST API `PATCH`/`DELETE`, maupun Supabase RLS).
- **Admin:** Memiliki kontrol penuh atas antrian operasional semua pelanggan, pembaruan status cucian (*Optimistic UI*), penghapusan pesanan, serta penambahan katalog layanan.

## Git Milestone Tag (UTS)

```bash
git add .
git commit -m "feat: ViWash MVP UTS Milestone 1 (Minggu 1-8)"
git tag -a v1.0-uts -m "UTS Milestone 1: ViWash MVP"
```
