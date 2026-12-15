import { PageHead, DataTable } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getKurikulumKalender } from "@/lib/admin";
import { formatTanggalJam } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function KurikulumKalender() {
  await requireRole("kurikulum");
  const calendar = await getKurikulumKalender();
  const rows = calendar.map((item) => [
    item.kegiatan,
    item.mapel,
    item.jenisTanggal,
    formatTanggalJam(item.tanggal),
  ]);
  return (
    <>
      <PageHead title="Kalender akademik" subtitle="Jadwal mulai dan tenggat asesmen serta tugas yang tercatat di sistem. Hari libur dan kegiatan umum belum dimodelkan." />
      <DataTable columns={["Kegiatan", "Mata pelajaran", "Jenis tanggal", "Tanggal"]} rows={rows} />
      {!rows.length && <p className="mt-4 text-[#8a8582]">Belum ada jadwal terbit atau tenggat.</p>}
    </>
  );
}
