import { randomBytes } from "node:crypto";
import dotenv from "dotenv";
import { Role } from "@prisma/client";

dotenv.config({ path: ".env.local", quiet: true });
dotenv.config({ path: ".env", quiet: true });

const demoUsers = [
  { nama: "Guru Demo", email: "guru@lms.sch.id", role: Role.GURU },
  { nama: "Siswa Demo", email: "siswa@lms.sch.id", role: Role.SISWA, nis: "2024001" },
];

let disconnect: (() => Promise<void>) | undefined;

function isLocalDatabase() {
  if (process.env.DATABASE_URL) {
    let url: URL;
    try {
      url = new URL(process.env.DATABASE_URL);
    } catch {
      throw new Error("DATABASE_URL tidak valid.");
    }
    return ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
  }
  return ["localhost", "127.0.0.1", "::1"].includes(process.env.DB_HOST || "127.0.0.1");
}

async function seed() {
  if (!isLocalDatabase()) {
    throw new Error("Seed akun demo dibatasi ke database lokal.");
  }

  const [{ prisma }, { hashPassword }] = await Promise.all([
    import("../lib/prisma"),
    import("../lib/hash"),
  ]);
  disconnect = () => prisma.$disconnect();

  const generatedCredentials: { email: string; password: string }[] = [];
  for (const user of demoUsers) {
    const existing = await prisma.user.findUnique({
      where: { email: user.email },
      select: { role: true },
    });
    if (existing) {
      if (existing.role !== user.role) {
        throw new Error(`${user.email} sudah digunakan oleh akun dengan role berbeda.`);
      }
      continue;
    }
    const password = randomBytes(24).toString("base64url");
    await prisma.user.create({
      data: {
        ...user,
        password: hashPassword(password),
        passwordSementara: false,
      },
    });
    generatedCredentials.push({ email: user.email, password });
  }

  if (generatedCredentials.length) {
    console.log("Kredensial akun demo baru (simpan dengan aman):");
    for (const account of generatedCredentials) {
      console.log(`${account.email}  ${account.password}`);
    }
  }

  const jurusan = await prisma.jurusan.upsert({
    where: { nama: "Pengembangan Perangkat Lunak" },
    update: {},
    create: { nama: "Pengembangan Perangkat Lunak" },
  });

  const kelasReferensi = await prisma.kelasReferensi.upsert({
    where: { label: "X PPLG 1" },
    update: {},
    create: {
      label: "X PPLG 1",
      jenjang: "SMK",
      tingkat: 10,
      rombel: "1",
      jurusanId: jurusan.id,
    },
  });

  const kelas = await prisma.kelas.upsert({
    where: { kelasReferensiId: kelasReferensi.id },
    update: {},
    create: { judul: kelasReferensi.label, kelasReferensiId: kelasReferensi.id },
  });

  const siswa = await prisma.user.findUniqueOrThrow({
    where: { email: "siswa@lms.sch.id" },
  });
  const guru = await prisma.user.findUniqueOrThrow({
    where: { email: "guru@lms.sch.id" },
  });

  await prisma.user.update({
    where: { id: siswa.id },
    data: { kelasReferensiId: kelasReferensi.id },
  });
  await prisma.kelasSiswa.upsert({
    where: { kelasId_siswaId: { kelasId: kelas.id, siswaId: siswa.id } },
    update: {},
    create: { kelasId: kelas.id, siswaId: siswa.id },
  });

  const mapel = await prisma.mapel.upsert({
    where: { nama: "Pemrograman Dasar" },
    update: {},
    create: { nama: "Pemrograman Dasar" },
  });
  await prisma.kelasGuruMapel.upsert({
    where: {
      kelasId_guruId_mapelId: {
        kelasId: kelas.id,
        guruId: guru.id,
        mapelId: mapel.id,
      },
    },
    update: {},
    create: { kelasId: kelas.id, guruId: guru.id, mapelId: mapel.id },
  });

  await prisma.materi.upsert({
    where: { accessToken: "nexlearn-demo-materi" },
    update: {},
    create: {
      creatorId: guru.id,
      accessToken: "nexlearn-demo-materi",
      judul: "Pengenalan Pemrograman",
      tipe: "Link",
      url: "https://developer.mozilla.org/id/docs/Learn",
      deskripsi: "Materi pengantar untuk kelas demo.",
      mapelId: mapel.id,
      kelasTujuan: { create: { kelasId: kelas.id } },
    },
  });

  await prisma.tugas.upsert({
    where: { accessToken: "nexlearn-demo-tugas" },
    update: {},
    create: {
      creatorId: guru.id,
      accessToken: "nexlearn-demo-tugas",
      judul: "Latihan algoritma dasar",
      isi: "Tuliskan langkah algoritma sederhana dan kumpulkan jawaban.",
      mapelId: mapel.id,
      publishedAt: new Date(),
      deadlineAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      kelasTujuan: { create: { kelasId: kelas.id } },
    },
  });

  const assessment = await prisma.asesmen.upsert({
    where: { accessToken: "nexlearn-demo-asesmen" },
    update: {},
    create: {
      creatorId: guru.id,
      accessToken: "nexlearn-demo-asesmen",
      judul: "Kuis Pemrograman Dasar",
      tipe: "KUIS",
      mapelId: mapel.id,
      durasiMenit: 15,
      publishedAt: new Date(),
      deadlineAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      kelasTujuan: { create: { kelasId: kelas.id } },
    },
  });

  const existingQuestion = await prisma.soal.findFirst({
    where: { asesmenId: assessment.id },
    select: { id: true },
  });
  if (!existingQuestion) {
    await prisma.soal.create({
      data: {
        asesmenId: assessment.id,
        urutan: 1,
        tipe: "PILIHAN_GANDA",
        pertanyaan: "Struktur data apa yang mengikuti prinsip LIFO?",
        opsi: {
          create: [
            { teks: "Queue", urutan: 0 },
            { teks: "Stack", urutan: 1, isBenar: true },
            { teks: "Graph", urutan: 2 },
            { teks: "Tree", urutan: 3 },
          ],
        },
      },
    });
  }
}

seed()
  .catch((error) => {
    console.error("Prisma seed failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnect?.();
  });
