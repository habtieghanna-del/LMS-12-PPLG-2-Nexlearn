import { PageHead } from "@/components/ui";
import PenilaianList from "@/components/PenilaianList";
import { requireRole } from "@/lib/get-auth";
import { getPengumpulan } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function GuruPenilaian() {
  await requireRole(["guru", "admin", "super-admin"]);
  const items = await getPengumpulan();
  return (
    <>
      <PageHead title="Penilaian tugas" subtitle="Lihat jawaban siswa dan beri nilai 0–100." />
      <PenilaianList initialItems={items} />
    </>
  );
}
