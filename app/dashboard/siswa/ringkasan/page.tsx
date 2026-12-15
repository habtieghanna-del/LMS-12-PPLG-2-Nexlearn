import { PageHead, StatCard, FeatureCard } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getDashboard } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function SiswaRingkasan() {
  const siswa = await requireRole("siswa");
  const d = await getDashboard(siswa);

  return (
    <>
      <PageHead
        title="Dashboard siswa"
        subtitle={`${siswa.nama} · NIS ${siswa.nis} · ${siswa.jurusan} · ${siswa.semester}`}
      />
      <div className="flex gap-4.5 flex-wrap mb-8">
        <StatCard value={d.tugasAktif} label="Tugas aktif" color="cyan" />
        <StatCard value={d.rataRataNilai ?? "-"} label="Rata-rata nilai" color="purple" />
        <StatCard value={d.ujianTersedia} label="Ujian tersedia" color="green" />
        <StatCard value={siswa.kelas} label="Kelas" color="orange" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <FeatureCard title="Tugas saya" desc="Lihat tugas yang perlu dikumpulkan dan yang sudah dinilai." to="/dashboard/siswa/tugas" />
        <FeatureCard title="Nilai" desc="Cek nilai kuis, ujian, dan tugas per mata pelajaran." to="/dashboard/siswa/nilai" />
        <FeatureCard title="Ujian & kuis" desc="Kerjakan ujian dan kuis online dengan timer." to="/dashboard/siswa/ujian" />
        <FeatureCard title="Materi kelas" desc={`Unduh materi yang dibagikan guru (${d.materiTersedia} tersedia).`} to="/dashboard/siswa/materi" />
        <FeatureCard title="Jadwal pelajaran" desc="Lihat jadwal kelas per hari." to="/dashboard/siswa/jadwal" />
      </div>
    </>
  );
}
