import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";
import { requireRole } from "@/lib/get-auth";

const NAV = [
  { label: "Dashboard", to: "/dashboard/super-admin/ringkasan" },
  { label: "Buat kelas / Rombel", to: "/dashboard/admin/kelas-siswa" },
  { label: "Daftar akun", to: "/dashboard/admin/guru-pelajaran" },
  { label: "Mata pelajaran", to: "/dashboard/admin/mapel" },
  { label: "Performa akademik", to: "/dashboard/guru/nilai" },
  { label: "Materi", to: "/dashboard/guru/materi" },
  { label: "Kelola tugas", to: "/dashboard/admin/tugas" },
  { label: "Asesmen / Ujian / Kuis", to: "/dashboard/guru/assessmen" },
  { label: "Coba tugas", to: "/dashboard/admin/praktik/tugas" },
  { label: "Coba asesmen", to: "/dashboard/admin/praktik/ujian" },
  { label: "Profil", to: "/dashboard/super-admin/profil" },
];

export const dynamic = "force-dynamic";

export default async function SuperAdminLayout({ children }) {
  await requireRole("super-admin");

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
