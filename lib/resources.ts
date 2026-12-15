import { Role, TipeAsesmen, TipeSoal } from "@prisma/client";
import { randomUUID } from "node:crypto";
import { prisma } from "./prisma";
import { hashPassword } from "./hash";

type Field = {
  key: string;
  label: string;
  type: string;
  required?: boolean;
  options?: string[];
  help?: string;
  placeholder?: string;
  default?: string | number;
  min?: number;
  max?: number;
  createOnly?: boolean;
};

type Resource = {
  key: string;
  label: string;
  singular: string;
  description: string;
  roles: string[];
  readOnly?: boolean;
  deleteConfirm?: string | null;
  fields: Field[];
  columns: { key: string; label: string; type?: string }[];
};

const adminRoles = ["admin", "super-admin"];
const contentRoles = ["guru", "kurikulum", ...adminRoles];
const text = (key: string, label: string, required = true): Field => ({
  key,
  label,
  type: "text",
  required,
});
const ref = (key: string, label: string): Field => ({
  key,
  label,
  type: "ref",
  required: true,
});
const status = (): Field => ({
  key: "status",
  label: "Status",
  type: "select",
  required: true,
  options: ["Aktif", "Nonaktif"],
  default: "Aktif",
});
const password = (): Field => ({
  key: "password",
  label: "Password",
  type: "password",
  required: true,
  help: "Minimal 6 karakter. Kosongkan saat edit jika tidak ingin mengganti.",
});

