import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";
import { requireRole } from "@/lib/get-auth";

const NAV = [
  { label: "Ringkasan", to: "/dashboard/kepsek/ringkasan" },
  { label: "Performa akademik", to: "/dashboard/kepsek/performa" },
  { label: "Data guru & siswa", to: "/dashboard/kepsek/data" },
  { label: "Persetujuan", to: "/dashboard/kepsek/persetujuan" },
  { label: "Laporan sekolah", to: "/dashboard/kepsek/laporan" },
  { label: "Profil", to: "/dashboard/kepsek/profil" },
];

export const dynamic = "force-dynamic";

export default async function KepsekLayout({ children }) {
  await requireRole("kepsek");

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
