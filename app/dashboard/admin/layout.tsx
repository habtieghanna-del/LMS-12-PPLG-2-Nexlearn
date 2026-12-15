import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";
import { requireRole } from "@/lib/get-auth";

const NAV = [
  { label: "Ringkasan", to: "/dashboard/admin/ringkasan" },
  { label: "Kelas & siswa", to: "/dashboard/admin/kelas-siswa" },
  { label: "Guru & pelajaran", to: "/dashboard/admin/guru-pelajaran" },
  { label: "Mata pelajaran", to: "/dashboard/admin/mapel" },
  { label: "Akun kepsek", to: "/dashboard/admin/akun-kepsek" },
  { label: "Akun kurikulum", to: "/dashboard/admin/akun-kurikulum" },
  { label: "Materi", to: "/dashboard/guru/materi" },
  { label: "Kelola tugas", to: "/dashboard/admin/tugas" },
  { label: "Asesmen", to: "/dashboard/guru/assessmen" },
  { label: "Coba tugas", to: "/dashboard/admin/praktik/tugas" },
  { label: "Coba asesmen", to: "/dashboard/admin/praktik/ujian" },
  { label: "Profil", to: "/dashboard/admin/profil" },
];

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }) {
  await requireRole(["admin", "super-admin"]);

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
