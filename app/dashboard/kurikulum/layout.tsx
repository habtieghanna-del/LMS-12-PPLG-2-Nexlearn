import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";
import { requireRole } from "@/lib/get-auth";

const NAV = [
  { label: "Ringkasan", to: "/dashboard/kurikulum/ringkasan" },
  { label: "Struktur kurikulum", to: "/dashboard/kurikulum/struktur" },
  { label: "Bank materi", to: "/dashboard/kurikulum/bank-materi" },
  { label: "Kelola materi", to: "/dashboard/kurikulum/kelola-materi" },
  { label: "Kalender akademik", to: "/dashboard/kurikulum/kalender" },
  { label: "Kelola kalender", to: "/dashboard/kurikulum/kelola-kalender" },
  { label: "Evaluasi", to: "/dashboard/kurikulum/evaluasi" },
  { label: "Profil", to: "/dashboard/kurikulum/profil" },
];

export const dynamic = "force-dynamic";

export default async function KurikulumLayout({ children }) {
  await requireRole("kurikulum");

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
