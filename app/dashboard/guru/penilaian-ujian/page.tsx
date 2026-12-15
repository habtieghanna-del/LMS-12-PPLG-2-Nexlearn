import { PageHead } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getExamEssayItems } from "@/lib/admin";
import ExamEssayGradingList from "@/components/ExamEssayGradingList";

export const dynamic = "force-dynamic";

export default async function ExamEssayGradingPage() {
  const user = await requireRole(["guru", "admin", "super-admin"]);
  const items = await getExamEssayItems(user);
  return (
    <>
      <PageHead title="Penilaian esai" subtitle="Nilai jawaban esai 0–100. Nilai akhir asesmen dihitung setelah seluruh esai dinilai." />
      <ExamEssayGradingList initialItems={items} />
    </>
  );
}
