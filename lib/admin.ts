import { prisma } from "./prisma";
import { getSessionUser } from "./session";

const iso = (date: Date | null) => (date ? date.toISOString() : null);
const validId = (id: unknown) => (typeof id === "string" && id.length > 0 ? id : null);

async function teacherScope() {
  const user = await getSessionUser();
  return user && ["guru", "admin", "super-admin"].includes(user.roleId) ? user : null;
}

export async function getGuruStats() {
  const user = await teacherScope();
  if (!user) return { siswa: 0, materi: 0, tugas: 0, ujian: 0, menunggu: 0 };

  const kelasIds =
    user.roleId === "guru"
      ? [...new Set((await prisma.kelasGuruMapel.findMany({
          where: { guruId: user.id },
          select: { kelasId: true },
        })).map((item) => item.kelasId))]
      : (await prisma.kelas.findMany({ select: { id: true } })).map((item) => item.id);
  const creatorFilter = user.roleId === "guru" ? { creatorId: user.id } : {};

  const [siswa, materi, tugas, ujian, menunggu] = await Promise.all([
    prisma.kelasSiswa.count({
      where: { kelasId: { in: kelasIds }, siswa: { role: "SISWA", status: "Aktif" } },
    }),
    prisma.materi.count({ where: creatorFilter }),
    prisma.tugas.count({ where: creatorFilter }),
    prisma.asesmen.count({ where: creatorFilter }),
    prisma.tugasSubmission.count({
      where: {
        isPracticeAttempt: false,
        nilai: null,
        status: "DIKUMPULKAN",
        tugas: creatorFilter,
      },
    }),
  ]);

  return { siswa, materi, tugas, ujian, menunggu };
}

export async function getPengumpulan() {
  const user = await teacherScope();
  if (!user) return [];

  const rows = await prisma.tugasSubmission.findMany({
    where: {
      status: "DIKUMPULKAN",
      isPracticeAttempt: false,
      tugas: user.roleId === "guru" ? { creatorId: user.id } : {},
      siswa: { role: "SISWA" },
    },
    include: {
      siswa: { select: { nama: true, nis: true, kelasReferensi: { select: { label: true } } } },
      tugas: { include: { mapel: { select: { nama: true } } } },
      lampiran: { select: { url: true, judul: true } },
    },
    orderBy: [{ submittedAt: "desc" }, { id: "desc" }],
  });

  return rows.map((row) => ({
    id: row.id,
    siswaNama: row.siswa.nama,
    nis: row.siswa.nis,
    kelas: row.siswa.kelasReferensi?.label ?? "-",
    tugasId: row.tugasId,
    tugasJudul: row.tugas.judul,
    mataPelajaran: row.tugas.mapel?.nama ?? "-",
    isiJawaban: row.jawabanText ?? "",
    berkasUrl: row.lampiran[0]?.url ?? null,
    berkasNama: row.lampiran[0]?.judul ?? null,
    dikumpulkanPada: iso(row.submittedAt),
    nilai: row.nilai,
  }));
}

export async function setNilai(user: { id: string; roleId: string }, idRaw: unknown, nilaiRaw: unknown) {
  if (!["guru", "admin", "super-admin"].includes(user.roleId)) return { error: "Tidak diizinkan", status: 403 };
  const id = validId(idRaw);
  if (!id) return { error: "Data tidak ditemukan", status: 404 };

  let nilai: number | null = null;
  if (nilaiRaw !== null && nilaiRaw !== "" && nilaiRaw !== undefined) {
    nilai = Number(nilaiRaw);
    if (!Number.isFinite(nilai) || nilai < 0 || nilai > 100) {
      return { error: "Nilai harus berupa angka 0 sampai 100.", status: 400 };
    }
    nilai = Math.round(nilai * 10) / 10;
  }

  const submission = await prisma.tugasSubmission.findFirst({
    where: {
      id,
      status: "DIKUMPULKAN",
      isPracticeAttempt: false,
      siswa: { role: "SISWA" },
      tugas: user.roleId === "guru" ? { creatorId: user.id } : {},
    },
    select: { id: true },
  });
  if (!submission) return { error: "Pengumpulan tidak ditemukan", status: 404 };

  await prisma.tugasSubmission.update({ where: { id }, data: { nilai } });
  return { id, nilai };
}

