import { PageHead, DataTable } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getKurikulumEvaluasi } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function KurikulumEvaluasi() {
  await requireRole("kurikulum");
  const subjects = await getKurikulumEvaluasi();
  const rows = subjects.map((item) => [item.mapel, item.materi, item.tugas, item.asesmen]);
  return (
    <>
      <PageHead title="Evaluasi" subtitle="Jumlah konten pembelajaran yang tercatat per mata pelajaran. Status revisi dan catatan peninjauan belum disimpan dalam model data." />
      <DataTable columns={["Mata pelajaran", "Materi", "Tugas", "Asesmen"]} rows={rows} />
      {!rows.length && <p className="mt-4 text-[#8a8582]">Belum ada mata pelajaran.</p>}
    </>
  );
}
