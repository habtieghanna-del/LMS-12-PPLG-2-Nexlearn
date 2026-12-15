import Link from "next/link";
import { PageHead, Panel, Pill, EmptyState } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getUjian } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminExamPracticePage() {
  const user = await requireRole(["admin", "super-admin"]);
  const exams = await getUjian(user);
  const roleLabel = user.roleId === "super-admin" ? "Super Admin" : "Admin";

  return (
    <>
      <PageHead
        title="Coba asesmen"
        subtitle={`Pilih ujian atau kuis untuk dikerjakan dengan identitas akun ${roleLabel}.`}
      />
      <div className="space-y-4">
        {exams.map((exam) => (
          <Panel key={exam.id}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="m-0 text-xl text-white">{exam.judul}</h2>
                <p className="mt-1 text-sm text-[#8a8582]">
                  {exam.tipe} · {exam.mataPelajaran} · {exam.durasiMenit} menit · {exam.jumlahSoal} soal
                </p>
                {exam.hasil && <p className="text-sm text-[#38f254]">Nilai percobaan: {exam.hasil.skor}</p>}
                {exam.menungguPenilaian && <p className="text-sm text-[#f28f38]">Menunggu penilaian esai</p>}
              </div>
              <Link href={`/dashboard/admin/praktik/ujian/${exam.id}`}>
                <Pill tone={exam.hasil ? "purple" : "cyan"}>
                  {exam.hasil || exam.menungguPenilaian ? "Lihat hasil" : exam.sedangDikerjakan ? "Lanjutkan" : "Mulai"}
                </Pill>
              </Link>
            </div>
          </Panel>
        ))}
        {exams.length === 0 && <EmptyState>Belum ada asesmen.</EmptyState>}
      </div>
    </>
  );
}
