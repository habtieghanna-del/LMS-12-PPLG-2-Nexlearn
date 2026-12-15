import { PageHead, DataTable, EmptyState } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getNilaiSiswa } from "@/lib/queries";

export const dynamic = "force-dynamic";

const fmt = (n) => (n == null ? "—" : n);

export default async function SiswaNilai() {
  const siswa = await requireRole("siswa");
  const nilai = await getNilaiSiswa(siswa);
  const rows = nilai.map((n) => [n.pelajaran, fmt(n.kuis), fmt(n.ujian), fmt(n.tugas), fmt(n.rata)]);
  return (
    <>
      <PageHead title="Nilai" subtitle="Rekap nilai kuis, ujian, dan tugas per mata pelajaran." />
      <DataTable columns={["Pelajaran", "Kuis", "Ujian", "Tugas", "Rata-rata"]} rows={rows} />
      {rows.length === 0 && <EmptyState>Belum ada nilai.</EmptyState>}
    </>
  );
}
