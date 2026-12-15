import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead, Pill, DataTable, EmptyState } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getKelasDetail } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function GuruDetailKelas(props) {
  const params = await props.params; // Promise sejak Next 15
  await requireRole(["guru", "admin", "super-admin"]);
  const kelas = await getKelasDetail(params.id);
  if (!kelas) notFound();

  const rows = kelas.siswa.map((s) => [
    s.nama,
    s.nis,
    s.email,
    <Pill key={s.id} tone={s.status === "Aktif" ? "green" : "gray"}>{s.status}</Pill>,
  ]);
  return (
    <>
      <PageHead
        title={`Kelas ${kelas.nama}`}
        subtitle={`${kelas.jurusan} · Wali kelas: ${kelas.waliKelas} · ${kelas.siswa.length} siswa`}
        action={<Link href="/dashboard/guru/siswa-kelas"><Pill>&larr; Semua kelas</Pill></Link>}
      />
      <DataTable columns={["Nama siswa", "NIS", "Email", "Status"]} rows={rows} />
      {rows.length === 0 && <EmptyState>Belum ada siswa di kelas ini.</EmptyState>}
    </>
  );
}
