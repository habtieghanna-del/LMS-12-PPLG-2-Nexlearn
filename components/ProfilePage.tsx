import { notFound } from "next/navigation";
import { PageHead } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { prisma } from "@/lib/prisma";
import ProfileEditor from "@/components/ProfileEditor";

const roles = ["admin", "super-admin", "kepsek", "kurikulum", "guru", "siswa"];

export default async function ProfilePage({ roleId }: { roleId: string }) {
  if (!roles.includes(roleId)) notFound();
  const user = await requireRole(roleId);
  const profile = await prisma.user.findUnique({
    where: { id: user.id },
    select: { nama: true, email: true, deskripsi: true },
  });
  if (!profile) notFound();

  return (
    <>
      <PageHead title="Profil saya" subtitle="Perbarui nama dan deskripsi akun. Email dan role dikelola oleh Admin." />
      <ProfileEditor initialProfile={profile} />
    </>
  );
}
