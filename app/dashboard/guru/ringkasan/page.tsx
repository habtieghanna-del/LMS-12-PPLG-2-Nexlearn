import { PageHead, StatCard, FeatureCard, Pill, DataTable } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getGuruStats, getTugasTerbaru } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function GuruRingkasan() {
  const user = await requireRole(["guru", "admin", "super-admin"]);
  const [stats, terbaru] = await Promise.all([getGuruStats(), getTugasTerbaru(5)]);
  const rows = terbaru.map((t) => [
    t.judul,
    t.kelas,
    `${t.terkumpul} / ${t.total}`,
    <Pill key={t.id} tone={t.status === "Berjalan" ? "cyan" : "purple"}>{t.status}</Pill>,
  ]);
  return (
    <>
      <PageHead
        title="Dashboard guru"
        subtitle={`Selamat datang, ${user.nama}. Kelola materi, tugas, dan penilaian untuk kelas kamu.`}
      />
      <div className="flex gap-4.5 flex-wrap mb-8">
        <StatCard value={stats.siswa} label="Siswa aktif" color="cyan" />
        <StatCard value={stats.menunggu} label="Menunggu dinilai" color="orange" />
        <StatCard value={stats.tugas} label="Tugas" color="purple" />
        <StatCard value={stats.ujian} label="Assessmen" color="green" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
        <FeatureCard title="Siswa & kelas" desc="Lihat daftar siswa per kelas yang kamu ajar." to="/dashboard/guru/siswa-kelas" />
        <FeatureCard title="Assessmen" desc="Bikin kuis atau ujian online, atur jadwal dan durasinya." to="/dashboard/guru/assessmen" />
        <FeatureCard title="Upload materi" desc="Bagikan materi dalam bentuk file atau tautan." to="/dashboard/guru/materi" />
        <FeatureCard title="Tugas" desc="Buat tugas baru dan lihat hasil kumpulan siswa." to="/dashboard/guru/tugas" />
        <FeatureCard title="Penilaian tugas" desc="Lihat jawaban siswa dan beri nilai 0–100." to="/dashboard/guru/penilaian" />
        <FeatureCard title="Hasil ujian" desc="Pantau skor ujian, reset agar siswa bisa mengulang." to="/dashboard/guru/hasil-ujian" />
      </div>
      <h2 className="text-[#8a8582] text-2xl font-normal mb-2">Tugas terbaru</h2>
      <DataTable columns={["Judul tugas", "Kelas", "Terkumpul", "Status"]} rows={rows} />
    </>
  );
}
