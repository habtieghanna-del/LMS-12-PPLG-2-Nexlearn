import { prisma } from "./prisma";

type LearningUser = {
  id: string;
  roleId: string;
  kelasReferensiId?: string | null;
};

const iso = (date: Date | null) => (date ? date.toISOString() : null);
const validId = (id: unknown) => (typeof id === "string" && id.length > 0 ? id : null);
const canReadAll = (user: LearningUser) =>
  ["admin", "super-admin", "kepsek", "kurikulum"].includes(user.roleId);
const isAttemptRole = (user: LearningUser) => ["siswa", "admin", "super-admin"].includes(user.roleId);

async function classIdsFor(user: LearningUser) {
  if (user.roleId === "guru") {
    const assignments = await prisma.kelasGuruMapel.findMany({
      where: { guruId: user.id },
      select: { kelasId: true },
    });
    return [...new Set(assignments.map((item) => item.kelasId))];
  }

  if (user.roleId === "siswa") {
    const memberships = await prisma.kelasSiswa.findMany({
      where: { siswaId: user.id },
      select: { kelasId: true },
    });
    if (memberships.length) return memberships.map((item) => item.kelasId);
    if (user.kelasReferensiId) {
      const kelas = await prisma.kelas.findMany({
        where: { kelasReferensiId: user.kelasReferensiId },
        select: { id: true },
      });
      return kelas.map((item) => item.id);
    }
  }
  return [];
}

async function contentWhere(user: LearningUser, type: "materi" | "tugas" | "asesmen") {
  if (canReadAll(user)) return {};
  if (user.roleId === "guru") return { creatorId: user.id };

  const kelasIds = await classIdsFor(user);
  const publication =
    type === "materi"
      ? {}
      : { publishedAt: { not: null, lte: new Date() } };

  return {
    ...publication,
    OR: [
      ...(kelasIds.length ? [{ kelasTujuan: { some: { kelasId: { in: kelasIds } } } }] : []),
      { siswaAccess: { some: { siswaId: user.id } } },
    ],
  };
}

function mapelName(value: { nama: string } | null) {
  return value?.nama ?? "-";
}

