import Link from "next/link";
import { PageHead, Pill, Panel, EmptyState } from "@/components/ui";
import { requireRole } from "@/lib/get-auth";
import { getUjian } from "@/lib/queries";
import { formatTanggal } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function SiswaUjian() {
  const siswa = await requireRole("siswa");
  const ujian = await getUjian(siswa);

  return (
    <>
      <PageHead title="Ujian & kuis" subtitle="Kerjakan ujian dan kuis yang tersedia. Nilai pilihan ganda dihitung otomatis; esai dinilai guru." />
      <div className="space-y-4">
        {ujian.map((u) => (
          <Panel key={u.id}>
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="min-w-0">
                <p className="text-white text-xl">{u.judul}</p>
                <p className="text-[#8a8582] text-[15px] mt-1">
                  {u.tipe} · {u.mataPelajaran} · {formatTanggal(u.tanggal)} · {u.durasiMenit} menit · {u.jumlahSoal} soal
                </p>
                {u.hasil && <p className="text-[#38f254] text-[15px] mt-1">Nilai: {u.hasil.skor}</p>}
                {u.menungguPenilaian && <p className="text-[#f28f38] text-[15px] mt-1">Menunggu penilaian esai</p>}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <Pill tone={u.status === "Tersedia" ? "green" : "orange"}>{u.status}</Pill>
                {u.hasil || u.menungguPenilaian ? (
                  <Link href={`/dashboard/siswa/ujian/${u.id}`}><Pill tone="purple">Lihat hasil</Pill></Link>
                ) : (u.status === "Tersedia" || u.sedangDikerjakan) ? (
                  <Link href={`/dashboard/siswa/ujian/${u.id}`}><Pill tone="cyan">{u.sedangDikerjakan ? "Lanjutkan ujian" : "Mulai ujian"}</Pill></Link>
                ) : (
                  <Pill tone="gray" aria-disabled="true">Belum dibuka</Pill>
                )}
              </div>
            </div>
          </Panel>
        ))}
        {ujian.length === 0 && <EmptyState>Belum ada ujian untuk kelasmu.</EmptyState>}
      </div>
    </>
  );
}
