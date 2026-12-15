import { PageHead, Pill, DataTable, EmptyState } from "@/components/ui";
import NilaiFilter from "@/components/NilaiFilter";
import { requireRole } from "@/lib/get-auth";
import { getNilaiRekap } from "@/lib/queries";

export const dynamic = "force-dynamic";

const fmt = (n) => (n == null ? "—" : n);

export default async function GuruNilai(props) {
  const actor = await requireRole(["guru", "admin", "super-admin"]);
  const sp = await props.searchParams; // Promise sejak Next 15
  const current = {
    mapel: typeof sp?.mapel === "string" ? sp.mapel : "",
    kelas: typeof sp?.kelas === "string" ? sp.kelas : "",
    jurusan: typeof sp?.jurusan === "string" ? sp.jurusan : "",
  };
  const { rows: data, options } = await getNilaiRekap(current, actor);
  const rows = data.map((r) => [
    r.nama,
    r.kelas,
    fmt(r.kuis),
    fmt(r.ujian),
    fmt(r.tugas),
    <Pill key={r.id} tone="purple">{fmt(r.rata)}</Pill>,
  ]);
  return (
    <>
      <PageHead
        title="Generate nilai"
        subtitle="Rekap nilai bisa difilter per mata pelajaran, per kelas, per jurusan."
      />
      <NilaiFilter options={options} current={current} />
      <DataTable columns={["Siswa", "Kelas", "Kuis", "Ujian", "Tugas", "Rata-rata"]} rows={rows} />
      {rows.length === 0 && <EmptyState>Tidak ada siswa untuk filter ini.</EmptyState>}
    </>
  );
}
