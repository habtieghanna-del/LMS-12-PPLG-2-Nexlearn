import Link from "next/link";
import type { ReactNode } from "react";
import { PageHead, Panel } from "@/components/ui";
import ExamRunner from "@/components/ExamRunner";
import { requireRole } from "@/lib/get-auth";
import { getUjianDetail } from "@/lib/queries";

export const dynamic = "force-dynamic";

function InfoCard({
  title,
  message,
  children,
}: {
  title: string;
  message: string;
  children?: ReactNode;
}) {
  return (
    <Panel className="text-center max-w-md mx-auto !p-8">
      <p className="text-white text-xl mb-1">{title}</p>
      <p className="text-[#8a8582] text-base mb-6">{message}</p>
      {children}
      <Link href="/dashboard/siswa/ujian" className="text-[#38e0f2] font-bold text-[15px]">
        &larr; Kembali ke Ujian & kuis
      </Link>
    </Panel>
  );
}

export default async function SiswaUjianDetail(props) {
  const params = await props.params; // Promise sejak Next 15
  const siswa = await requireRole("siswa");
  const detail = await getUjianDetail(siswa, params.id);

  if (!detail) {
    return (
      <>
        <PageHead title="Ujian" subtitle="Ujian tidak ditemukan." />
        <Link href="/dashboard/siswa/ujian" className="text-[#38e0f2]">&larr; Kembali</Link>
      </>
    );
  }
  const { ujian, status, hasil, soal, sudahDikerjakan, jawabanAwal, sisaDetik } = detail;

  let body;
  if (hasil) {
    body = (
      <InfoCard title="Kamu sudah mengerjakan ujian ini" message={`Benar ${hasil.jumlahBenar} dari ${hasil.jumlahSoal} soal`}>
        <p className="text-[#38e0f2] text-[56px] leading-none mb-6">{hasil.skor}</p>
      </InfoCard>
    );
  } else if (sudahDikerjakan) {
    body = <InfoCard title="Jawaban sudah dikumpulkan" message="Jawaban esai sedang menunggu penilaian guru." />;
  } else if (status !== "Tersedia") {
    body = <InfoCard title={ujian.judul} message="Ujian ini belum tersedia. Kembali lagi pada tanggalnya." />;
  } else if (soal.length === 0) {
    body = <InfoCard title={ujian.judul} message="Soal untuk ujian ini belum ditambahkan oleh guru." />;
  } else {
    body = (
      <ExamRunner
        ujianId={ujian.id}
        ujian={{ judul: ujian.judul, durasiMenit: ujian.durasiMenit }}
        soal={soal}
        initialAnswers={jawabanAwal}
        initialSeconds={sisaDetik}
      />
    );
  }

  return (
    <>
      <PageHead title={ujian.judul} subtitle={`${ujian.tipe} · ${ujian.mataPelajaran} · ${ujian.durasiMenit} menit`} />
      <div className="max-w-3xl">{body}</div>
    </>
  );
}
