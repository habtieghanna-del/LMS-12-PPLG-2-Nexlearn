import { PageHead, StatCard, FeatureCard } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getAdminOverview } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function AdminRingkasan() {
  await requireRole("admin");
  const o = await getAdminOverview();
  return (
    <>
      <PageHead title="Dashboard admin" subtitle="Kelola data master sekolah dan akun pengguna." />
      <div className="flex gap-4.5 flex-wrap mb-8">
        <StatCard value={o.kelas} label="Total kelas" color="cyan" />
        <StatCard value={o.siswa} label="Total siswa" color="purple" />
        <StatCard value={o.guru} label="Total guru" color="green" />
        <StatCard value={o.mapel} label="Mata pelajaran" color="orange" />
        <StatCard value={o.materi} label="Materi" color="cyan" />
        <StatCard value={o.tugas} label="Tugas" color="purple" />
        <StatCard value={o.asesmen} label="Asesmen" color="green" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <FeatureCard title="Manajemen kelas & siswa" desc="Tambah, edit, dan atur data kelas beserta siswanya." to="/dashboard/admin/kelas-siswa" />
        <FeatureCard title="Manajemen guru & pelajaran" desc="Tambah, edit data guru dan mata pelajaran yang diampu." to="/dashboard/admin/guru-pelajaran" />
        <FeatureCard title="Mata pelajaran" desc="Kelola daftar mata pelajaran." to="/dashboard/admin/mapel" />
        <FeatureCard title="Akun kepsek" desc="Buat dan kelola akun untuk kepala sekolah." to="/dashboard/admin/akun-kepsek" />
        <FeatureCard title="Akun kurikulum" desc="Buat dan kelola akun untuk tim kurikulum" to="/dashboard/admin/akun-kurikulum" />
        <FeatureCard title="Kelola materi" desc="Lihat dan kelola materi pembelajaran." to="/dashboard/guru/materi" />
        <FeatureCard title="Kelola tugas" desc="Lihat dan kelola tugas pembelajaran." to="/dashboard/admin/tugas" />
        <FeatureCard title="Kelola asesmen" desc="Lihat dan kelola asesmen serta soal." to="/dashboard/guru/assessmen" />
        <FeatureCard title="Coba tugas" desc="Kirim percobaan sebagai akun Admin." to="/dashboard/admin/praktik/tugas" />
        <FeatureCard title="Coba asesmen" desc="Kerjakan ujian atau kuis sebagai akun Admin." to="/dashboard/admin/praktik/ujian" />
      </div>
    </>
  );
}