export async function getAdminOverview() {
  const [kelas, siswa, guru, mapel, materi, tugas, asesmen] = await Promise.all([
    prisma.kelas.count(),
    prisma.user.count({ where: { role: "SISWA", status: "Aktif" } }),
    prisma.user.count({ where: { role: "GURU", status: "Aktif" } }),
    prisma.mapel.count(),
    prisma.materi.count(),
    prisma.tugas.count(),
    prisma.asesmen.count(),
  ]);

  return { kelas, siswa, guru, mapel, materi, tugas, asesmen };
}

export async function getKelasList() {
  const user = await getSessionUser();
  const where =
    user?.roleId === "guru"
      ? { guruMapel: { some: { guruId: user.id } } }
      : {};

  const rows = await prisma.kelas.findMany({
    where,
    include: {
      kelasReferensi: { select: { label: true, jurusan: { select: { nama: true } } } },
      _count: { select: { siswa: true } },
    },
    orderBy: { judul: "asc" },
  });

  return rows.map((kelas) => ({
    id: kelas.id,
    nama: kelas.kelasReferensi?.label ?? kelas.judul,
    jurusan: kelas.kelasReferensi?.jurusan?.nama ?? "-",
    waliKelas: "-",
    jumlah: kelas._count.siswa,
  }));
}

export async function getKelasDetail(idRaw: unknown) {
  const id = validId(idRaw);
  if (!id) return null;
  const user = await getSessionUser();

  const kelas = await prisma.kelas.findFirst({
    where: {
      id,
      ...(user?.roleId === "guru" ? { guruMapel: { some: { guruId: user.id } } } : {}),
    },
    include: {
      kelasReferensi: { select: { label: true, jurusan: { select: { nama: true } } } },
      siswa: {
        where: { siswa: { role: "SISWA" } },
        include: { siswa: { select: { id: true, nama: true, nis: true, email: true, status: true } } },
        orderBy: { joinedAt: "asc" },
      },
    },
  });
  if (!kelas) return null;

  return {
    id: kelas.id,
    nama: kelas.kelasReferensi?.label ?? kelas.judul,
    jurusan: kelas.kelasReferensi?.jurusan?.nama ?? "-",
    waliKelas: "-",
    siswa: kelas.siswa.map(({ siswa }) => ({ ...siswa })),
  };
}