export const RESOURCES: Record<string, Resource> = {
  kelas: {
    key: "kelas",
    label: "Kelas & rombel",
    singular: "Kelas",
    description: "Kelola rombel dan ruang kelas pembelajaran.",
    roles: adminRoles,
    fields: [
      text("judul", "Nama kelas"),
      text("jurusan", "Jurusan"),
      { key: "tingkat", label: "Tingkat", type: "number", required: true, min: 1, max: 99 },
      text("rombel", "Rombel"),
    ],
    columns: [
      { key: "nama", label: "Kelas" },
      { key: "jurusan", label: "Jurusan" },
      { key: "jumlahSiswa", label: "Siswa" },
    ],
  },
  siswa: {
    key: "siswa",
    label: "Data siswa",
    singular: "Siswa",
    description: "Kelola akun siswa.",
    roles: adminRoles,
    fields: [
      text("nama", "Nama lengkap"),
      { ...text("email", "Email"), type: "email" },
      text("nis", "NIS"),
      ref("kelasId", "Kelas"),
      text("semester", "Semester", false),
      status(),
      password(),
    ],
    columns: [
      { key: "nama", label: "Nama" },
      { key: "nis", label: "NIS" },
      { key: "kelas", label: "Kelas" },
      { key: "email", label: "Email" },
      { key: "status", label: "Status" },
    ],
  },
  guru: {
    key: "guru",
    label: "Guru & pelajaran",
    singular: "Guru",
    description: "Kelola akun guru.",
    roles: adminRoles,
    fields: [
      text("nama", "Nama lengkap"),
      { ...text("email", "Email"), type: "email" },
      text("nik", "NIK", false),
      status(),
      password(),
    ],
    columns: [
      { key: "nama", label: "Nama guru" },
      { key: "email", label: "Email" },
      { key: "mataPelajaran", label: "Mata pelajaran" },
      { key: "status", label: "Status" },
    ],
  },
  kepsek: {
    key: "kepsek",
    label: "Akun kepala sekolah",
    singular: "Kepsek",
    description: "Kelola akun kepala sekolah.",
    roles: adminRoles,
    fields: [text("nama", "Nama lengkap"), { ...text("email", "Email"), type: "email" }, status(), password()],
    columns: [{ key: "nama", label: "Nama" }, { key: "email", label: "Email" }, { key: "status", label: "Status" }],
  },
  kurikulum: {
    key: "kurikulum",
    label: "Akun kurikulum",
    singular: "Kurikulum",
    description: "Kelola akun tim kurikulum.",
    roles: adminRoles,
    fields: [text("nama", "Nama lengkap"), { ...text("email", "Email"), type: "email" }, status(), password()],
    columns: [{ key: "nama", label: "Nama" }, { key: "email", label: "Email" }, { key: "status", label: "Status" }],
  },
  materi: {
    key: "materi",
    label: "Materi",
    singular: "Materi",
    description: "Bagikan materi untuk kelas yang dipilih.",
    roles: [...contentRoles, "kurikulum"],
    fields: [
      text("judul", "Judul materi"),
      text("tipe", "Jenis materi"),
      { ...text("url", "File / tautan"), type: "file" },
      ref("kelasId", "Kelas"),
      text("mapel", "Mata pelajaran"),
      { key: "deskripsi", label: "Deskripsi", type: "textarea" },
    ],
    columns: [{ key: "judul", label: "Judul materi" }, { key: "kelas", label: "Kelas" }, { key: "mataPelajaran", label: "Mata pelajaran" }],
  },
  tugas: {
    key: "tugas",
    label: "Tugas",
    singular: "Tugas",
    description: "Buat tugas pembelajaran dan tentukan kelas tujuan.",
    roles: contentRoles,
    fields: [
      text("judul", "Judul tugas"),
      { key: "isi", label: "Petunjuk", type: "textarea" },
      ref("kelasId", "Kelas"),
      text("mapel", "Mata pelajaran"),
      { key: "deadlineAt", label: "Deadline", type: "datetime" },
    ],
    columns: [{ key: "judul", label: "Judul tugas" }, { key: "kelas", label: "Kelas" }, { key: "terkumpul", label: "Terkumpul" }, { key: "deadlineAt", label: "Deadline", type: "date" }],
  },
  ujian: {
    key: "ujian",
    label: "Asesmen",
    singular: "Asesmen",
    description: "Kelola ujian dan kuis.",
    roles: contentRoles,
    fields: [
      text("judul", "Judul"),
      { key: "tipe", label: "Jenis", type: "select", required: true, options: ["Kuis", "Ujian"], default: "Ujian" },
      ref("kelasId", "Kelas"),
      text("mapel", "Mata pelajaran"),
      { key: "durasiMenit", label: "Durasi (menit)", type: "number", required: true, min: 1, max: 600, default: 60 },
      { key: "publishedAt", label: "Mulai tersedia", type: "datetime" },
      { key: "deadlineAt", label: "Deadline", type: "datetime" },
    ],
    columns: [{ key: "judul", label: "Judul" }, { key: "tipe", label: "Tipe" }, { key: "kelas", label: "Kelas" }, { key: "jumlahSoal", label: "Soal" }],
  },
  soal: {
    key: "soal",
    label: "Bank soal",
    singular: "Soal",
    description: "Atur soal asesmen. Kunci jawaban tidak ditampilkan dalam mode pengerjaan.",
    roles: contentRoles,
    fields: [
      ref("asesmenId", "Asesmen"),
      { key: "pertanyaan", label: "Pertanyaan", type: "textarea", required: true },
      { key: "tipe", label: "Jenis soal", type: "select", required: true, options: ["Pilihan ganda", "Kotak centang", "Esai"], default: "Pilihan ganda" },
      { key: "pilihan", label: "Pilihan jawaban", type: "list", help: "Wajib diisi untuk pilihan ganda dan kotak centang; kosongkan untuk esai." },
      { key: "jawabanBenar", label: "Nomor pilihan benar", type: "textarea", help: "Contoh: 2 atau 1,3. Kosongkan untuk esai." },
      { key: "urutan", label: "Urutan", type: "number", required: true, min: 1, default: 1 },
    ],
    columns: [{ key: "ujianJudul", label: "Asesmen" }, { key: "urutan", label: "No." }, { key: "tipe", label: "Jenis" }, { key: "pertanyaan", label: "Pertanyaan" }],
  },
  hasil: {
    key: "hasil",
    label: "Hasil ujian",
    singular: "Hasil",
    description: "Hasil akademik siswa; percobaan akun admin tidak ditampilkan di sini.",
    roles: contentRoles,
    readOnly: true,
    fields: [],
    columns: [{ key: "siswaNama", label: "Siswa" }, { key: "ujianJudul", label: "Asesmen" }, { key: "skor", label: "Skor" }, { key: "status", label: "Status" }],
  },
  mapel: {
    key: "mapel",
    label: "Mata pelajaran",
    singular: "Mata pelajaran",
    description: "Kelola mata pelajaran.",
    roles: adminRoles,
    fields: [text("nama", "Nama mata pelajaran")],
    columns: [{ key: "nama", label: "Mata pelajaran" }],
  },
  kalender: {
    key: "kalender",
    label: "Kalender akademik",
    singular: "Kegiatan",
    description: "Kelola jadwal akademik sekolah.",
    roles: ["kurikulum", ...adminRoles],
    deleteConfirm: "Hapus kegiatan kalender ini?",
    fields: [
      text("judul", "Nama kegiatan"),
      { key: "jenis", label: "Jenis kegiatan", type: "select", required: true, options: ["Ujian", "Libur", "Kegiatan", "Lainnya"] },
      { key: "mulaiPada", label: "Mulai", type: "datetime", required: true },
      { key: "selesaiPada", label: "Selesai", type: "datetime" },
      { key: "deskripsi", label: "Keterangan", type: "textarea" },
    ],
    columns: [
      { key: "judul", label: "Kegiatan" },
      { key: "jenis", label: "Jenis" },
      { key: "mulaiPada", label: "Mulai", type: "datetime" },
      { key: "selesaiPada", label: "Selesai", type: "datetime" },
    ],
  },
};

