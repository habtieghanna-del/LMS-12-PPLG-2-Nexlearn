import { PageHead, DataTable } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getKepsekData, getKepsekPerforma } from "@/lib/admin";
import KepsekReportDownload from "@/components/KepsekReportDownload";

export const dynamic = "force-dynamic";

export default async function KepsekLaporan() {
  await requireRole("kepsek");
  const [departments, performance] = await Promise.all([getKepsekData(), getKepsekPerforma()]);
  const performanceByDepartment = new Map(performance.map((row) => [row.jurusan, row]));
  const rows = departments.map((department) => {
    const scores = performanceByDepartment.get(department.jurusan);
    return [
      department.jurusan,
      department.kelas,
      department.siswa,
      department.guru,
      scores?.rataNilai ?? "Belum ada nilai",
    ];
  });
  const csvRows = [["Jurusan", "Kelas", "Siswa aktif", "Guru pengajar", "Rata-rata nilai"], ...rows];
  return (
    <>
      <PageHead
        title="Laporan akademik"
        subtitle="Ringkasan dari data kelas, akun siswa/guru, dan nilai tugas serta asesmen."
        action={<KepsekReportDownload rows={csvRows} />}
      />
      <DataTable columns={["Jurusan", "Kelas", "Siswa aktif", "Guru pengajar", "Rata-rata nilai"]} rows={rows} />
      {!rows.length && <p className="mt-4 text-[#8a8582]">Belum ada data untuk dilaporkan.</p>}
      <p className="mt-4 text-sm text-[#8a8582]">Laporan keuangan dan kehadiran tidak ditampilkan karena datanya belum dimodelkan di sistem.</p>
    </>
  );
}
