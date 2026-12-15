import { PageHead, StatCard, FeatureCard } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getAdminOverview } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function KepsekRingkasan() {
  await requireRole("kepsek");
  const o = await getAdminOverview();
  return (
    <>
      <PageHead title="Dashboard kepala sekolah" subtitle="Pantau performa sekolah. Akses bersifat read-only." />
      <div className="flex gap-4.5 flex-wrap mb-8">
        <StatCard value={o.kelas} label="Total kelas" color="cyan" />
        <StatCard value={o.siswa} label="Total siswa" color="purple" />
        <StatCard value={o.guru} label="Total guru" color="green" />
        <StatCard value={o.mapel} label="Mata pelajaran" color="orange" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <FeatureCard title="Performa akademik" desc="Rata-rata nilai, kehadiran, dan kelulusan per jurusan." to="/dashboard/kepsek/performa" />
        <FeatureCard title="Data guru & siswa" desc="Ringkasan jumlah guru dan siswa per jurusan." to="/dashboard/kepsek/data" />
        <FeatureCard title="Persetujuan" desc="Tinjau pengajuan yang menunggu keputusan." to="/dashboard/kepsek/persetujuan" />
        <FeatureCard title="Laporan sekolah" desc="Unduh laporan akademik dan operasional." to="/dashboard/kepsek/laporan" />
      </div>
    </>
  );
}