export function getResource(key: string) {
  return RESOURCES[key] ?? null;
}

export function toId(value: unknown) {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const id = String(value).trim();
  return id && id.length <= 191 ? id : null;
}

export function serializeResource(resource: Resource) {
  return {
    ...resource,
    addLabel: `+ Tambah ${resource.singular}`,
    deleteLabel: "Hapus",
    deleteConfirm: resource.deleteConfirm ?? null,
    filterBy: null,
    filterLabel: null,
    rowLinks:
      resource.key === "kelas"
        ? [{ label: "Kelola siswa", href: "/dashboard/admin/kelas-siswa/{id}" }]
        : [],
    fields: resource.fields.map((field) => ({
      ...field,
      createOnly: false,
      defaultNow: false,
      sizeField: null,
    })),
    columns: resource.columns.map((column) => ({ ...column, of: null })),
  };
}

export async function beforeDelete(resource: Resource, row: { id: string }) {
  if (resource.key !== "kelas") return null;
  const inUse = await prisma.kelas.findFirst({
    where: {
      id: row.id,
      OR: [
        { siswa: { some: {} } },
        { guruMapel: { some: {} } },
        { tugasKelas: { some: {} } },
        { asesmenKelas: { some: {} } },
        { materiKelas: { some: {} } },
      ],
    },
    select: { id: true },
  });
  return inUse ? "Kelas masih memiliki siswa atau konten pembelajaran." : null;
}

async function classOptions() {
  return prisma.kelas.findMany({
    include: { kelasReferensi: { select: { label: true } } },
    orderBy: { judul: "asc" },
  });
}

export async function loadRefOptions(resource: Resource) {
  const refs = new Set(resource.fields.filter((field) => field.type === "ref").map((field) => field.key));
  const options: Record<string, { value: string; label: string }[]> = {};
  if (refs.has("kelasId")) {
    options.kelasId = (await classOptions()).map((kelas) => ({
      value: kelas.id,
      label: kelas.kelasReferensi?.label ?? kelas.judul,
    }));
  }
  if (refs.has("asesmenId")) {
    options.asesmenId = (await prisma.asesmen.findMany({ orderBy: { judul: "asc" } })).map((exam) => ({
      value: exam.id,
      label: exam.judul,
    }));
  }
  return options;
}

