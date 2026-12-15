import { PageHead, StatCard, FeatureCard } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getAdminOverview } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function SuperAdminRingkasan() {
  await requireRole("super-admin");
  const overview = await getAdminOverview();

  return (
    <>
      <PageHead
        title="Dashboard Super Admin"
        subtitle="Ringkasan seluruh data dan ruang pembelajaran NexLearn."
      />
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard value={overview.kelas} label="Kelas" color="cyan" />
        <StatCard value={overview.siswa} label="Siswa aktif" color="purple" />
        <StatCard value={overview.guru} label="Guru aktif" color="green" />
        <StatCard value={overview.mapel} label="Mata pelajaran" color="orange" />
        <StatCard value={overview.materi} label="Materi" color="cyan" />
        <StatCard value={overview.tugas} label="Tugas" color="purple" />
        <StatCard value={overview.asesmen} label="Asesmen" color="green" />
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <FeatureCard title="Kelas & rombel" desc="Kelola kelas dan akun siswa." to="/dashboard/admin/kelas-siswa" />
        <FeatureCard title="Daftar akun" desc="Kelola akun guru, kepsek, kurikulum, dan siswa." to="/dashboard/admin/guru-pelajaran" />
        <FeatureCard title="Mata pelajaran" desc="Kelola daftar mata pelajaran." to="/dashboard/admin/mapel" />
        <FeatureCard title="Materi" desc="Kelola seluruh materi pembelajaran." to="/dashboard/guru/materi" />
        <FeatureCard title="Tugas" desc="Kelola tugas dan akses pengumpulan." to="/dashboard/guru/tugas" />
        <FeatureCard title="Asesmen" desc="Kelola asesmen, ujian, kuis, dan soal." to="/dashboard/guru/assessmen" />
        <FeatureCard title="Performa akademik" desc="Tinjau nilai akademik siswa." to="/dashboard/guru/nilai" />
        <FeatureCard title="Coba tugas" desc="Kirim percobaan sebagai akun Super Admin." to="/dashboard/admin/praktik/tugas" />
        <FeatureCard title="Coba asesmen" desc="Kerjakan ujian atau kuis sebagai akun Super Admin." to="/dashboard/admin/praktik/ujian" />
      </div>
    </>
  );
}
