import Link from "next/link";
import { PageHead, Pill, DataTable } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getKelasList } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function GuruSiswaKelas() {
  await requireRole(["guru", "admin", "super-admin"]);
  const kelas = await getKelasList();
  const rows = kelas.map((k) => [
    k.nama,
    k.jurusan,
    k.waliKelas,
    k.jumlah,
    <Link key={k.id} href={`/dashboard/guru/siswa-kelas/${k.id}`}><Pill>Lihat Kelas</Pill></Link>,
  ]);
  return (
    <>
      <PageHead title="Siswa & kelas" subtitle="Data kelas dan siswa yang terdaftar." />
      <DataTable columns={["Kelas", "Jurusan", "Wali kelas", "Jumlah siswa", ""]} rows={rows} />
    </>
  );
}
