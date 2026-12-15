-- CreateTable
CREATE TABLE `User` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `passwordSementara` BOOLEAN NOT NULL DEFAULT true,
    `role` ENUM('ADMIN', 'SUPER_ADMIN', 'KEPSEK', 'KURIKULUM', 'GURU', 'SISWA') NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'Aktif',
    `nama` VARCHAR(191) NOT NULL,
    `nik` VARCHAR(191) NULL,
    `nis` VARCHAR(191) NULL,
    `semester` VARCHAR(191) NULL,
    `jenisKelamin` VARCHAR(191) NULL,
    `tanggalLahir` DATETIME(3) NULL,
    `fotoProfil` VARCHAR(191) NULL,
    `deskripsi` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `kelasReferensiId` VARCHAR(191) NULL,

    UNIQUE INDEX `User_email_key`(`email`),
    UNIQUE INDEX `User_nik_key`(`nik`),
    UNIQUE INDEX `User_nis_key`(`nis`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LoginAktivitas` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `tanggal` DATE NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `LoginAktivitas_tanggal_idx`(`tanggal`),
    UNIQUE INDEX `LoginAktivitas_userId_tanggal_key`(`userId`, `tanggal`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Jurusan` (
    `id` VARCHAR(191) NOT NULL,
    `nama` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `Jurusan_nama_key`(`nama`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `KelasReferensi` (
    `id` VARCHAR(191) NOT NULL,
    `label` VARCHAR(191) NOT NULL,
    `jenjang` VARCHAR(191) NOT NULL,
    `tingkat` INTEGER NULL,
    `rombel` VARCHAR(191) NULL,
    `jurusanId` VARCHAR(191) NULL,

    UNIQUE INDEX `KelasReferensi_label_key`(`label`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Kelas` (
    `id` VARCHAR(191) NOT NULL,
    `judul` VARCHAR(191) NOT NULL,
    `deskripsi` VARCHAR(191) NULL,
    `kelasReferensiId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Kelas_kelasReferensiId_key`(`kelasReferensiId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `KelasSiswa` (
    `id` VARCHAR(191) NOT NULL,
    `kelasId` VARCHAR(191) NOT NULL,
    `siswaId` VARCHAR(191) NOT NULL,
    `joinedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `KelasSiswa_kelasId_siswaId_key`(`kelasId`, `siswaId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Mapel` (
    `id` VARCHAR(191) NOT NULL,
    `nama` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `Mapel_nama_key`(`nama`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `KelasGuruMapel` (
    `id` VARCHAR(191) NOT NULL,
    `kelasId` VARCHAR(191) NOT NULL,
    `guruId` VARCHAR(191) NOT NULL,
    `mapelId` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `KelasGuruMapel_kelasId_guruId_mapelId_key`(`kelasId`, `guruId`, `mapelId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Pengumuman` (
    `id` VARCHAR(191) NOT NULL,
    `kelasId` VARCHAR(191) NOT NULL,
    `authorId` VARCHAR(191) NOT NULL,
    `isi` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Berkas` (
    `id` VARCHAR(191) NOT NULL,
    `namaFile` VARCHAR(191) NOT NULL,
    `mime` VARCHAR(191) NOT NULL,
    `ukuran` INTEGER NOT NULL,
    `data` LONGBLOB NOT NULL,
    `uploaderRole` VARCHAR(191) NOT NULL,
    `uploaderId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Berkas_uploaderId_createdAt_idx`(`uploaderId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Lampiran` (
    `id` VARCHAR(191) NOT NULL,
    `pengumumanId` VARCHAR(191) NOT NULL,
    `tipe` VARCHAR(191) NOT NULL,
    `url` VARCHAR(191) NOT NULL,
    `judul` VARCHAR(191) NULL,
    `thumbnail` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Materi` (
    `id` VARCHAR(191) NOT NULL,
    `creatorId` VARCHAR(191) NOT NULL,
    `accessToken` VARCHAR(191) NOT NULL,
    `judul` VARCHAR(191) NOT NULL,
    `tipe` VARCHAR(191) NOT NULL,
    `url` VARCHAR(191) NOT NULL,
    `deskripsi` VARCHAR(191) NULL,
    `mapelId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Materi_accessToken_key`(`accessToken`),
    INDEX `Materi_mapelId_idx`(`mapelId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MateriKelas` (
    `id` VARCHAR(191) NOT NULL,
    `materiId` VARCHAR(191) NOT NULL,
    `kelasId` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `MateriKelas_materiId_kelasId_key`(`materiId`, `kelasId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SiswaMateriAccess` (
    `id` VARCHAR(191) NOT NULL,
    `siswaId` VARCHAR(191) NOT NULL,
    `materiId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `SiswaMateriAccess_materiId_idx`(`materiId`),
    UNIQUE INDEX `SiswaMateriAccess_siswaId_materiId_key`(`siswaId`, `materiId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Tugas` (
    `id` VARCHAR(191) NOT NULL,
    `creatorId` VARCHAR(191) NOT NULL,
    `accessToken` VARCHAR(191) NOT NULL,
    `judul` VARCHAR(191) NOT NULL,
    `isi` VARCHAR(191) NULL,
    `mapelId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `publishedAt` DATETIME(3) NULL,
    `deadlineAt` DATETIME(3) NULL,
    `deadlineDurationMinutes` INTEGER NULL,

    UNIQUE INDEX `Tugas_accessToken_key`(`accessToken`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LampiranTugas` (
    `id` VARCHAR(191) NOT NULL,
    `tugasId` VARCHAR(191) NOT NULL,
    `tipe` VARCHAR(191) NOT NULL,
    `url` VARCHAR(191) NOT NULL,
    `judul` VARCHAR(191) NULL,
    `thumbnail` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TugasKelas` (
    `id` VARCHAR(191) NOT NULL,
    `tugasId` VARCHAR(191) NOT NULL,
    `kelasId` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `TugasKelas_tugasId_kelasId_key`(`tugasId`, `kelasId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SiswaTugasAccess` (
    `id` VARCHAR(191) NOT NULL,
    `siswaId` VARCHAR(191) NOT NULL,
    `tugasId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `SiswaTugasAccess_tugasId_idx`(`tugasId`),
    UNIQUE INDEX `SiswaTugasAccess_siswaId_tugasId_key`(`siswaId`, `tugasId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TugasSubmission` (
    `id` VARCHAR(191) NOT NULL,
    `tugasId` VARCHAR(191) NOT NULL,
    `siswaId` VARCHAR(191) NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'BELUM',
    `submittedAt` DATETIME(3) NULL,
    `isPracticeAttempt` BOOLEAN NOT NULL DEFAULT false,
    `jawabanText` TEXT NULL,
    `nilai` DOUBLE NULL,

    INDEX `TugasSubmission_isPracticeAttempt_idx`(`isPracticeAttempt`),
    UNIQUE INDEX `TugasSubmission_tugasId_siswaId_key`(`tugasId`, `siswaId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LampiranTugasSubmission` (
    `id` VARCHAR(191) NOT NULL,
    `submissionId` VARCHAR(191) NOT NULL,
    `tipe` VARCHAR(191) NOT NULL,
    `url` VARCHAR(191) NOT NULL,
    `judul` VARCHAR(191) NULL,
    `thumbnail` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Asesmen` (
    `id` VARCHAR(191) NOT NULL,
    `creatorId` VARCHAR(191) NOT NULL,
    `accessToken` VARCHAR(191) NOT NULL,
    `judul` VARCHAR(191) NOT NULL,
    `tipe` ENUM('KUIS', 'UJIAN') NOT NULL,
    `mapelId` VARCHAR(191) NULL,
    `durasiMenit` INTEGER NULL,
    `deskripsi` VARCHAR(191) NULL,
    `status` ENUM('PROSES', 'SELESAI') NOT NULL DEFAULT 'PROSES',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `publishedAt` DATETIME(3) NULL,
    `deadlineAt` DATETIME(3) NULL,
    `deadlineDurationMinutes` INTEGER NULL,

    UNIQUE INDEX `Asesmen_accessToken_key`(`accessToken`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SiswaAsesmenAccess` (
    `id` VARCHAR(191) NOT NULL,
    `siswaId` VARCHAR(191) NOT NULL,
    `asesmenId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `SiswaAsesmenAccess_asesmenId_idx`(`asesmenId`),
    UNIQUE INDEX `SiswaAsesmenAccess_siswaId_asesmenId_key`(`siswaId`, `asesmenId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AsesmenKelas` (
    `id` VARCHAR(191) NOT NULL,
    `asesmenId` VARCHAR(191) NOT NULL,
    `kelasId` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `AsesmenKelas_asesmenId_kelasId_key`(`asesmenId`, `kelasId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Soal` (
    `id` VARCHAR(191) NOT NULL,
    `asesmenId` VARCHAR(191) NOT NULL,
    `urutan` INTEGER NOT NULL,
    `tipe` ENUM('PILIHAN_GANDA', 'CHECKBOX', 'ESSAY') NOT NULL,
    `pertanyaan` VARCHAR(191) NOT NULL,
    `gambar` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `OpsiJawaban` (
    `id` VARCHAR(191) NOT NULL,
    `soalId` VARCHAR(191) NOT NULL,
    `teks` VARCHAR(191) NOT NULL,
    `isBenar` BOOLEAN NOT NULL DEFAULT false,
    `urutan` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Submission` (
    `id` VARCHAR(191) NOT NULL,
    `asesmenId` VARCHAR(191) NOT NULL,
    `siswaId` VARCHAR(191) NOT NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'BELUM',
    `submittedAt` DATETIME(3) NULL,
    `nilaiAkhir` DOUBLE NULL,
    `mulaiPada` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `soalOrder` VARCHAR(191) NULL,
    `tabSwitchCount` INTEGER NOT NULL DEFAULT 0,
    `isPracticeAttempt` BOOLEAN NOT NULL DEFAULT false,

    INDEX `Submission_isPracticeAttempt_idx`(`isPracticeAttempt`),
    UNIQUE INDEX `Submission_asesmenId_siswaId_key`(`asesmenId`, `siswaId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `JawabanSiswa` (
    `id` VARCHAR(191) NOT NULL,
    `submissionId` VARCHAR(191) NOT NULL,
    `soalId` VARCHAR(191) NOT NULL,
    `jawabanEssay` VARCHAR(191) NULL,
    `nilaiSoal` DOUBLE NULL,
    `raguRagu` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `JawabanOpsi` (
    `id` VARCHAR(191) NOT NULL,
    `jawabanSiswaId` VARCHAR(191) NOT NULL,
    `opsiJawabanId` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `User_kelasReferensiId_fkey` FOREIGN KEY (`kelasReferensiId`) REFERENCES `KelasReferensi`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LoginAktivitas` ADD CONSTRAINT `LoginAktivitas_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `KelasReferensi` ADD CONSTRAINT `KelasReferensi_jurusanId_fkey` FOREIGN KEY (`jurusanId`) REFERENCES `Jurusan`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Kelas` ADD CONSTRAINT `Kelas_kelasReferensiId_fkey` FOREIGN KEY (`kelasReferensiId`) REFERENCES `KelasReferensi`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `KelasSiswa` ADD CONSTRAINT `KelasSiswa_kelasId_fkey` FOREIGN KEY (`kelasId`) REFERENCES `Kelas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `KelasSiswa` ADD CONSTRAINT `KelasSiswa_siswaId_fkey` FOREIGN KEY (`siswaId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `KelasGuruMapel` ADD CONSTRAINT `KelasGuruMapel_kelasId_fkey` FOREIGN KEY (`kelasId`) REFERENCES `Kelas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `KelasGuruMapel` ADD CONSTRAINT `KelasGuruMapel_guruId_fkey` FOREIGN KEY (`guruId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `KelasGuruMapel` ADD CONSTRAINT `KelasGuruMapel_mapelId_fkey` FOREIGN KEY (`mapelId`) REFERENCES `Mapel`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Pengumuman` ADD CONSTRAINT `Pengumuman_kelasId_fkey` FOREIGN KEY (`kelasId`) REFERENCES `Kelas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Pengumuman` ADD CONSTRAINT `Pengumuman_authorId_fkey` FOREIGN KEY (`authorId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Berkas` ADD CONSTRAINT `Berkas_uploaderId_fkey` FOREIGN KEY (`uploaderId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Lampiran` ADD CONSTRAINT `Lampiran_pengumumanId_fkey` FOREIGN KEY (`pengumumanId`) REFERENCES `Pengumuman`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Materi` ADD CONSTRAINT `Materi_creatorId_fkey` FOREIGN KEY (`creatorId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Materi` ADD CONSTRAINT `Materi_mapelId_fkey` FOREIGN KEY (`mapelId`) REFERENCES `Mapel`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MateriKelas` ADD CONSTRAINT `MateriKelas_materiId_fkey` FOREIGN KEY (`materiId`) REFERENCES `Materi`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MateriKelas` ADD CONSTRAINT `MateriKelas_kelasId_fkey` FOREIGN KEY (`kelasId`) REFERENCES `Kelas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SiswaMateriAccess` ADD CONSTRAINT `SiswaMateriAccess_siswaId_fkey` FOREIGN KEY (`siswaId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SiswaMateriAccess` ADD CONSTRAINT `SiswaMateriAccess_materiId_fkey` FOREIGN KEY (`materiId`) REFERENCES `Materi`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Tugas` ADD CONSTRAINT `Tugas_creatorId_fkey` FOREIGN KEY (`creatorId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Tugas` ADD CONSTRAINT `Tugas_mapelId_fkey` FOREIGN KEY (`mapelId`) REFERENCES `Mapel`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LampiranTugas` ADD CONSTRAINT `LampiranTugas_tugasId_fkey` FOREIGN KEY (`tugasId`) REFERENCES `Tugas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TugasKelas` ADD CONSTRAINT `TugasKelas_tugasId_fkey` FOREIGN KEY (`tugasId`) REFERENCES `Tugas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TugasKelas` ADD CONSTRAINT `TugasKelas_kelasId_fkey` FOREIGN KEY (`kelasId`) REFERENCES `Kelas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SiswaTugasAccess` ADD CONSTRAINT `SiswaTugasAccess_siswaId_fkey` FOREIGN KEY (`siswaId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SiswaTugasAccess` ADD CONSTRAINT `SiswaTugasAccess_tugasId_fkey` FOREIGN KEY (`tugasId`) REFERENCES `Tugas`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TugasSubmission` ADD CONSTRAINT `TugasSubmission_tugasId_fkey` FOREIGN KEY (`tugasId`) REFERENCES `Tugas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TugasSubmission` ADD CONSTRAINT `TugasSubmission_siswaId_fkey` FOREIGN KEY (`siswaId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LampiranTugasSubmission` ADD CONSTRAINT `LampiranTugasSubmission_submissionId_fkey` FOREIGN KEY (`submissionId`) REFERENCES `TugasSubmission`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Asesmen` ADD CONSTRAINT `Asesmen_creatorId_fkey` FOREIGN KEY (`creatorId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Asesmen` ADD CONSTRAINT `Asesmen_mapelId_fkey` FOREIGN KEY (`mapelId`) REFERENCES `Mapel`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SiswaAsesmenAccess` ADD CONSTRAINT `SiswaAsesmenAccess_siswaId_fkey` FOREIGN KEY (`siswaId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SiswaAsesmenAccess` ADD CONSTRAINT `SiswaAsesmenAccess_asesmenId_fkey` FOREIGN KEY (`asesmenId`) REFERENCES `Asesmen`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AsesmenKelas` ADD CONSTRAINT `AsesmenKelas_asesmenId_fkey` FOREIGN KEY (`asesmenId`) REFERENCES `Asesmen`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AsesmenKelas` ADD CONSTRAINT `AsesmenKelas_kelasId_fkey` FOREIGN KEY (`kelasId`) REFERENCES `Kelas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Soal` ADD CONSTRAINT `Soal_asesmenId_fkey` FOREIGN KEY (`asesmenId`) REFERENCES `Asesmen`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OpsiJawaban` ADD CONSTRAINT `OpsiJawaban_soalId_fkey` FOREIGN KEY (`soalId`) REFERENCES `Soal`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Submission` ADD CONSTRAINT `Submission_asesmenId_fkey` FOREIGN KEY (`asesmenId`) REFERENCES `Asesmen`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Submission` ADD CONSTRAINT `Submission_siswaId_fkey` FOREIGN KEY (`siswaId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `JawabanSiswa` ADD CONSTRAINT `JawabanSiswa_submissionId_fkey` FOREIGN KEY (`submissionId`) REFERENCES `Submission`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `JawabanSiswa` ADD CONSTRAINT `JawabanSiswa_soalId_fkey` FOREIGN KEY (`soalId`) REFERENCES `Soal`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `JawabanOpsi` ADD CONSTRAINT `JawabanOpsi_jawabanSiswaId_fkey` FOREIGN KEY (`jawabanSiswaId`) REFERENCES `JawabanSiswa`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `JawabanOpsi` ADD CONSTRAINT `JawabanOpsi_opsiJawabanId_fkey` FOREIGN KEY (`opsiJawabanId`) REFERENCES `OpsiJawaban`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
