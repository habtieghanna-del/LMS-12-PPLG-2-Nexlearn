import { PageHead } from "@/components/ui";
import TugasList from "@/components/TugasList";
import { requireRole } from "@/lib/get-auth";
import { getTugas } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function SiswaTugas() {
  const siswa = await requireRole("siswa");
  const tugas = await getTugas(siswa);
  return (
    <>
      <PageHead title="Tugas saya" subtitle="Daftar tugas dari semua mata pelajaran. Kerjakan dan kumpulkan tepat waktu." />
      <TugasList initialTugas={tugas} />
    </>
  );
}
