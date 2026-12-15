import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";
import { requireRole } from "@/lib/get-auth";

const NAV = [
  { label: "Ringkasan", to: "/dashboard/guru/ringkasan" },
  { label: "Siswa & kelas", to: "/dashboard/guru/siswa-kelas" },
  { label: "Assessmen", to: "/dashboard/guru/assessmen" },
  { label: "Bank soal", to: "/dashboard/guru/bank-soal" },
  { label: "Hasil ujian", to: "/dashboard/guru/hasil-ujian" },
  { label: "Penilaian esai", to: "/dashboard/guru/penilaian-ujian" },
  { label: "Materi", to: "/dashboard/guru/materi" },
  { label: "Tugas", to: "/dashboard/guru/tugas" },
  { label: "Penilaian tugas", to: "/dashboard/guru/penilaian" },
  { label: "Nilai", to: "/dashboard/guru/nilai" },
  { label: "Profil", to: "/dashboard/guru/profil" },
];

export const dynamic = "force-dynamic";

export default async function GuruLayout({ children }) {
  await requireRole(["guru", "admin", "super-admin"]);

  return (
    <div className="min-h-screen w-full bg-[#0f1524] text-white">
      <div className="flex">
        <Sidebar items={NAV} />
        <main className="min-w-0 flex-1 px-5 py-16 md:px-10 md:py-11">{children}</main>
      </div>
      <Footer />
    </div>
  );
}
