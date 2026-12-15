import { PageHead } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getKepsekApprovals } from "@/lib/admin";
import KepsekApprovalList from "@/components/KepsekApprovalList";

export const dynamic = "force-dynamic";

export default async function KepsekPersetujuan() {
  await requireRole("kepsek");
  const pending = await getKepsekApprovals();
  const items = pending.map((item) => ({
    id: item.id,
    judul: item.judul,
    tipe: item.tipe,
    creator: item.creator.nama,
    mapel: item.mapel?.nama ?? null,
    createdAt: item.createdAt.toISOString(),
  }));
  return (
    <>
      <PageHead title="Persetujuan asesmen" subtitle="Tinjau asesmen yang belum diterbitkan. Menyetujui akan membuat asesmen tersedia bagi siswa sesuai kelas tujuan dan jadwalnya." />
      <KepsekApprovalList initialItems={items} />
    </>
  );
}
