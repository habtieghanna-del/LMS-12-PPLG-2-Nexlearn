import { PageHead, Pill, DataTable, EmptyState } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getMateri } from "@/lib/queries";
import { formatTanggal } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function SiswaMateri() {
  const siswa = await requireRole("siswa");
  const materi = await getMateri(siswa);
  const rows = materi.map((m) => [
    m.judul,
    m.mataPelajaran,
    <Pill key={`j${m.id}`} tone={m.jenis === "Video" ? "purple" : "cyan"}>{m.jenis}</Pill>,
    formatTanggal(m.tanggalUpload),
    <a key={`u${m.id}`} href={m.fileUrl} target="_blank" rel="noreferrer">
      <Pill tone="green">↓ Unduh</Pill>
    </a>,
  ]);
  return (
    <>
      <PageHead title="Materi kelas" subtitle="Materi yang dibagikan guru untuk kelasmu." />
      <DataTable columns={["Judul", "Pelajaran", "Jenis", "Tanggal", ""]} rows={rows} />
      {rows.length === 0 && <EmptyState>Belum ada materi untuk kelasmu.</EmptyState>}
    </>
  );
}