export async function listRows(resource: Resource, filter: Record<string, string> = {}, actor?: { id: string; roleId: string }) {
  const key = resource.key;
  if (key === "kelas") {
    const classes = await prisma.kelas.findMany({
      include: { kelasReferensi: { include: { jurusan: true } }, _count: { select: { siswa: true } } },
      orderBy: { judul: "asc" },
    });
    return classes.map((kelas) => ({
      id: kelas.id,
      nama: kelas.kelasReferensi?.label ?? kelas.judul,
      judul: kelas.judul,
      jurusan: kelas.kelasReferensi?.jurusan?.nama ?? "-",
      tingkat: kelas.kelasReferensi?.tingkat ?? null,
      rombel: kelas.kelasReferensi?.rombel ?? null,
      jumlahSiswa: kelas._count.siswa,
    }));
  }
  if (["siswa", "guru", "kepsek", "kurikulum"].includes(key)) {
    const role: Record<string, Role> = { siswa: Role.SISWA, guru: Role.GURU, kepsek: Role.KEPSEK, kurikulum: Role.KURIKULUM };
    const users = await prisma.user.findMany({
      where: {
        role: role[key],
        ...(filter.kelasId ? { kelasSiswa: { some: { kelasId: filter.kelasId } } } : {}),
      },
      include: { kelasReferensi: { include: { jurusan: true } }, kelasGuruMapel: { include: { mapel: true } } },
      orderBy: { nama: "asc" },
    });
    return users.map((user) => ({
      id: user.id,
      nama: user.nama,
      email: user.email,
      nis: user.nis,
      nik: user.nik,
      kelasId: user.kelasSiswa[0]?.kelasId ?? "",
      kelas: user.kelasReferensi?.label ?? user.kelasSiswa[0]?.kelasId ?? "-",
      jurusan: user.kelasReferensi?.jurusan?.nama ?? "-",
      semester: user.semester,
      status: user.status,
      mataPelajaran: user.kelasGuruMapel.map((item) => item.mapel.nama).join(", "),
    }));
  }
  if (key === "mapel") {
    return prisma.mapel.findMany({ orderBy: { nama: "asc" } });
  }
  if (key === "kalender") {
    return prisma.kalenderAkademik.findMany({ orderBy: [{ mulaiPada: "asc" }, { id: "asc" }] });
  }
  if (key === "materi") {
    const rows = await prisma.materi.findMany({
      where: actor?.roleId === "guru" ? { creatorId: actor.id } : {},
      include: { mapel: true, kelasTujuan: { include: { kelas: { include: { kelasReferensi: true } } } } },
      orderBy: { createdAt: "desc" },
    });
    return rows.map((row) => ({
      id: row.id, judul: row.judul, tipe: row.tipe, url: row.url, deskripsi: row.deskripsi,
      mapel: row.mapel?.nama ?? "", mataPelajaran: row.mapel?.nama ?? "",
      kelasId: row.kelasTujuan[0]?.kelasId ?? "",
      kelas: row.kelasTujuan.map((item) => item.kelas.kelasReferensi?.label ?? item.kelas.judul).join(", "),
    }));
  }
  if (key === "tugas") {
    const rows = await prisma.tugas.findMany({
      where: actor?.roleId === "guru" ? { creatorId: actor.id } : {},
      include: { mapel: true, kelasTujuan: { include: { kelas: { include: { kelasReferensi: true } } } }, submission: { where: { isPracticeAttempt: false, status: "DIKUMPULKAN" } } },
      orderBy: { createdAt: "desc" },
    });
    return rows.map((row) => ({
      id: row.id, judul: row.judul, isi: row.isi, mapel: row.mapel?.nama ?? "",
      kelasId: row.kelasTujuan[0]?.kelasId ?? "",
      kelas: row.kelasTujuan.map((item) => item.kelas.kelasReferensi?.label ?? item.kelas.judul).join(", "),
      deadlineAt: row.deadlineAt?.toISOString() ?? "", terkumpul: row.submission.length,
    }));
  }
  if (key === "ujian") {
    const rows = await prisma.asesmen.findMany({
      where: actor?.roleId === "guru" ? { creatorId: actor.id } : {},
      include: { mapel: true, kelasTujuan: { include: { kelas: { include: { kelasReferensi: true } } } }, _count: { select: { soal: true } } },
      orderBy: { createdAt: "desc" },
    });
    return rows.map((row) => ({
      id: row.id, judul: row.judul, tipe: row.tipe === "KUIS" ? "Kuis" : "Ujian",
      mapel: row.mapel?.nama ?? "", kelasId: row.kelasTujuan[0]?.kelasId ?? "",
      kelas: row.kelasTujuan.map((item) => item.kelas.kelasReferensi?.label ?? item.kelas.judul).join(", "),
      durasiMenit: row.durasiMenit, publishedAt: row.publishedAt?.toISOString() ?? "",
      deadlineAt: row.deadlineAt?.toISOString() ?? "", jumlahSoal: row._count.soal,
    }));
  }
  if (key === "soal") {
    const rows = await prisma.soal.findMany({
      where: actor?.roleId === "guru" ? { asesmen: { creatorId: actor.id } } : {},
      include: { asesmen: true, opsi: { orderBy: { urutan: "asc" } } },
      orderBy: [{ urutan: "asc" }, { id: "asc" }],
    });
    return rows.map((row) => ({
      id: row.id, asesmenId: row.asesmenId, ujianJudul: row.asesmen.judul,
      pertanyaan: row.pertanyaan, pilihan: row.opsi.map((option) => option.teks),
      tipe: row.tipe === TipeSoal.CHECKBOX ? "Kotak centang" : row.tipe === TipeSoal.ESSAY ? "Esai" : "Pilihan ganda",
      jawabanBenar: row.opsi.flatMap((option, index) => option.isBenar ? [index + 1] : []).join(","),
      urutan: row.urutan,
    }));
  }
  if (key === "hasil") {
    const rows = await prisma.submission.findMany({
      where: { isPracticeAttempt: false, siswa: { role: Role.SISWA }, ...(actor?.roleId === "guru" ? { asesmen: { creatorId: actor.id } } : {}) },
      include: { siswa: true, asesmen: true },
      orderBy: { submittedAt: "desc" },
    });
    return rows.map((row) => ({
      id: row.id, siswaNama: row.siswa.nama, ujianJudul: row.asesmen.judul, skor: row.nilaiAkhir, status: row.status,
    }));
  }
  return [];
}

