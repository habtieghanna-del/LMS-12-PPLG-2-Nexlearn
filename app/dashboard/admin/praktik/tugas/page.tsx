import { PageHead } from "@/components/ui";
import TaskPracticeList from "@/components/TaskPracticeList";
import { requireRole } from "@/lib/get-auth";
import { getTugas } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminTaskPracticePage() {
  const user = await requireRole(["admin", "super-admin"]);
  const tasks = await getTugas(user);
  const roleLabel = user.roleId === "super-admin" ? "Super Admin" : "Admin";

  return (
    <>
      <PageHead
        title="Coba tugas"
        subtitle={`Jawaban dikirim memakai akun ${roleLabel} dan tidak masuk ke nilai siswa.`}
      />
      <TaskPracticeList
        initialTasks={tasks}
        roleLabel={roleLabel}
      />
    </>
  );
}