export async function getTugasTerbaru(limit = 5) {
  const user = await teacherScope();
  if (!user) return [];

  const rows = await prisma.tugas.findMany({
    where: user.roleId === "guru" ? { creatorId: user.id } : {},
    include: {
      kelasTujuan: {
        include: {
          kelas: {
            include: {
              _count: { select: { siswa: true } },
              siswa: { where: { siswa: { role: "SISWA", status: "Aktif" } }, select: { id: true } },
            },
          },
        },
      },
      submission: { where: { status: "DIKUMPULKAN", isPracticeAttempt: false }, select: { id: true } },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return rows.map((tugas) => {
    const total = tugas.kelasTujuan.reduce((sum, item) => sum + item.kelas.siswa.length, 0);
    return {
      id: tugas.id,
      judul: tugas.judul,
      kelas: tugas.kelasTujuan.map((item) => item.kelas.judul).join(", "),
      terkumpul: tugas.submission.length,
      total,
      status: tugas.deadlineAt && tugas.deadlineAt <= new Date() ? "Selesai" : "Berjalan",
    };
  });
}

type DepartmentStats = {
  jurusan: string;
  kelas: Set<string>;
  siswa: Set<string>;
  guru: Set<string>;
  nilai: number[];
  tugasDinilai: number;
  asesmenDinilai: number;
};

function departmentStats(name: string, stats: Map<string, DepartmentStats>) {
  let value = stats.get(name);
  if (!value) {
    value = {
      jurusan: name,
      kelas: new Set(),
      siswa: new Set(),
      guru: new Set(),
      nilai: [],
      tugasDinilai: 0,
      asesmenDinilai: 0,
    };
    stats.set(name, value);
  }
  return value;
}

export async function getKepsekData() {
  const [students, assignments] = await Promise.all([
    prisma.kelasSiswa.findMany({
      where: { siswa: { role: "SISWA", status: "Aktif" } },
      select: {
        siswaId: true,
        kelas: {
          select: {
            id: true,
            kelasReferensi: { select: { jurusan: { select: { nama: true } } } },
          },
        },
      },
    }),
    prisma.kelasGuruMapel.findMany({
      where: { guru: { role: "GURU", status: "Aktif" } },
      select: {
        guruId: true,
        kelas: {
          select: {
            id: true,
            kelasReferensi: { select: { jurusan: { select: { nama: true } } } },
          },
        },
      },
    }),
  ]);
  const stats = new Map<string, DepartmentStats>();
  for (const membership of students) {
    const name = membership.kelas.kelasReferensi?.jurusan?.nama ?? "Belum dikelompokkan";
    const row = departmentStats(name, stats);
    row.siswa.add(membership.siswaId);
    row.kelas.add(membership.kelas.id);
  }
  for (const assignment of assignments) {
    const name = assignment.kelas.kelasReferensi?.jurusan?.nama ?? "Belum dikelompokkan";
    const row = departmentStats(name, stats);
    row.guru.add(assignment.guruId);
    row.kelas.add(assignment.kelas.id);
  }
  return [...stats.values()]
    .sort((a, b) => a.jurusan.localeCompare(b.jurusan, "id"))
    .map((row) => ({
      jurusan: row.jurusan,
      kelas: row.kelas.size,
      siswa: row.siswa.size,
      guru: row.guru.size,
    }));
}

export async function getKepsekPerforma() {
  const [departments, taskScores, examScores] = await Promise.all([
    prisma.jurusan.findMany({ select: { nama: true }, orderBy: { nama: "asc" } }),
    prisma.tugasSubmission.findMany({
      where: {
        isPracticeAttempt: false,
        status: "DIKUMPULKAN",
        nilai: { not: null },
        siswa: { role: "SISWA", status: "Aktif" },
      },
      select: {
        nilai: true,
        siswa: { select: { kelasReferensi: { select: { jurusan: { select: { nama: true } } } } } },
      },
    }),
    prisma.submission.findMany({
      where: {
        isPracticeAttempt: false,
        nilaiAkhir: { not: null },
        siswa: { role: "SISWA", status: "Aktif" },
      },
      select: {
        nilaiAkhir: true,
        siswa: { select: { kelasReferensi: { select: { jurusan: { select: { nama: true } } } } } },
      },
    }),
  ]);
  const stats = new Map<string, DepartmentStats>();
  for (const department of departments) departmentStats(department.nama, stats);
  for (const submission of taskScores) {
    const name = submission.siswa.kelasReferensi?.jurusan?.nama ?? "Belum dikelompokkan";
    const row = departmentStats(name, stats);
    if (submission.nilai != null) {
      row.nilai.push(submission.nilai);
      row.tugasDinilai += 1;
    }
  }
  for (const submission of examScores) {
    const name = submission.siswa.kelasReferensi?.jurusan?.nama ?? "Belum dikelompokkan";
    const row = departmentStats(name, stats);
    if (submission.nilaiAkhir != null) {
      row.nilai.push(submission.nilaiAkhir);
      row.asesmenDinilai += 1;
    }
  }
  return [...stats.values()]
    .sort((a, b) => a.jurusan.localeCompare(b.jurusan, "id"))
    .map((row) => ({
      jurusan: row.jurusan,
      rataNilai: row.nilai.length
        ? Math.round((row.nilai.reduce((total, score) => total + score, 0) / row.nilai.length) * 10) / 10
        : null,
      tugasDinilai: row.tugasDinilai,
      asesmenDinilai: row.asesmenDinilai,
    }));
}

export async function getKurikulumOverview() {
  const [mapel, materi, kelas, asesmenBelumTerbit] = await Promise.all([
    prisma.mapel.count(),
    prisma.materi.count(),
    prisma.kelas.count(),
    prisma.asesmen.count({ where: { publishedAt: null, status: "PROSES" } }),
  ]);
  return { mapel, materi, kelas, asesmenBelumTerbit };
}

export async function getKurikulumStruktur() {
  const classes = await prisma.kelas.findMany({
    include: {
      kelasReferensi: { include: { jurusan: true } },
      guruMapel: { select: { mapelId: true } },
    },
    orderBy: { judul: "asc" },
  });
  const stats = new Map<string, { jurusan: string; jenjang: Set<string>; kelas: Set<string>; mapel: Set<string> }>();
  for (const classroom of classes) {
    const reference = classroom.kelasReferensi;
    const name = reference?.jurusan?.nama ?? "Belum dikelompokkan";
    let row = stats.get(name);
    if (!row) {
      row = { jurusan: name, jenjang: new Set(), kelas: new Set(), mapel: new Set() };
      stats.set(name, row);
    }
    if (reference?.tingkat != null) row.jenjang.add(String(reference.tingkat));
    row.kelas.add(classroom.id);
    for (const assignment of classroom.guruMapel) row.mapel.add(assignment.mapelId);
  }
  return [...stats.values()]
    .sort((a, b) => a.jurusan.localeCompare(b.jurusan, "id"))
    .map((row) => ({
      jurusan: row.jurusan,
      jenjang: [...row.jenjang].sort().join(", ") || "-",
      kelas: row.kelas.size,
      mapel: row.mapel.size,
    }));
}

export async function getKurikulumMateri() {
  const rows = await prisma.materi.findMany({
    include: {
      mapel: { select: { nama: true } },
      creator: { select: { nama: true } },
      kelasTujuan: {
        include: { kelas: { include: { kelasReferensi: { select: { label: true } } } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return rows.map((row) => ({
    id: row.id,
    judul: row.judul,
    mapel: row.mapel?.nama ?? "-",
    guru: row.creator.nama,
    kelas: row.kelasTujuan.map((item) => item.kelas.kelasReferensi?.label ?? item.kelas.judul).join(", ") || "-",
    jenis: row.tipe,
    dibuat: row.createdAt,
    url: row.url,
  }));
}

export async function getKurikulumKalender() {
  const [assessments, tasks, events] = await Promise.all([
    prisma.asesmen.findMany({
      where: { OR: [{ publishedAt: { not: null } }, { deadlineAt: { not: null } }] },
      select: {
        id: true,
        judul: true,
        tipe: true,
        publishedAt: true,
        deadlineAt: true,
        mapel: { select: { nama: true } },
      },
    }),
    prisma.tugas.findMany({
      where: { deadlineAt: { not: null } },
      select: {
        id: true,
        judul: true,
        deadlineAt: true,
        mapel: { select: { nama: true } },
      },
    }),
    prisma.kalenderAkademik.findMany({
      select: {
        id: true,
        judul: true,
        jenis: true,
        mulaiPada: true,
        selesaiPada: true,
      },
    }),
  ]);
  return [
    ...events.flatMap((item) => [
      {
        id: `${item.id}:mulai`,
        kegiatan: item.judul,
        mapel: "-",
        jenisTanggal: `${item.jenis} · mulai`,
        tanggal: item.mulaiPada,
      },
      ...(item.selesaiPada ? [{
        id: `${item.id}:selesai`,
        kegiatan: item.judul,
        mapel: "-",
        jenisTanggal: `${item.jenis} · selesai`,
        tanggal: item.selesaiPada,
      }] : []),
    ]),
    ...assessments.flatMap((item) => [
      ...(item.publishedAt ? [{
        id: `${item.id}:mulai`,
        kegiatan: `${item.tipe === "UJIAN" ? "Ujian" : "Kuis"}: ${item.judul}`,
        mapel: item.mapel?.nama ?? "-",
        jenisTanggal: "Mulai tersedia",
        tanggal: item.publishedAt,
      }] : []),
      ...(item.deadlineAt ? [{
        id: `${item.id}:tenggat`,
        kegiatan: `${item.tipe === "UJIAN" ? "Ujian" : "Kuis"}: ${item.judul}`,
        mapel: item.mapel?.nama ?? "-",
        jenisTanggal: "Tenggat",
        tanggal: item.deadlineAt,
      }] : []),
    ]),
    ...tasks.filter((item) => item.deadlineAt).map((item) => ({
      id: `${item.id}:tenggat`,
      kegiatan: `Tugas: ${item.judul}`,
      mapel: item.mapel?.nama ?? "-",
      jenisTanggal: "Tenggat",
      tanggal: item.deadlineAt!,
    })),
  ].sort((a, b) => a.tanggal.getTime() - b.tanggal.getTime());
}

export async function getKurikulumEvaluasi() {
  const subjects = await prisma.mapel.findMany({
    include: { _count: { select: { materi: true, tugas: true, asesmen: true } } },
    orderBy: { nama: "asc" },
  });
  return subjects.map((subject) => ({
    mapel: subject.nama,
    materi: subject._count.materi,
    tugas: subject._count.tugas,
    asesmen: subject._count.asesmen,
  }));
}

export async function getKepsekApprovals() {
  return prisma.asesmen.findMany({
    where: { publishedAt: null, status: "PROSES" },
    include: {
      creator: { select: { nama: true } },
      mapel: { select: { nama: true } },
    },
    orderBy: { createdAt: "asc" },
  });
}

export async function getExamEssayItems(user: { id: string; roleId: string }) {
  if (!["guru", "admin", "super-admin"].includes(user.roleId)) return [];
  const submissions = await prisma.submission.findMany({
    where: {
      status: "MENUNGGU_PENILAIAN",
      isPracticeAttempt: false,
      siswa: { role: "SISWA" },
      asesmen: user.roleId === "guru" ? { creatorId: user.id } : {},
      jawaban: { some: { soal: { tipe: "ESSAY" }, nilaiSoal: null } },
    },
    include: {
      siswa: { select: { nama: true, nis: true, kelasReferensi: { select: { label: true } } } },
      asesmen: { select: { judul: true } },
      jawaban: {
        where: { soal: { tipe: "ESSAY" }, nilaiSoal: null },
        include: { soal: { select: { pertanyaan: true } } },
      },
    },
    orderBy: { submittedAt: "asc" },
  });
  return submissions.flatMap((submission) =>
    submission.jawaban.map((answer) => ({
      submissionId: submission.id,
      answerId: answer.id,
      siswa: submission.siswa.nama,
      nis: submission.siswa.nis ?? "-",
      kelas: submission.siswa.kelasReferensi?.label ?? "-",
      asesmen: submission.asesmen.judul,
      pertanyaan: answer.soal.pertanyaan,
      jawaban: answer.jawabanEssay ?? "",
    }))
  );
}

export async function gradeExamEssay(
  user: { id: string; roleId: string },
  submissionId: unknown,
  answerId: unknown,
  rawScore: unknown
) {
  if (!["guru", "admin", "super-admin"].includes(user.roleId)) {
    return { error: "Tidak diizinkan", status: 403 };
  }
  if (typeof submissionId !== "string" || typeof answerId !== "string") {
    return { error: "Jawaban tidak ditemukan", status: 404 };
  }
  if (rawScore == null || rawScore === "") {
    return { error: "Nilai esai wajib diisi.", status: 400 };
  }
  const score = Number(rawScore);
  if (!Number.isFinite(score) || score < 0 || score > 100) {
    return { error: "Nilai harus berupa angka 0 sampai 100.", status: 400 };
  }

  return prisma.$transaction(async (tx) => {
    const answer = await tx.jawabanSiswa.findFirst({
      where: {
        id: answerId,
        submissionId,
        soal: { tipe: "ESSAY" },
        submission: {
          status: "MENUNGGU_PENILAIAN",
          isPracticeAttempt: false,
          siswa: { role: "SISWA" },
          asesmen: user.roleId === "guru" ? { creatorId: user.id } : {},
        },
      },
      select: { id: true },
    });
    if (!answer) return { error: "Jawaban esai tidak ditemukan atau sudah dinilai.", status: 404 };

    await tx.jawabanSiswa.update({
      where: { id: answer.id },
      data: { nilaiSoal: Math.round(score * 10) / 10 },
    });
    const essayAnswers = await tx.jawabanSiswa.findMany({
      where: { submissionId, soal: { tipe: "ESSAY" } },
      select: { nilaiSoal: true },
    });
    if (essayAnswers.some((item) => item.nilaiSoal == null)) {
      return { id: submissionId, selesai: false };
    }

    const [submission, answers] = await Promise.all([
      tx.submission.findUnique({
        where: { id: submissionId },
        include: { asesmen: { include: { _count: { select: { soal: true } } } } },
      }),
      tx.jawabanSiswa.findMany({
        where: { submissionId },
        include: {
          soal: { include: { opsi: { select: { id: true, isBenar: true } } } },
          opsiDipilih: { select: { opsiJawabanId: true } },
        },
      }),
    ]);
    if (!submission || !submission.asesmen._count.soal) {
      return { error: "Submission tidak ditemukan.", status: 404 };
    }

    const points = answers.map((item) => {
      if (item.soal.tipe === "ESSAY") return item.nilaiSoal ?? 0;
      const selected = item.opsiDipilih.map((option) => option.opsiJawabanId).sort();
      const correct = item.soal.opsi.filter((option) => option.isBenar).map((option) => option.id).sort();
      return correct.length && selected.join(",") === correct.join(",") ? 100 : 0;
    });
    const finalScore = Math.round(
      (points.reduce((total, point) => total + point, 0) / submission.asesmen._count.soal) * 10
    ) / 10;
    await tx.submission.update({
      where: { id: submissionId },
      data: { status: "SELESAI", nilaiAkhir: finalScore },
    });
    return { id: submissionId, selesai: true, nilaiAkhir: finalScore };
  });
}