export async function getRow(resource: Resource, id: string, actor?: { id: string; roleId: string }) {
  const rows = await listRows(resource, {}, actor);
  return rows.find((row) => row.id === id) ?? null;
}

export async function parseInput(resource: Resource, body: Record<string, unknown>, isCreate: boolean) {
  const values: Record<string, unknown> = {};
  for (const field of resource.fields) {
    if (field.createOnly && !isCreate) continue;
    let value = body[field.key];
    if (value == null || value === "") {
      if (field.default !== undefined && isCreate) value = field.default;
      else if (field.required && !(field.type === "password" && !isCreate)) return { error: `${field.label} wajib diisi.` };
      else continue;
    }
    if (field.type === "password") {
      if (String(value).length < 6 || String(value).length > 100) return { error: "Password harus 6 sampai 100 karakter." };
    } else if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) {
      return { error: `${field.label} tidak valid.` };
    } else if (field.type === "number") {
      const number = Number(value);
      if (!Number.isInteger(number) || (field.min != null && number < field.min) || (field.max != null && number > field.max)) {
        return { error: `${field.label} tidak valid.` };
      }
      value = number;
    } else if (field.type === "list") {
      value = (Array.isArray(value) ? value : String(value).split("\n")).map(String).map((item) => item.trim()).filter(Boolean);
      if ((value as string[]).length > 0 && (value as string[]).length < 2) return { error: `${field.label}: isi minimal 2 pilihan.` };
    } else if (field.type === "datetime") {
      const date = new Date(String(value));
      if (Number.isNaN(date.getTime())) return { error: `${field.label} tidak valid.` };
      value = date;
    } else if (field.type === "ref") {
      const id = toId(value);
      if (!id) return { error: `${field.label} tidak valid.` };
      const exists =
        field.key === "kelasId"
          ? await prisma.kelas.findUnique({ where: { id }, select: { id: true } })
          : field.key === "asesmenId"
            ? await prisma.asesmen.findUnique({ where: { id }, select: { id: true } })
            : null;
      if (!exists) return { error: `${field.label} tidak ditemukan.` };
      value = id;
    } else if (typeof value === "string") {
      value = value.trim();
    }
    values[field.key] = value;
  }
  if (resource.key === "soal") {
    const type = values.tipe === "Kotak centang"
      ? TipeSoal.CHECKBOX
      : values.tipe === "Esai"
        ? TipeSoal.ESSAY
        : TipeSoal.PILIHAN_GANDA;
    const choices = Array.isArray(values.pilihan) ? values.pilihan as string[] : [];
    if (type !== TipeSoal.ESSAY && choices.length < 2) {
      return { error: "Soal pilihan ganda atau kotak centang harus memiliki minimal 2 pilihan." };
    }
    const rawCorrect = String(values.jawabanBenar ?? "").trim();
    const correctIndexes = rawCorrect
      ? rawCorrect.split(",").map((part) => Number(part.trim()) - 1)
      : [];
    if (type === TipeSoal.ESSAY) {
      if (rawCorrect || choices.length) return { error: "Soal esai tidak menggunakan pilihan atau kunci jawaban." };
    } else {
      if (!correctIndexes.length || correctIndexes.some((index) => !Number.isInteger(index) || index < 0 || index >= choices.length)) {
        return { error: "Nomor pilihan benar tidak valid." };
      }
      if (type === TipeSoal.PILIHAN_GANDA && correctIndexes.length !== 1) {
        return { error: "Pilihan ganda harus memiliki tepat satu jawaban benar." };
      }
      if (new Set(correctIndexes).size !== correctIndexes.length) {
        return { error: "Nomor jawaban benar tidak boleh berulang." };
      }
    }
    values.tipe = type;
    values.pilihan = choices;
    values.jawabanBenar = correctIndexes;
  }
  if (
    resource.key === "kalender" &&
    values.mulaiPada instanceof Date &&
    values.selesaiPada instanceof Date &&
    values.selesaiPada < values.mulaiPada
  ) {
    return { error: "Waktu selesai harus setelah waktu mulai." };
  }
  return { values };
}

