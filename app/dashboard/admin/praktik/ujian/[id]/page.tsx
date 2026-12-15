import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead, Panel, OutlineButton } from "@/components/ui";
import ExamRunner from "@/components/ExamRunner";
import { requireRole } from "@/lib/get-auth";
import { getUjianDetail } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminExamPracticeDetail(props: {
  params: Promise<{ id: string }>;
}) {
  const [params, user] = await Promise.all([
    props.params,
    requireRole(["admin", "super-admin"]),
  ]);
  const detail = await getUjianDetail(user, params.id);
  if (!detail) notFound();

  const returnPath = "/dashboard/admin/praktik/ujian";
  return (
    <>
      <PageHead
        title={detail.ujian.judul}
        subtitle={`${detail.ujian.tipe} · ${detail.ujian.mataPelajaran} · ${detail.ujian.durasiMenit} menit`}
      />
      {detail.sudahDikerjakan && detail.hasil ? (
        <Panel className="max-w-xl text-center">
          <p className="text-xl text-white">Percobaan akun ini sudah selesai.</p>
          <p className="text-5xl text-[#38e0f2]">{detail.hasil.skor}</p>
          <p className="text-[#8a8582]">
            Benar {detail.hasil.jumlahBenar} dari {detail.hasil.jumlahSoal} soal
          </p>
          <Link href={returnPath} className="text-[#38e0f2]">Kembali ke daftar asesmen</Link>
        </Panel>
      ) : detail.sudahDikerjakan ? (
        <Panel className="max-w-xl text-center">
          <p className="text-xl text-white">Jawaban sudah dikumpulkan dan menunggu penilaian esai.</p>
          <Link href={returnPath} className="text-[#38e0f2]">Kembali ke daftar asesmen</Link>
        </Panel>
      ) : detail.soal.length ? (
        <div className="max-w-3xl">
          <ExamRunner
            ujianId={detail.ujian.id}
            ujian={{ judul: detail.ujian.judul, durasiMenit: detail.ujian.durasiMenit }}
            soal={detail.soal}
            initialAnswers={detail.jawabanAwal}
            initialSeconds={detail.sisaDetik}
            returnPath={returnPath}
          />
        </div>
      ) : (
        <Panel>
          <p className="text-white">Soal untuk asesmen ini belum tersedia.</p>
          <Link href={returnPath}><OutlineButton type="button">Kembali</OutlineButton></Link>
        </Panel>
      )}
    </>
  );
}
