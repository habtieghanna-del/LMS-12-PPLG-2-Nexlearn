import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";
import { requireRole } from "@/lib/get-auth";

const NAV = [
  { label: "Ringkasan", to: "/dashboard/siswa/ringkasan" },
  { label: "Tugas saya", to: "/dashboard/siswa/tugas" },
  { label: "Nilai", to: "/dashboard/siswa/nilai" },
  { label: "Jadwal pelajaran", to: "/dashboard/siswa/jadwal" },
  { label: "Materi kelas", to: "/dashboard/siswa/materi" },
  { label: "Ujian & kuis", to: "/dashboard/siswa/ujian" },
  { label: "Profil", to: "/dashboard/siswa/profil" },
];

export const dynamic = "force-dynamic";

export default async function SiswaLayout({ children }) {
  await requireRole("siswa");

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
