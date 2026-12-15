import { PageHead, DataTable } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getKepsekData } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function KepsekData() {
  await requireRole("kepsek");
  const data = await getKepsekData();
  const rows = data.map((item) => [item.jurusan, item.kelas, item.siswa, item.guru]);
  return (
    <>
      <PageHead title="Data guru & siswa" subtitle="Jumlah kelas, siswa aktif, dan guru pengajar berdasarkan data sekolah." />
      <DataTable columns={["Jurusan", "Kelas", "Siswa aktif", "Guru pengajar"]} rows={rows} />
      {!rows.length && <p className="mt-4 text-[#8a8582]">Belum ada data kelas atau penugasan.</p>}
    </>
  );
}