async function userRoleForResource(key: string) {
  const roles: Record<string, Role> = {
    siswa: Role.SISWA, guru: Role.GURU, kepsek: Role.KEPSEK, kurikulum: Role.KURIKULUM,
  };
  return roles[key];
}

async function connectMapel(name: unknown) {
  if (typeof name !== "string" || !name.trim()) return undefined;
  return prisma.mapel.upsert({ where: { nama: name.trim() }, update: {}, create: { nama: name.trim() } });
}

async function prepareClassReference(values: Record<string, unknown>) {
  const jurusanName = String(values.jurusan ?? "").trim();
  const label = String(values.judul ?? "").trim();
  const tingkat = Number(values.tingkat);
  const rombel = String(values.rombel ?? "").trim();
  if (!jurusanName || !label || !Number.isInteger(tingkat) || !rombel) throw new Error("Lengkapi nama kelas, jurusan, tingkat, dan rombel.");
  const jurusan = await prisma.jurusan.upsert({ where: { nama: jurusanName }, update: {}, create: { nama: jurusanName } });
  return prisma.kelasReferensi.upsert({
    where: { label },
    update: { jenjang: "SMK", tingkat, rombel, jurusanId: jurusan.id },
    create: { label, jenjang: "SMK", tingkat, rombel, jurusanId: jurusan.id },
  });
}

export async function createRow(resource: Resource, values: Record<string, unknown>, actor: { id: string; roleId: string }) {
  const key = resource.key;
  if (key === "kelas") {
    const reference = await prepareClassReference(values);
    const row = await prisma.kelas.upsert({
      where: { kelasReferensiId: reference.id },
      update: { judul: reference.label },
      create: { judul: reference.label, kelasReferensiId: reference.id },
    });
    return row.id;
  }
  const role = await userRoleForResource(key);
  if (role) {
    const kelasId = typeof values.kelasId === "string" ? values.kelasId : undefined;
    const kelas = kelasId ? await prisma.kelas.findUnique({ where: { id: kelasId }, select: { kelasReferensiId: true } }) : null;
    const user = await prisma.user.create({
      data: {
        nama: String(values.nama),
        email: String(values.email).toLowerCase(),
        password: hashPassword(String(values.password)),
        role,
        status: String(values.status ?? "Aktif"),
        nis: key === "siswa" ? String(values.nis) : undefined,
        nik: key === "guru" && values.nik ? String(values.nik) : undefined,
        semester: key === "siswa" ? String(values.semester ?? "") : undefined,
        kelasReferensiId: kelas?.kelasReferensiId ?? undefined,
      },
    });
    if (key === "siswa" && kelasId) {
      await prisma.kelasSiswa.create({ data: { siswaId: user.id, kelasId } });
    }
    return user.id;
  }
  if (key === "mapel") return (await prisma.mapel.create({ data: { nama: String(values.nama) } })).id;
  if (key === "kalender") {
    const row = await prisma.kalenderAkademik.create({
      data: {
        judul: String(values.judul),
        jenis: String(values.jenis),
        mulaiPada: values.mulaiPada as Date,
        selesaiPada: values.selesaiPada as Date | undefined,
        deskripsi: String(values.deskripsi ?? "") || null,
        creatorId: actor.id,
      },
    });
    return row.id;
  }
  if (["materi", "tugas", "ujian"].includes(key)) {
    const kelasId = String(values.kelasId);
    const mapel = await connectMapel(values.mapel);
    if (!mapel) throw new Error("Mata pelajaran wajib dipilih.");
    if (key === "materi") {
      const row = await prisma.materi.create({
        data: { creatorId: actor.id, accessToken: randomUUID(), judul: String(values.judul), tipe: String(values.tipe), url: String(values.url), deskripsi: String(values.deskripsi ?? ""), mapelId: mapel.id, kelasTujuan: { create: { kelasId } } },
      });
      return row.id;
    }
    if (key === "tugas") {
      const row = await prisma.tugas.create({
        data: { creatorId: actor.id, accessToken: randomUUID(), judul: String(values.judul), isi: String(values.isi ?? ""), mapelId: mapel.id, deadlineAt: values.deadlineAt as Date | undefined, publishedAt: new Date(), kelasTujuan: { create: { kelasId } } },
      });
      return row.id;
    }
    const row = await prisma.asesmen.create({
      data: { creatorId: actor.id, accessToken: randomUUID(), judul: String(values.judul), tipe: values.tipe === "Kuis" ? TipeAsesmen.KUIS : TipeAsesmen.UJIAN, durasiMenit: Number(values.durasiMenit), mapelId: mapel.id, publishedAt: values.publishedAt as Date | undefined, deadlineAt: values.deadlineAt as Date | undefined, kelasTujuan: { create: { kelasId } } },
    });
    return row.id;
  }
  if (key === "soal") {
    const choices = values.pilihan as string[];
    const correct = values.jawabanBenar as number[];
    const row = await prisma.soal.create({
      data: {
        asesmenId: String(values.asesmenId),
        urutan: Number(values.urutan ?? 1),
        tipe: values.tipe as TipeSoal,
        pertanyaan: String(values.pertanyaan),
        opsi: {
          create: values.tipe === TipeSoal.ESSAY
            ? []
            : choices.map((teks, index) => ({ teks, urutan: index, isBenar: correct.includes(index) })),
        },
      },
    });
    return row.id;
  }
  throw new Error("Resource tidak dapat dibuat.");
}

