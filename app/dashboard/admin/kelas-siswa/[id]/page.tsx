import Link from "next/link";
import { notFound } from "next/navigation";
import { Pill } from "@/components/ui";
import ResourcePage from "@/components/ResourcePage";
import { requireRole } from "@/lib/get-auth";
import { getKelasDetail } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function KelolaSiswaKelas(props) {
  const params = await props.params; // Promise sejak Next 15
  await requireRole(["admin", "super-admin"]);
  const kelas = await getKelasDetail(params.id);
  if (!kelas) notFound();

  return (
    <>
      <div className="mb-4">
        <Link href="/dashboard/admin/kelas-siswa"><Pill>&larr; Semua kelas</Pill></Link>
      </div>
      <ResourcePage
        roleId="admin"
        resourceKey="siswa"
        locked={{ kelas: kelas.nama }}
        title={`Siswa kelas ${kelas.nama}`}
        subtitle={`${kelas.jurusan} · Wali kelas: ${kelas.waliKelas}. Siswa baru otomatis masuk ke kelas ini.`}
      />
    </>
  );
}
