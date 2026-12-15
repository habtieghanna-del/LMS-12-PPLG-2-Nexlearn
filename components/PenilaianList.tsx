"use client";

import { useMemo, useState } from "react";
import { Pill, Panel, EmptyState, inputCls } from "@/components/ui";
import { formatTanggalJam } from "@/lib/format";

export default function PenilaianList({ initialItems }) {
  const [items, setItems] = useState(initialItems);
  const [drafts, setDrafts] = useState({});
  const [tugasFilter, setTugasFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("belum"); // belum | sudah | semua
  const [savingId, setSavingId] = useState(null);
  const [errors, setErrors] = useState({});

  const tugasOptions = useMemo(() => {
    const map = new Map();
    for (const it of initialItems) map.set(it.tugasId, it.tugasJudul);
    return [...map.entries()];
  }, [initialItems]);

  const visible = items.filter((it) => {
    if (tugasFilter && it.tugasId !== tugasFilter) return false;
    if (statusFilter === "belum" && it.nilai != null) return false;
    if (statusFilter === "sudah" && it.nilai == null) return false;
    return true;
  });

  function draftValue(it) {
    if (drafts[it.id] !== undefined) return drafts[it.id];
    return it.nilai == null ? "" : String(it.nilai);
  }

  async function simpan(it) {
    const raw = draftValue(it).trim();
    setSavingId(it.id);
    setErrors((prev) => ({ ...prev, [it.id]: "" }));
    try {
      const res = await fetch(`/api/penilaian/${it.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nilai: raw === "" ? null : Number(raw) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan nilai");
      setItems((prev) => prev.map((x) => (x.id === it.id ? { ...x, nilai: data.nilai } : x)));
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[it.id];
        return next;
      });
    } catch (err) {
      setErrors((prev) => ({ ...prev, [it.id]: err.message }));
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <select className={`${inputCls} !w-auto max-w-[360px]`} aria-label="Filter tugas" value={tugasFilter} onChange={(e) => setTugasFilter(e.target.value)}>
          <option value="">Semua tugas</option>
          {tugasOptions.map(([id, judul]) => (
            <option key={id} value={id}>{judul}</option>
          ))}
        </select>
        <select className={`${inputCls} !w-auto`} aria-label="Filter status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="belum">Belum dinilai</option>
          <option value="sudah">Sudah dinilai</option>
          <option value="semua">Semua</option>
        </select>
        <p className="text-[#8a8582] text-base">{visible.length} pengumpulan</p>
      </div>

      <div className="space-y-4">
        {visible.map((it) => (
          <Panel key={it.id}>
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="min-w-0">
                <p className="text-white text-xl">
                  {it.siswaNama}{" "}
                  <span className="text-[#8a8582] text-[15px]">NIS {it.nis} · {it.kelas}</span>
                </p>
                <p className="text-[#d9d9d9] text-base mt-1">{it.tugasJudul}</p>
                <p className="text-[#8a8582] text-sm mt-0.5">
                  {it.mataPelajaran} · dikumpulkan {formatTanggalJam(it.dikumpulkanPada)}
                </p>
              </div>
              <Pill tone={it.nilai == null ? "orange" : "green"}>
                {it.nilai == null ? "Belum dinilai" : `Nilai: ${it.nilai}`}
              </Pill>
            </div>

            <div className="mt-3 rounded-[10px] bg-[#0f1524] border border-[rgba(56,224,242,0.25)] p-3 text-base text-[#d9d9d9]">
              {it.isiJawaban ? (
                /^https?:\/\/\S+$/.test(it.isiJawaban) ? (
                  <a href={it.isiJawaban} target="_blank" rel="noreferrer" className="text-[#38e0f2] break-all hover:underline">
                    {it.isiJawaban}
                  </a>
                ) : (
                  <p className="whitespace-pre-wrap break-words">{it.isiJawaban}</p>
                )
              ) : (
                <p className="text-[#8a8582]">(tidak ada teks jawaban)</p>
              )}
              {it.berkasUrl && (
                <a href={it.berkasUrl} target="_blank" rel="noreferrer" className="inline-block mt-2 text-[#38e0f2] hover:underline">
                  📎 {it.berkasNama || "Lampiran"}
                </a>
              )}
            </div>

            <div className="mt-3 flex items-center gap-3 flex-wrap">
              <input
                type="number"
                min={0}
                max={100}
                step="0.1"
                placeholder="0–100"
                aria-label={`Nilai untuk ${it.siswaNama}`}
                value={draftValue(it)}
                onChange={(e) => setDrafts((prev) => ({ ...prev, [it.id]: e.target.value }))}
                className={`${inputCls} !w-32`}
              />
              <button
                onClick={() => simpan(it)}
                disabled={savingId === it.id}
                className="border-2 border-[#38e0f2] bg-[rgba(64,156,233,0.34)] text-[#38e0f2] rounded-full px-5 py-1.5 text-[15px] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {savingId === it.id ? "Menyimpan..." : "Simpan nilai"}
              </button>
              {errors[it.id] && <p className="text-[#f25438] text-sm">{errors[it.id]}</p>}
            </div>
          </Panel>
        ))}
        {visible.length === 0 && <EmptyState>Tidak ada pengumpulan untuk filter ini.</EmptyState>}
      </div>
    </div>
  );
}