export async function updateRow(resource: Resource, id: string, values: Record<string, unknown>) {
  if (resource.key === "mapel") {
    await prisma.mapel.update({ where: { id }, data: { nama: String(values.nama) } });
    return;
  }
  if (resource.key === "kalender") {
    await prisma.kalenderAkademik.update({
      where: { id },
      data: {
        ...(values.judul !== undefined ? { judul: String(values.judul) } : {}),
        ...(values.jenis !== undefined ? { jenis: String(values.jenis) } : {}),
        ...(values.mulaiPada !== undefined ? { mulaiPada: values.mulaiPada as Date } : {}),
        ...(values.selesaiPada !== undefined ? { selesaiPada: values.selesaiPada as Date } : {}),
        ...(values.deskripsi !== undefined ? { deskripsi: String(values.deskripsi) || null } : {}),
      },
    });
    return;
  }
  const role = await userRoleForResource(resource.key);
  if (role) {
    const data = {
        ...(values.nama !== undefined ? { nama: String(values.nama) } : {}),
        ...(values.email !== undefined ? { email: String(values.email).toLowerCase() } : {}),
        ...(values.nis !== undefined ? { nis: String(values.nis) } : {}),
        ...(values.nik !== undefined ? { nik: String(values.nik) || null } : {}),
        ...(values.status !== undefined ? { status: String(values.status) } : {}),
        ...(values.semester !== undefined ? { semester: String(values.semester) || null } : {}),
        ...(values.password ? { password: hashPassword(String(values.password)) } : {}),
      };
    if (resource.key === "siswa" && values.kelasId) {
      const selectedClass = await prisma.kelas.findUnique({
        where: { id: String(values.kelasId) },
        select: { kelasReferensiId: true },
      });
      if (!selectedClass) throw new Error("Kelas tidak ditemukan.");
      await prisma.$transaction([
        prisma.user.update({
          where: { id, role },
          data: { ...data, kelasReferensiId: selectedClass.kelasReferensiId },
        }),
        prisma.kelasSiswa.deleteMany({ where: { siswaId: id } }),
        prisma.kelasSiswa.create({ data: { siswaId: id, kelasId: String(values.kelasId) } }),
      ]);
      return;
    }
    await prisma.user.update({ where: { id, role }, data });
    return;
  }
  if (resource.key === "kelas") {
    const reference = await prepareClassReference(values);
    await prisma.kelas.update({ where: { id }, data: { judul: reference.label, kelasReferensiId: reference.id } });
    return;
  }
  if (resource.key === "materi") {
    const mapel = values.mapel ? await connectMapel(values.mapel) : undefined;
    await prisma.materi.update({
      where: { id },
      data: {
        ...(values.judul !== undefined ? { judul: String(values.judul) } : {}),
        ...(values.tipe !== undefined ? { tipe: String(values.tipe) } : {}),
        ...(values.url !== undefined ? { url: String(values.url) } : {}),
        ...(values.deskripsi !== undefined ? { deskripsi: String(values.deskripsi) } : {}),
        ...(mapel ? { mapelId: mapel.id } : {}),
        ...(values.kelasId ? { kelasTujuan: { deleteMany: {}, create: { kelasId: String(values.kelasId) } } } : {}),
      },
    });
    return;
  }
  if (resource.key === "tugas") {
    const mapel = values.mapel ? await connectMapel(values.mapel) : undefined;
    await prisma.tugas.update({
      where: { id },
      data: {
        ...(values.judul !== undefined ? { judul: String(values.judul) } : {}),
        ...(values.isi !== undefined ? { isi: String(values.isi) } : {}),
        ...(values.deadlineAt !== undefined ? { deadlineAt: values.deadlineAt as Date } : {}),
        ...(mapel ? { mapelId: mapel.id } : {}),
        ...(values.kelasId ? { kelasTujuan: { deleteMany: {}, create: { kelasId: String(values.kelasId) } } } : {}),
      },
    });
    return;
  }
  if (resource.key === "ujian") {
    const mapel = values.mapel ? await connectMapel(values.mapel) : undefined;
    await prisma.asesmen.update({
      where: { id },
      data: {
        ...(values.judul !== undefined ? { judul: String(values.judul) } : {}),
        ...(values.tipe !== undefined ? { tipe: values.tipe === "Kuis" ? TipeAsesmen.KUIS : TipeAsesmen.UJIAN } : {}),
        ...(values.durasiMenit !== undefined ? { durasiMenit: Number(values.durasiMenit) } : {}),
        ...(values.publishedAt !== undefined ? { publishedAt: values.publishedAt as Date } : {}),
        ...(values.deadlineAt !== undefined ? { deadlineAt: values.deadlineAt as Date } : {}),
        ...(mapel ? { mapelId: mapel.id } : {}),
        ...(values.kelasId ? { kelasTujuan: { deleteMany: {}, create: { kelasId: String(values.kelasId) } } } : {}),
      },
    });
    return;
  }
  if (resource.key === "soal") {
    const choices = values.pilihan as string[] | undefined;
    const correct = values.jawabanBenar as number[];
    const type = values.tipe as TipeSoal;
    await prisma.soal.update({
      where: { id },
      data: {
        ...(values.asesmenId ? { asesmenId: String(values.asesmenId) } : {}),
        ...(values.pertanyaan !== undefined ? { pertanyaan: String(values.pertanyaan) } : {}),
        ...(values.urutan !== undefined ? { urutan: Number(values.urutan) } : {}),
        ...(type ? { tipe: type } : {}),
        opsi: {
          deleteMany: {},
          create: type === TipeSoal.ESSAY
            ? []
            : (choices ?? []).map((teks, index) => ({ teks, urutan: index, isBenar: correct.includes(index) })),
        },
      },
    });
    return;
  }
  throw new Error("Pengubahan resource pembelajaran belum tersedia.");
}

export async function deleteRow(resource: Resource, id: string) {
  if (resource.key === "mapel") {
    await prisma.mapel.delete({ where: { id } });
  } else if (resource.key === "kalender") {
    await prisma.kalenderAkademik.delete({ where: { id } });
  } else if (resource.key === "materi") {
    await prisma.materi.delete({ where: { id } });
  } else if (resource.key === "tugas") {
    await prisma.tugas.delete({ where: { id } });
  } else if (resource.key === "ujian") {
    await prisma.asesmen.delete({ where: { id } });
  } else if (resource.key === "soal") {
    await prisma.soal.delete({ where: { id } });
  } else if (["siswa", "guru", "kepsek", "kurikulum"].includes(resource.key)) {
    await prisma.user.delete({ where: { id } });
  } else if (resource.key === "kelas") {
    await prisma.kelas.delete({ where: { id } });
  } else {
    throw new Error("Resource tidak dapat dihapus.");
  }
}