/* ---------- MATERI ---------- */
export async function getMateri(user: LearningUser) {
  const rows = await prisma.materi.findMany({
    where: await contentWhere(user, "materi"),
    include: {
      mapel: { select: { nama: true } },
      kelasTujuan: {
        include: { kelas: { include: { kelasReferensi: { select: { label: true } } } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return rows.map((materi) => ({
    id: materi.id,
    judul: materi.judul,
    mataPelajaran: mapelName(materi.mapel),
    kelas: materi.kelasTujuan
      .map((item) => item.kelas.kelasReferensi?.label ?? item.kelas.judul)
      .join(", "),
    jenis: materi.tipe,
    ukuranFile: "-",
    fileUrl: materi.url,
    tanggalUpload: iso(materi.createdAt),
  }));
}

/* ---------- TUGAS ---------- */
export async function getTugas(user: LearningUser) {
  const rows = await prisma.tugas.findMany({
    where: await contentWhere(user, "tugas"),
    include: {
      mapel: { select: { nama: true } },
      kelasTujuan: {
        include: { kelas: { include: { kelasReferensi: { select: { label: true } } } } },
      },
      submission: {
        where: {
          siswaId: user.id,
          isPracticeAttempt: user.roleId !== "siswa",
        },
        select: { status: true, nilai: true },
        take: 1,
      },
    },
    orderBy: [{ deadlineAt: "asc" }, { createdAt: "desc" }],
  });

  return rows.map((tugas) => {
    const submission = tugas.submission[0];
    return {
      id: tugas.id,
      judul: tugas.judul,
      mataPelajaran: mapelName(tugas.mapel),
      deskripsi: tugas.isi ?? "",
      deadline: iso(tugas.deadlineAt),
      status: submission?.status === "DIKUMPULKAN" ? "Sudah Dikumpulkan" : "Belum Dikumpulkan",
      nilai: submission?.nilai ?? null,
      kelas: tugas.kelasTujuan
        .map((item) => item.kelas.kelasReferensi?.label ?? item.kelas.judul)
        .join(", "),
    };
  });
}

export async function kumpulkanTugas(
  user: LearningUser,
  tugasIdRaw: unknown,
  isiJawaban: unknown,
  berkasIdRaw: unknown
) {
  if (!isAttemptRole(user)) return { error: "Tidak diizinkan", status: 403 };
  const tugasId = validId(tugasIdRaw);
  if (!tugasId) return { error: "Tugas tidak ditemukan", status: 404 };

  const tugas = await prisma.tugas.findUnique({
    where: { id: tugasId },
    select: { id: true, publishedAt: true, deadlineAt: true, kelasTujuan: { select: { kelasId: true } } },
  });
  if (!tugas) return { error: "Tugas tidak ditemukan", status: 404 };

  if (user.roleId === "siswa") {
    const kelasIds = await classIdsFor(user);
    const targetIds = tugas.kelasTujuan.map((item) => item.kelasId);
    const allowed = targetIds.some((id) => kelasIds.includes(id));
    const direct = await prisma.siswaTugasAccess.findUnique({
      where: { siswaId_tugasId: { siswaId: user.id, tugasId } },
      select: { id: true },
    });
    const now = new Date();
    if (
      (!allowed && !direct) ||
      !tugas.publishedAt ||
      tugas.publishedAt > now ||
      (tugas.deadlineAt && tugas.deadlineAt < now)
    ) {
      return { error: "Tugas tidak ditemukan", status: 404 };
    }
  }

  const text = String(isiJawaban ?? "").trim().slice(0, 20000);
  let berkas: { id: string; namaFile: string } | null = null;
  if (berkasIdRaw != null && berkasIdRaw !== "") {
    const berkasId = validId(berkasIdRaw);
    berkas = berkasId
      ? await prisma.berkas.findFirst({
          where: { id: berkasId, uploaderId: user.id },
          select: { id: true, namaFile: true },
        })
      : null;
    if (!berkas) return { error: "Lampiran tidak valid", status: 400 };
  }
  if (!text && !berkas) {
    return { error: "Tulis jawaban atau lampirkan file terlebih dahulu.", status: 400 };
  }

  try {
    const submission = await prisma.$transaction(async (tx) => {
      const existing = await tx.tugasSubmission.findUnique({
        where: { tugasId_siswaId: { tugasId, siswaId: user.id } },
        select: { id: true, status: true },
      });
      if (existing?.status === "DIKUMPULKAN") return { conflict: true as const };

      const saved = await tx.tugasSubmission.upsert({
        where: { tugasId_siswaId: { tugasId, siswaId: user.id } },
        create: {
          tugasId,
          siswaId: user.id,
          status: "DIKUMPULKAN",
          submittedAt: new Date(),
          jawabanText: text || null,
          isPracticeAttempt: user.roleId !== "siswa",
          ...(berkas
            ? {
                lampiran: {
                  create: { tipe: "BERKAS", url: `/api/berkas/${berkas.id}`, judul: berkas.namaFile },
                },
              }
            : {}),
        },
        update: {
          status: "DIKUMPULKAN",
          submittedAt: new Date(),
          jawabanText: text || null,
          isPracticeAttempt: user.roleId !== "siswa",
          ...(berkas
            ? {
                lampiran: {
                  deleteMany: {},
                  create: { tipe: "BERKAS", url: `/api/berkas/${berkas.id}`, judul: berkas.namaFile },
                },
              }
            : {}),
        },
        select: { id: true, status: true, submittedAt: true },
      });
      return { conflict: false as const, submission: saved };
    });

    if (submission.conflict) return { error: "Tugas ini sudah dikumpulkan", status: 409 };
    return {
      id: submission.submission.id,
      status: "Sudah Dikumpulkan",
      dikumpulkanPada: iso(submission.submission.submittedAt),
    };
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return { error: "Tugas ini sudah dikumpulkan", status: 409 };
    }
    throw error;
  }
}

/* ---------- UJIAN / KUIS ---------- */
function statusUjian(publishedAt: Date | null, deadlineAt: Date | null, status: string) {
  const now = new Date();
  if (status === "SELESAI" || (deadlineAt && deadlineAt < now)) return "Selesai";
  return publishedAt && publishedAt <= now ? "Tersedia" : "Mendatang";
}

export async function getUjian(user: LearningUser) {
  const rows = await prisma.asesmen.findMany({
    where: await contentWhere(user, "asesmen"),
    include: {
      mapel: { select: { nama: true } },
      kelasTujuan: {
        include: { kelas: { include: { kelasReferensi: { select: { label: true } } } } },
      },
      submission: {
        where: {
          siswaId: user.id,
          isPracticeAttempt: user.roleId !== "siswa",
        },
        select: { nilaiAkhir: true, jumlahBenar: true, jumlahSoal: true, status: true },
        take: 1,
      },
      _count: { select: { soal: true } },
    },
    orderBy: [{ publishedAt: "asc" }, { createdAt: "desc" }],
  });

  return rows.map((asesmen) => ({
    id: asesmen.id,
    judul: asesmen.judul,
    tipe: asesmen.tipe === "KUIS" ? "Kuis" : "Ujian",
    mataPelajaran: mapelName(asesmen.mapel),
    tanggal: iso(asesmen.publishedAt),
    deadline: iso(asesmen.deadlineAt),
    durasiMenit: asesmen.durasiMenit ?? 0,
    jumlahSoal: asesmen._count.soal,
    status: statusUjian(asesmen.publishedAt, asesmen.deadlineAt, asesmen.status),
    hasil: asesmen.submission[0]?.nilaiAkhir == null
      ? null
      : {
          skor: asesmen.submission[0].nilaiAkhir,
          jumlahBenar: asesmen.submission[0].jumlahBenar ?? 0,
          jumlahSoal: asesmen.submission[0].jumlahSoal ?? 0,
        },
    sudahDikerjakan: ["SELESAI", "MENUNGGU_PENILAIAN"].includes(asesmen.submission[0]?.status ?? ""),
    sedangDikerjakan: asesmen.submission[0]?.status === "MENGERJAKAN",
    menungguPenilaian: asesmen.submission[0]?.status === "MENUNGGU_PENILAIAN",
    kelas: asesmen.kelasTujuan
      .map((item) => item.kelas.kelasReferensi?.label ?? item.kelas.judul)
      .join(", "),
  }));
}

async function canAccessAsesmen(user: LearningUser, asesmenId: string) {
  if (canReadAll(user)) return true;
  const where = await contentWhere(user, "asesmen");
  return !!(await prisma.asesmen.findFirst({
    where: { id: asesmenId, ...where },
    select: { id: true },
  }));
}

type ExamQuestion = {
  id: string;
  tipe: string;
  pertanyaan?: string;
  opsi: { id: string; teks?: string; isBenar?: boolean }[];
};

type NormalizedAnswer = { essay: string | null; selected: string[] };

function normalizeExamAnswers(questions: ExamQuestion[], raw: unknown) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { error: "Jawaban tidak valid." as const };
  }
  const byId = new Map(questions.map((question) => [question.id, question]));
  const answers: Record<string, NormalizedAnswer> = {};
  for (const [questionId, value] of Object.entries(raw)) {
    const question = byId.get(questionId);
    if (!question) return { error: "Jawaban memuat soal yang tidak ditemukan." as const };
    if (question.tipe === "ESSAY") {
      if (typeof value !== "string" || value.length > 20000) {
        return { error: "Jawaban esai tidak valid atau terlalu panjang." as const };
      }
      answers[questionId] = { essay: value, selected: [] };
      continue;
    }

    const selected = value == null ? [] : Array.isArray(value) ? value : [value];
    if (selected.some((id) => typeof id !== "string" || !question.opsi.some((option) => option.id === id))) {
      return { error: "Pilihan jawaban tidak valid." as const };
    }
    const unique = [...new Set(selected as string[])];
    if (question.tipe === "PILIHAN_GANDA" && unique.length > 1) {
      return { error: "Soal pilihan ganda hanya menerima satu jawaban." as const };
    }
    answers[questionId] = { essay: null, selected: unique };
  }
  return { answers };
}

async function saveExamAnswers(tx, submissionId: string, answers: Record<string, NormalizedAnswer>) {
  for (const [soalId, value] of Object.entries(answers)) {
    const existing = await tx.jawabanSiswa.findFirst({
      where: { submissionId, soalId },
      select: { id: true },
    });
    const row = existing
      ? await tx.jawabanSiswa.update({
          where: { id: existing.id },
          data: { jawabanEssay: value.essay },
          select: { id: true },
        })
      : await tx.jawabanSiswa.create({
          data: { submissionId, soalId, jawabanEssay: value.essay },
          select: { id: true },
        });
    await tx.jawabanOpsi.deleteMany({ where: { jawabanSiswaId: row.id } });
    if (value.selected.length) {
      await tx.jawabanOpsi.createMany({
        data: value.selected.map((opsiJawabanId) => ({ jawabanSiswaId: row.id, opsiJawabanId })),
      });
    }
  }
}

function answersFromRows(questions: ExamQuestion[], rows) {
  const types = new Map(questions.map((question) => [question.id, question.tipe]));
  const answers: Record<string, string | string[]> = {};
  for (const row of rows) {
    if (types.get(row.soalId) === "ESSAY") {
      answers[row.soalId] = row.jawabanEssay ?? "";
      continue;
    }
    const selected = row.opsiDipilih.map((item) => item.opsiJawabanId);
    answers[row.soalId] = types.get(row.soalId) === "CHECKBOX" ? selected : selected[0] ?? "";
  }
  return answers;
}

function remainingSeconds(mulaiPada: Date, durasiMenit: number | null) {
  const total = Math.max(60, (durasiMenit ?? 60) * 60);
  return Math.max(0, total - Math.floor((Date.now() - mulaiPada.getTime()) / 1000));
}

export async function getUjianDetail(user: LearningUser, ujianIdRaw: unknown) {
  const ujianId = validId(ujianIdRaw);
  if (!ujianId || !(await canAccessAsesmen(user, ujianId))) return null;

  const asesmen = await prisma.asesmen.findUnique({
    where: { id: ujianId },
    include: {
      mapel: { select: { nama: true } },
      submission: {
        where: {
          siswaId: user.id,
          isPracticeAttempt: user.roleId !== "siswa",
        },
        select: {
          id: true,
          status: true,
          submittedAt: true,
          mulaiPada: true,
          nilaiAkhir: true,
          jumlahBenar: true,
          jumlahSoal: true,
          jawaban: {
            select: {
              soalId: true,
              jawabanEssay: true,
              opsiDipilih: { select: { opsiJawabanId: true } },
            },
          },
        },
        take: 1,
      },
      soal: {
        orderBy: [{ urutan: "asc" }, { id: "asc" }],
        include: { opsi: { orderBy: { urutan: "asc" }, select: { id: true, teks: true, urutan: true } } },
      },
    },
  });
  if (!asesmen) return null;

  const status = statusUjian(asesmen.publishedAt, asesmen.deadlineAt, asesmen.status);
  const info = {
    id: asesmen.id,
    judul: asesmen.judul,
    tipe: asesmen.tipe === "KUIS" ? "Kuis" : "Ujian",
    mataPelajaran: mapelName(asesmen.mapel),
    durasiMenit: asesmen.durasiMenit ?? 0,
  };
  const submission = asesmen.submission[0];
  if (submission?.submittedAt) {
    return {
      ujian: info,
      status,
      sudahDikerjakan: true,
      statusPenilaian: submission.status,
      hasil: submission.nilaiAkhir == null ? null : {
        skor: submission.nilaiAkhir,
        jumlahBenar: submission.jumlahBenar ?? 0,
        jumlahSoal: submission.jumlahSoal ?? asesmen.soal.length,
      },
      jawabanAwal: {},
      sisaDetik: 0,
      soal: [],
    };
  }
  if (user.roleId === "siswa" && status !== "Tersedia" && !submission) {
    return { ujian: info, status, sudahDikerjakan: false, hasil: null, jawabanAwal: {}, sisaDetik: 0, soal: [] };
  }

  const questions = asesmen.soal as ExamQuestion[];
  const jawabanAwal = submission ? answersFromRows(questions, submission.jawaban) : {};
  return {
    ujian: info,
    status,
    sudahDikerjakan: false,
    hasil: null,
    statusPenilaian: submission?.status ?? null,
    jawabanAwal,
    sisaDetik: submission
      ? remainingSeconds(submission.mulaiPada, asesmen.durasiMenit)
      : Math.max(60, (asesmen.durasiMenit ?? 60) * 60),
    soal: questions.map((soal) => ({
      id: soal.id,
      pertanyaan: soal.pertanyaan,
      pilihan: soal.opsi.map((opsi) => ({ id: opsi.id, teks: opsi.teks })),
      tipe: soal.tipe,
    })),
  };
}

export async function mulaiUjian(user: LearningUser, ujianIdRaw: unknown) {
  if (!isAttemptRole(user)) return { error: "Tidak diizinkan", status: 403 };
  const ujianId = validId(ujianIdRaw);
  if (!ujianId || !(await canAccessAsesmen(user, ujianId))) return { error: "Ujian tidak ditemukan", status: 404 };
  const asesmen = await prisma.asesmen.findUnique({
    where: { id: ujianId },
    include: {
      soal: { orderBy: [{ urutan: "asc" }, { id: "asc" }], include: { opsi: { orderBy: { urutan: "asc" } } } },
    },
  });
  if (!asesmen) return { error: "Ujian tidak ditemukan", status: 404 };
  if (!asesmen.soal.length) return { error: "Soal belum ditambahkan.", status: 409 };
  const isPracticeAttempt = user.roleId !== "siswa";
  let submission = await prisma.submission.findUnique({
    where: { asesmenId_siswaId: { asesmenId: ujianId, siswaId: user.id } },
    include: { jawaban: { select: { soalId: true, jawabanEssay: true, opsiDipilih: { select: { opsiJawabanId: true } } } } },
  });
  if (submission?.submittedAt) {
    return {
      alreadySubmitted: true,
      hasil: {
        skor: submission.nilaiAkhir,
        jumlahBenar: submission.jumlahBenar ?? 0,
        jumlahSoal: submission.jumlahSoal ?? asesmen.soal.length,
      },
      statusPenilaian: submission.status,
    };
  }
  if (
    user.roleId === "siswa" &&
    statusUjian(asesmen.publishedAt, asesmen.deadlineAt, asesmen.status) !== "Tersedia" &&
    !submission
  ) {
    return { error: "Ujian ini belum tersedia atau sudah ditutup.", status: 403 };
  }

  if (!submission) {
    try {
      submission = await prisma.submission.create({
        data: {
          asesmenId: ujianId,
          siswaId: user.id,
          isPracticeAttempt,
          status: "MENGERJAKAN",
        },
        include: { jawaban: { select: { soalId: true, jawabanEssay: true, opsiDipilih: { select: { opsiJawabanId: true } } } } },
      });
    } catch (error) {
      if (!(typeof error === "object" && error !== null && "code" in error && error.code === "P2002")) throw error;
      submission = await prisma.submission.findUnique({
        where: { asesmenId_siswaId: { asesmenId: ujianId, siswaId: user.id } },
        include: { jawaban: { select: { soalId: true, jawabanEssay: true, opsiDipilih: { select: { opsiJawabanId: true } } } } },
      });
      if (!submission) throw error;
    }
  }

  if (submission.submittedAt) {
    return {
      alreadySubmitted: true,
      hasil: {
        skor: submission.nilaiAkhir,
        jumlahBenar: submission.jumlahBenar ?? 0,
        jumlahSoal: submission.jumlahSoal ?? asesmen.soal.length,
      },
      statusPenilaian: submission.status,
    };
  }

  const sisaDetik =
    user.roleId === "siswa" && statusUjian(asesmen.publishedAt, asesmen.deadlineAt, asesmen.status) !== "Tersedia"
      ? 0
      : remainingSeconds(submission.mulaiPada, asesmen.durasiMenit);
  if (!sisaDetik) {
    const result = await kumpulkanUjian(user, ujianId, {}, true);
    return { alreadySubmitted: true, hasil: result, statusPenilaian: "SELESAI" };
  }
  return {
    alreadySubmitted: false,
    sisaDetik,
    jawaban: answersFromRows(asesmen.soal as ExamQuestion[], submission.jawaban),
  };
}

export async function simpanDraftUjian(user: LearningUser, ujianIdRaw: unknown, rawAnswers: unknown) {
  if (!isAttemptRole(user)) return { error: "Tidak diizinkan", status: 403 };
  const ujianId = validId(ujianIdRaw);
  if (!ujianId || !(await canAccessAsesmen(user, ujianId))) return { error: "Ujian tidak ditemukan", status: 404 };
  const asesmen = await prisma.asesmen.findUnique({
    where: { id: ujianId },
    include: { soal: { include: { opsi: { select: { id: true } } } } },
  });
  if (!asesmen) return { error: "Ujian tidak ditemukan", status: 404 };
  const submission = await prisma.submission.findUnique({
    where: { asesmenId_siswaId: { asesmenId: ujianId, siswaId: user.id } },
    select: { id: true, mulaiPada: true, submittedAt: true },
  });
  if (!submission) return { error: "Mulai ujian terlebih dahulu.", status: 409 };
  if (submission.submittedAt) return { error: "Ujian sudah dikumpulkan.", status: 409 };
  const examClosed =
    user.roleId === "siswa" &&
    statusUjian(asesmen.publishedAt, asesmen.deadlineAt, asesmen.status) !== "Tersedia";
  if (examClosed || !remainingSeconds(submission.mulaiPada, asesmen.durasiMenit)) {
    const result = await kumpulkanUjian(user, ujianId, {}, true);
    return { error: "Waktu ujian habis.", status: 409, result };
  }
  const normalized = normalizeExamAnswers(asesmen.soal as ExamQuestion[], rawAnswers);
  if ("error" in normalized) return { error: normalized.error, status: 400 };
  await prisma.$transaction((tx) => saveExamAnswers(tx, submission.id, normalized.answers));
  return { saved: true, sisaDetik: remainingSeconds(submission.mulaiPada, asesmen.durasiMenit) };
}

export async function kumpulkanUjian(
  user: LearningUser,
  ujianIdRaw: unknown,
  jawabanSiswa: unknown,
  useSavedAnswers = false
) {
  if (!isAttemptRole(user)) return { error: "Tidak diizinkan", status: 403 };
  const ujianId = validId(ujianIdRaw);
  if (!ujianId) return { error: "Ujian tidak ditemukan", status: 404 };
  if (!(await canAccessAsesmen(user, ujianId))) return { error: "Ujian tidak ditemukan", status: 404 };

  const asesmen = await prisma.asesmen.findUnique({
    where: { id: ujianId },
    include: {
      soal: {
        orderBy: [{ urutan: "asc" }, { id: "asc" }],
        include: { opsi: { orderBy: { urutan: "asc" } } },
      },
    },
  });
  if (!asesmen) return { error: "Ujian tidak ditemukan", status: 404 };
  if (user.roleId === "siswa" && statusUjian(asesmen.publishedAt, asesmen.deadlineAt, asesmen.status) !== "Tersedia") {
    const active = await prisma.submission.findUnique({
      where: { asesmenId_siswaId: { asesmenId: ujianId, siswaId: user.id } },
      select: { id: true, submittedAt: true },
    });
    if (!active || active.submittedAt) {
      return { error: "Ujian ini belum tersedia atau sudah ditutup", status: 403 };
    }
  }

  try {
    const normalized = normalizeExamAnswers(asesmen.soal as ExamQuestion[], jawabanSiswa);
    if ("error" in normalized && !useSavedAnswers) return { error: normalized.error, status: 400 };
    const result = await prisma.$transaction(async (tx) => {
      let submission = await tx.submission.findUnique({
        where: { asesmenId_siswaId: { asesmenId: ujianId, siswaId: user.id } },
        include: { jawaban: { select: { soalId: true, jawabanEssay: true, opsiDipilih: { select: { opsiJawabanId: true } } } } },
      });
      if (submission?.submittedAt) {
        return {
          id: submission.id,
          skor: submission.nilaiAkhir,
          jumlahBenar: submission.jumlahBenar ?? 0,
          jumlahSoal: submission.jumlahSoal ?? asesmen.soal.length,
          menungguPenilaian: submission.status === "MENUNGGU_PENILAIAN",
        };
      }
      if (!submission) return { error: "Mulai ujian terlebih dahulu.", status: 409 };

      const expired =
        !remainingSeconds(submission.mulaiPada, asesmen.durasiMenit) ||
        (user.roleId === "siswa" &&
          statusUjian(asesmen.publishedAt, asesmen.deadlineAt, asesmen.status) !== "Tersedia");
      if (!expired && !useSavedAnswers && "answers" in normalized) {
        await saveExamAnswers(tx, submission.id, normalized.answers);
      }
      const currentAnswers = await tx.jawabanSiswa.findMany({
        where: { submissionId: submission.id },
        include: { opsiDipilih: { select: { opsiJawabanId: true } } },
      });
      const answerIds = new Set(currentAnswers.map((row) => row.soalId));
      const unanswered = Object.fromEntries(
        asesmen.soal
          .filter((question) => !answerIds.has(question.id))
          .map((question) => [question.id, { essay: question.tipe === "ESSAY" ? "" : null, selected: [] }])
      );
      if (Object.keys(unanswered).length) await saveExamAnswers(tx, submission.id, unanswered);
      const answerRows = await tx.jawabanSiswa.findMany({
        where: { submissionId: submission.id },
        include: { opsiDipilih: { select: { opsiJawabanId: true } } },
      });
      const savedAnswers = new Map<string, (typeof answerRows)[number]>(
        answerRows.map((row): [string, (typeof answerRows)[number]] => [row.soalId, row])
      );
      let jumlahBenar = 0;
      for (const question of asesmen.soal) {
        if (question.tipe === "ESSAY") continue;
        const selected = (savedAnswers.get(question.id)?.opsiDipilih ?? [])
          .map((item) => item.opsiJawabanId)
          .sort();
        const correct = question.opsi.filter((option) => option.isBenar).map((option) => option.id).sort();
        if (correct.length && selected.join(",") === correct.join(",")) jumlahBenar += 1;
      }
      const hasEssay = asesmen.soal.some((question) => question.tipe === "ESSAY");
      const jumlahSoal = asesmen.soal.length;
      const score = jumlahSoal ? Math.round((jumlahBenar / jumlahSoal) * 100) : 0;
      const updated = await tx.submission.update({
        where: { id: submission.id },
        data: {
          status: hasEssay ? "MENUNGGU_PENILAIAN" : "SELESAI",
          submittedAt: new Date(),
          nilaiAkhir: hasEssay ? null : score,
          jumlahBenar,
          jumlahSoal,
        },
        select: { id: true },
      });
      return {
        id: updated.id,
        skor: hasEssay ? null : score,
        jumlahBenar,
        jumlahSoal,
        menungguPenilaian: hasEssay,
      };
    });
    return result;
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return { error: "Ujian ini sudah pernah dikerjakan", status: 409 };
    }
    throw error;
  }
}

/* ---------- NILAI ---------- */
const average = (values: number[]) =>
  values.length ? values.reduce((total, value) => total + value, 0) / values.length : null;
const rounded = (value: number | null) => (value == null ? null : Math.round(value * 10) / 10);

export async function getNilaiSiswa(user: LearningUser) {
  if (user.roleId !== "siswa") return [];
  const [tasks, assessments] = await Promise.all([
    prisma.tugasSubmission.findMany({
      where: { siswaId: user.id, isPracticeAttempt: false, nilai: { not: null } },
      include: { tugas: { include: { mapel: { select: { nama: true } } } } },
    }),
    prisma.submission.findMany({
      where: { siswaId: user.id, isPracticeAttempt: false, nilaiAkhir: { not: null } },
      include: { asesmen: { include: { mapel: { select: { nama: true } } } } },
    }),
  ]);
  const grouped = new Map<string, { tugas: number[]; kuis: number[]; ujian: number[] }>();
  const get = (name: string) => {
    if (!grouped.has(name)) grouped.set(name, { tugas: [], kuis: [], ujian: [] });
    return grouped.get(name)!;
  };

  for (const task of tasks) get(mapelName(task.tugas.mapel)).tugas.push(task.nilai!);
  for (const attempt of assessments) {
    const key = attempt.asesmen.tipe === "KUIS" ? "kuis" : "ujian";
    get(mapelName(attempt.asesmen.mapel))[key].push(attempt.nilaiAkhir!);
  }

  return [...grouped.entries()]
    .sort(([a], [b]) => a.localeCompare(b, "id"))
    .map(([pelajaran, values]) => {
      const components = [average(values.kuis), average(values.ujian), average(values.tugas)]
        .filter((value): value is number => value != null);
      return {
        pelajaran,
        kuis: rounded(average(values.kuis)),
        ujian: rounded(average(values.ujian)),
        tugas: rounded(average(values.tugas)),
        rata: rounded(average(components)),
      };
    });
}

export async function getNilaiRekap(
  filter: { kelas?: string; jurusan?: string; mapel?: string } = {},
  actor?: LearningUser
) {
  const isTeacher = actor?.roleId === "guru";
  const assignedClassIds = isTeacher ? await classIdsFor(actor) : [];
  const requestedClassAllowed = !filter.kelas || !isTeacher || assignedClassIds.includes(filter.kelas);
  if (!requestedClassAllowed) return { rows: [], options: { kelas: [], jurusan: [], mapel: [] } };

  const users = await prisma.user.findMany({
    where: {
      role: "SISWA",
      status: "Aktif",
      ...(isTeacher
        ? { kelasSiswa: { some: { kelasId: { in: assignedClassIds } } } }
        : {}),
      ...(filter.kelas ? { kelasSiswa: { some: { kelasId: filter.kelas } } } : {}),
      ...(filter.jurusan ? { kelasReferensi: { jurusanId: filter.jurusan } } : {}),
    },
    select: {
      id: true,
      nama: true,
      nis: true,
      kelasReferensi: {
        select: { label: true, jurusan: { select: { id: true, nama: true } } },
      },
      kelasSiswa: {
        select: { kelasId: true, kelas: { select: { judul: true } } },
        take: 1,
      },
    },
    orderBy: [{ kelasReferensi: { label: "asc" } }, { nama: "asc" }],
  });

  const ids = users.map((user) => user.id);
  const [tasks, assessments, kelas, jurusan, mapel] = await Promise.all([
    prisma.tugasSubmission.findMany({
      where: {
        siswaId: { in: ids },
        isPracticeAttempt: false,
        nilai: { not: null },
        ...(filter.mapel || isTeacher
          ? {
              tugas: {
                ...(filter.mapel ? { mapelId: filter.mapel } : {}),
                ...(isTeacher ? { creatorId: actor!.id } : {}),
              },
            }
          : {}),
      },
      include: { siswa: { select: { id: true } }, tugas: { include: { mapel: true } } },
    }),
    prisma.submission.findMany({
      where: {
        siswaId: { in: ids },
        isPracticeAttempt: false,
        nilaiAkhir: { not: null },
        ...(filter.mapel || isTeacher
          ? {
              asesmen: {
                ...(filter.mapel ? { mapelId: filter.mapel } : {}),
                ...(isTeacher ? { creatorId: actor!.id } : {}),
              },
            }
          : {}),
      },
      include: { siswa: { select: { id: true } }, asesmen: { include: { mapel: true } } },
    }),
    prisma.kelas.findMany({
      where: isTeacher ? { id: { in: assignedClassIds } } : {},
      include: { kelasReferensi: { select: { label: true } } },
      orderBy: { judul: "asc" },
    }),
    prisma.jurusan.findMany({
      where: isTeacher
        ? { kelasReferensi: { some: { kelas: { some: { id: { in: assignedClassIds } } } } } }
        : {},
      orderBy: { nama: "asc" },
    }),
    prisma.mapel.findMany({
      where: isTeacher ? { kelasGuruMapel: { some: { guruId: actor!.id } } } : {},
      orderBy: { nama: "asc" },
    }),
  ]);

  const grouped = new Map<string, { tugas: number[]; kuis: number[]; ujian: number[] }>();
  const get = (id: string) => {
    if (!grouped.has(id)) grouped.set(id, { tugas: [], kuis: [], ujian: [] });
    return grouped.get(id)!;
  };
  for (const task of tasks) if (task.nilai != null) get(task.siswa.id).tugas.push(task.nilai);
  for (const attempt of assessments) {
    if (attempt.nilaiAkhir != null) {
      get(attempt.siswa.id)[attempt.asesmen.tipe === "KUIS" ? "kuis" : "ujian"].push(attempt.nilaiAkhir);
    }
  }

  return {
    rows: users.map((user) => {
      const values = grouped.get(user.id) ?? { tugas: [], kuis: [], ujian: [] };
      const parts = [average(values.kuis), average(values.ujian), average(values.tugas)]
        .filter((value): value is number => value != null);
      return {
        id: user.id,
        nama: user.nama,
        nis: user.nis,
        kelas: user.kelasReferensi?.label ?? user.kelasSiswa[0]?.kelas.judul ?? "-",
        jurusan: user.kelasReferensi?.jurusan?.nama ?? "-",
        kuis: rounded(average(values.kuis)),
        ujian: rounded(average(values.ujian)),
        tugas: rounded(average(values.tugas)),
        rata: rounded(average(parts)),
      };
    }),
    options: {
      kelas: kelas.map((item) => ({ id: item.id, label: item.kelasReferensi?.label ?? item.judul })),
      jurusan: jurusan.map(({ id, nama }) => ({ id, label: nama })),
      mapel: mapel.map(({ id, nama }) => ({ id, label: nama })),
    },
  };
}

/* ---------- DASHBOARD SISWA ---------- */
export async function getDashboard(user: LearningUser) {
  const [materi, tugasList, ujianList, nilai] = await Promise.all([
    getMateri(user),
    getTugas(user),
    getUjian(user),
    getNilaiSiswa(user),
  ]);
  const rataValues = nilai.map((item) => item.rata).filter((value): value is number => value != null);
  const averageValue = average(rataValues);

  return {
    materiTersedia: materi.length,
    tugasAktif: tugasList.filter((task) => task.status !== "Sudah Dikumpulkan").length,
    ujianTersedia: ujianList.filter((exam) => exam.status === "Tersedia" && !exam.hasil).length,
    rataRataNilai: rounded(averageValue),
    tugasTerbaru: tugasList.slice(0, 5).map(({ id, judul, deadline, status, nilai }) => ({
      id,
      judul,
      deadline,
      status,
      nilai,
    })),
    ujian: ujianList.slice(0, 5).map(({ id, judul, tanggal, status }) => ({
      id,
      judul,
      tanggal,
      status,
    })),
  };
}
