import { PageHead, DataTable } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getTugas, getUjian } from "@/lib/queries";
import { prisma } from "@/lib/prisma";
import { formatTanggalJam } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function SiswaJadwal() {
  const user = await requireRole("siswa");
  const [events, tasks, exams] = await Promise.all([
    prisma.kalenderAkademik.findMany({
      select: { id: true, judul: true, jenis: true, mulaiPada: true },
      orderBy: { mulaiPada: "asc" },
    }),
    getTugas(user),
    getUjian(user),
  ]);
  const agenda = [
    ...events.map((item) => ({
      id: item.id,
      kegiatan: item.judul,
      mapel: "-",
      jenis: item.jenis,
      tanggal: item.mulaiPada,
    })),
    ...tasks.filter((item) => item.deadline).map((item) => ({
      id: item.id,
      kegiatan: item.judul,
      mapel: item.mataPelajaran,
      jenis: "Tenggat tugas",
      tanggal: new Date(item.deadline!),
    })),
    ...exams.flatMap((item) => [
      ...(item.tanggal ? [{
        id: `${item.id}:mulai`,
        kegiatan: item.judul,
        mapel: item.mataPelajaran,
        jenis: "Mulai asesmen",
        tanggal: new Date(item.tanggal),
      }] : []),
      ...(item.deadline ? [{
        id: `${item.id}:tenggat`,
        kegiatan: item.judul,
        mapel: item.mataPelajaran,
        jenis: "Tenggat asesmen",
        tanggal: new Date(item.deadline),
      }] : []),
    ]),
  ].sort((a, b) => a.tanggal.getTime() - b.tanggal.getTime());
  const rows = agenda.map((item) => [
    item.kegiatan,
    item.mapel,
    item.jenis,
    formatTanggalJam(item.tanggal),
  ]);
  return (
    <>
      <PageHead title="Agenda akademik" subtitle="Kegiatan sekolah, ujian, dan tenggat tugas yang tersedia untukmu." />
      <DataTable columns={["Kegiatan", "Mata pelajaran", "Jenis", "Tanggal"]} rows={rows} />
      {!rows.length && <p className="mt-4 text-[#8a8582]">Belum ada agenda untuk kelasmu.</p>}
    </>
  );
}
