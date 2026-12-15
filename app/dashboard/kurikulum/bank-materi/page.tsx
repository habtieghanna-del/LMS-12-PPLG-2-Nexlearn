import { PageHead, DataTable } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getKurikulumMateri } from "@/lib/admin";
import { formatTanggal } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function KurikulumBankMateri() {
  await requireRole("kurikulum");
  const materials = await getKurikulumMateri();
  const rows = materials.map((item) => [
    item.judul,
    item.mapel,
    item.kelas,
    item.guru,
    item.jenis,
    formatTanggal(item.dibuat),
    <a key={item.id} href={item.url} target="_blank" rel="noreferrer" className="text-[#38e0f2] hover:underline">Buka</a>,
  ]);
  return (
    <>
      <PageHead title="Bank materi" subtitle="Materi yang tersimpan di NexLearn beserta mata pelajaran, kelas tujuan, dan pembuatnya." />
      <DataTable columns={["Judul", "Mata pelajaran", "Kelas", "Dibuat oleh", "Jenis", "Tanggal", ""]} rows={rows} />
      {!rows.length && <p className="mt-4 text-[#8a8582]">Belum ada materi ajar.</p>}
    </>
  );
}
