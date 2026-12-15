# NexLearn

LMS sekolah responsif berbasis Next.js App Router, TypeScript, Prisma, dan MySQL/MariaDB.

## Jalankan secara lokal

1. Pastikan MySQL/MariaDB Laragon aktif.
2. Salin `.env.example` menjadi `.env.local`; sesuaikan host, user, password, dan rahasia sesi.
3. Jalankan `npm install`.
4. Jalankan `npm run db:setup` untuk membuat database lokal `NexLearn`, menerapkan migration Prisma, dan menghasilkan Prisma Client.
5. Jalankan `npm run db:seed` untuk menambahkan akun demo dan data kelas awal (idempotent).
6. Jalankan `npm run dev`, lalu buka http://localhost:3000.

`npm run db:setup` dibatasi ke host lokal dan tidak melakukan reset/drop tabel. Untuk mengubah skema, edit `prisma/schema.prisma`, buat migration incremental yang ditinjau dengan `prisma migrate diff`, lalu gunakan `npm run db:setup`.

## Akun demo lokal

| Role | Email | Password |
|---|---|---|
| Guru | guru@lms.sch.id | Dibuat acak saat seed |
| Siswa | siswa@lms.sch.id | Dibuat acak saat seed |

`npm run db:seed` hanya berjalan terhadap database lokal. Jika akun demo belum ada, password acak dicetak sekali di terminal; akun yang sudah ada tidak diubah.

## Akun administratif

Buat akun Super Admin, Admin, Kepsek, dan Kurikulum dengan password acak:

```powershell
npm run db:bootstrap-accounts
```

Username/email sudah ditentukan (`superadmin@lms.sch.id`, `admin@lms.sch.id`, `kepsek@lms.sch.id`, `kurikulum@lms.sch.id`). Password acak hanya ditampilkan setelah akun berhasil dibuat; simpan dengan aman karena tidak dapat dibaca kembali. Perintah ini hanya berjalan untuk database lokal dan melewati akun yang sudah ada tanpa mengubahnya.

Untuk bootstrap akun pada database remote seperti TiDB Cloud, gunakan opt-in eksplisit setelah migration:

```powershell
npm run db:bootstrap-accounts -- --allow-remote
```

Command ini melewati akun yang sudah ada. Gunakan `--rotate-existing` hanya jika memang ingin mengganti password akun yang sudah ada. Untuk TiDB Cloud, pastikan `DB_SSL=true` pada environment migrasi dan deployment. Jangan jalankan seed akun demo pada production.

Untuk mengganti password akun yang sudah ada (misalnya akun demo lama), jalankan secara eksplisit:

```powershell
npm run db:bootstrap-accounts -- --rotate-existing
```

Rotasi mengganti password keempat akun yang sudah ada dengan email cocok, tetapi tidak mengubah nama, role, atau statusnya. Kredensial hanya muncul di terminal.

## Database & Prisma

- Schema: `prisma/schema.prisma`
- Migration lokal: `prisma/migrations/`
- `npm run db:generate` menghasilkan Prisma Client.
- `npm run db:setup` membuat database lokal yang belum ada dan menerapkan migration yang belum dijalankan.
- `npm run db:migrate` menerapkan migration yang sudah dibuat; jangan jalankan untuk production sebelum meninjau backup, baseline, dan migration SQL.
- `npm run db:seed` mengisi data demo tanpa menghapus atau menimpa akun yang ada.
- Untuk database remote yang sudah dibuat, gunakan `npm run db:migrate` (bukan `db:setup`); set `DB_SSL=true` untuk TiDB Cloud.

Konfigurasi `.env` lama (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`) tetap didukung. `DB_NAME` default-nya `NexLearn`. Jangan masukkan kredensial ke Git.

## Struktur source

```text
app/
  api/                    # API routes, autentikasi dan pembelajaran
  dashboard/
    admin/                # administrasi sekolah
    super-admin/          # dashboard dan navigasi Super Admin
    kurikulum/            # materi ajar, evaluasi, dan kalender
    kepsek/               # ringkasan, persetujuan asesmen, dan laporan
    guru/                 # materi, tugas, asesmen, dan penilaian
    siswa/                # pembelajaran, pengumpulan, dan hasil
components/               # komponen UI dan pembelajaran
lib/                      # autentikasi, akses, Prisma dan layanan
prisma/
  migrations/
  schema.prisma
scripts/                  # runner migration lokal dan seeding
```

Submission percobaan Admin/Super Admin ditandai `isPracticeAttempt`, menggunakan user ID masing-masing, dan dikecualikan dari rekap nilai siswa. Tidak ada model atau alur reset/lupa password yang ditambahkan.

## Pembagian area

- Guru membuat tugas/asesmen dan menilai pengumpulan; siswa mengerjakan tugas dan asesmen yang ditujukan ke kelasnya.
- Admin dan Super Admin mengelola tugas sekolah melalui `/dashboard/admin/tugas`; halaman `/dashboard/admin/praktik/*` hanya untuk percobaan dengan akun mereka.
- Kepala sekolah memantau data akademik dan menyetujui asesmen sebelum diterbitkan.
- Kurikulum mengelola materi dan kegiatan kalender akademik. Kalender tersimpan di model `KalenderAkademik`; agenda siswa hanya menampilkan kegiatan sekolah, asesmen, dan tenggat yang tersedia.
- Statistik kehadiran, kelulusan, keuangan, SKS, serta catatan revisi tidak ditampilkan sebagai data nyata karena belum tersedia di model.
- Setiap role memiliki halaman Profil untuk mengubah nama dan deskripsi akun; role dan email tetap dikelola Admin.

## Pemeriksaan

- `npm run typecheck`
- `node scripts/run-prisma.mjs validate`
- `npm run build`
