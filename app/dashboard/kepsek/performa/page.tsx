import { PageHead, DataTable } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getKepsekPerforma } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function KepsekPerforma() {
  await requireRole("kepsek");
  const performance = await getKepsekPerforma();
  const rows = performance.map((row) => [
    row.jurusan,
    row.rataNilai == null ? "Belum ada nilai" : row.rataNilai,
    row.tugasDinilai,
    row.asesmenDinilai,
  ]);
  return (
    <>
      <PageHead title="Performa akademik" subtitle="Rata-rata nilai dari tugas dan asesmen yang telah dinilai, dikelompokkan per jurusan." />
      <DataTable columns={["Jurusan", "Rata-rata nilai", "Tugas dinilai", "Asesmen dinilai"]} rows={rows} />
      {!rows.length && <p className="mt-4 text-[#8a8582]">Belum ada data nilai yang dapat diringkas.</p>}
      <p className="mt-4 text-sm text-[#8a8582]">Data kehadiran dan kelulusan belum tersedia karena belum ada pencatatan untuk kedua hal tersebut.</p>
    </>
  );
}
