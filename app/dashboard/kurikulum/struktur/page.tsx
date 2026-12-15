import { PageHead, DataTable } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getKurikulumStruktur } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function KurikulumStruktur() {
  await requireRole("kurikulum");
  const structure = await getKurikulumStruktur();
  const rows = structure.map((item) => [item.jurusan, item.jenjang, item.kelas, item.mapel]);
  return (
    <>
      <PageHead title="Struktur kurikulum" subtitle="Ringkasan kelas aktif dan mata pelajaran yang sudah ditugaskan per jurusan. SKS tidak dicantumkan karena belum ada datanya." />
      <DataTable columns={["Jurusan", "Tingkat", "Kelas", "Mata pelajaran"]} rows={rows} />
      {!rows.length && <p className="mt-4 text-[#8a8582]">Belum ada kelas atau penugasan mata pelajaran.</p>}
    </>
  );
}
