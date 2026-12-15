import { PageHead, StatCard, FeatureCard } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getKurikulumOverview } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function KurikulumRingkasan() {
  await requireRole("kurikulum");
  const overview = await getKurikulumOverview();
  return (
    <>
      <PageHead title="Dashboard kurikulum" subtitle="Pantau mata pelajaran, materi, kelas, dan asesmen yang belum diterbitkan." />
      <div className="flex gap-4.5 flex-wrap mb-8">
        <StatCard value={overview.mapel} label="Mata pelajaran" color="cyan" />
        <StatCard value={overview.materi} label="Materi ajar" color="purple" />
        <StatCard value={overview.asesmenBelumTerbit} label="Asesmen menunggu terbit" color="orange" />
        <StatCard value={overview.kelas} label="Kelas" color="green" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <FeatureCard title="Struktur kurikulum" desc="Lihat mata pelajaran yang ditugaskan di kelas per jurusan." to="/dashboard/kurikulum/struktur" />
        <FeatureCard title="Bank materi" desc="Tinjau materi ajar yang dibuat guru." to="/dashboard/kurikulum/bank-materi" />
        <FeatureCard title="Kelola materi" desc="Tambah dan perbarui materi untuk kelas." to="/dashboard/kurikulum/kelola-materi" />
        <FeatureCard title="Kalender akademik" desc="Pantau jadwal asesmen dan tenggat tugas yang tersimpan." to="/dashboard/kurikulum/kalender" />
        <FeatureCard title="Kelola kalender" desc="Tambah kegiatan, ujian, dan hari libur sekolah." to="/dashboard/kurikulum/kelola-kalender" />
        <FeatureCard title="Evaluasi" desc="Bandingkan jumlah materi, tugas, dan asesmen per mata pelajaran." to="/dashboard/kurikulum/evaluasi" />
      </div>
    </>
  );
}
