# Belajar Vibe Coding

Fondasi backend API menggunakan **Bun**, **ElysiaJS**, **Drizzle ORM**, dan **MySQL**.

## Prasyarat
- [Bun](https://bun.sh/) (v1.x atau lebih baru)
- MySQL server yang sedang berjalan (lokal atau remote)

## Struktur Folder
```text
.
├── drizzle.config.ts       # Konfigurasi Drizzle Kit
├── .env.example            # Contoh environment variables
├── package.json
├── tsconfig.json
└── src/
    ├── index.ts            # Entry point server ElysiaJS
    ├── db/
    │   ├── index.ts        # Koneksi pool MySQL, Drizzle instance, & ping helper
    │   └── schema.ts       # Definisi schema/tabel (contoh: users)
    └── routes/
        └── health.ts       # Endpoint health check (/health & /health/db)
```

## Setup Awal
1. Install dependency:
   ```bash
   bun install
   ```
2. Salin file contoh environment variable:
   ```bash
   cp .env.example .env
   ```
3. Sesuaikan nilai `DATABASE_URL` dan `PORT` di `.env` dengan konfigurasi MySQL lokal Anda, lalu pastikan database yang dituju sudah dibuat di MySQL.
4. (Opsional) Push schema contoh ke database:
   ```bash
   bun run db:push
   ```

## Menjalankan Aplikasi
- Mode development (watch):
  ```bash
  bun run dev
  ```
- Mode normal:
  ```bash
  bun run start
  ```

## Endpoint Dasar
- `GET /` — Status dasar aplikasi
- `GET /health` — Health check aplikasi
- `GET /health/db` — Cek koneksi ke database MySQL

## Script Tersedia
| Script | Fungsi |
| --- | --- |
| `bun run dev` | Menjalankan server dengan auto-reload |
| `bun run start` | Menjalankan server |
| `bun run typecheck` | Pengecekan tipe TypeScript |
| `bun run db:generate` | Membuat file migrasi Drizzle dari schema |
| `bun run db:migrate` | Menjalankan migrasi ke database MySQL |
| `bun run db:push` | Sinkronisasi langsung schema ke MySQL |
| `bun run db:studio` | Membuka Drizzle Studio |
