"use client";

import { useState } from "react";
import { Pill, Panel, EmptyState, ErrorText, textareaCls, fileInputCls } from "@/components/ui";
import { formatTanggal } from "@/lib/format";

const TONE = {
  "Belum Dikumpulkan": "red",
  "Sedang Dikerjakan": "orange",
  "Sudah Dikumpulkan": "green",
};

export default function TugasList({ initialTugas }) {
  const [tugas, setTugas] = useState(initialTugas);
  const [openId, setOpenId] = useState(null);
  const [jawaban, setJawaban] = useState("");
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function toggle(id) {
    setOpenId(openId === id ? null : id);
    setJawaban("");
    setFile(null);
    setError("");
  }

  async function handleKumpulkan(id) {
    setSubmitting(true);
    setError("");
    try {
      let berkasId = null;
      if (file) {
        const fd = new FormData();
        fd.append("file", file);
        const up = await fetch("/api/upload", { method: "POST", body: fd });
        const upData = await up.json().catch(() => ({}));
        if (!up.ok) throw new Error(upData.error || "Gagal mengunggah file");
        berkasId = upData.id;
      }

      const res = await fetch(`/api/tugas/${id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isiJawaban: jawaban, berkasId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal mengumpulkan tugas");

      setTugas((prev) => prev.map((t) => (t.id === id ? { ...t, status: "Sudah Dikumpulkan" } : t)));
      setOpenId(null);
      setJawaban("");
      setFile(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      {tugas.map((t) => (
        <Panel key={t.id}>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="min-w-0">
              <p className="text-white text-xl">{t.judul}</p>
              <p className="text-[#8a8582] text-[15px] mt-1">
                {t.mataPelajaran} · Tenggat: {formatTanggal(t.deadline)}
              </p>
              {t.status === "Sudah Dikumpulkan" && t.nilai != null && (
                <p className="text-[#38f254] text-[15px] mt-1">Nilai: {t.nilai}</p>
              )}
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Pill tone={TONE[t.status] || "cyan"}>{t.status}</Pill>
              {t.status !== "Sudah Dikumpulkan" && (
                <Pill tone="cyan" onClick={() => toggle(t.id)}>
                  {openId === t.id ? "Tutup" : "Kumpulkan"}
                </Pill>
              )}
            </div>
          </div>

          {openId === t.id && (
            <div className="mt-4 pt-4 border-t border-[rgba(56,224,242,0.25)]">
              {t.deskripsi && <p className="text-[#d9d9d9] text-base mb-3 whitespace-pre-wrap">{t.deskripsi}</p>}
              <textarea
                className={`${textareaCls} mb-3`}
                rows={3}
                placeholder="Tulis jawaban atau tempel link tugasmu di sini..."
                value={jawaban}
                onChange={(e) => setJawaban(e.target.value)}
              />
              <label className="block text-[#8a8582] text-[15px] mb-1.5">Lampiran (opsional, maks. 4 MB)</label>
              <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} className={`${fileInputCls} mb-4`} />
              <ErrorText>{error}</ErrorText>
              <button
                onClick={() => handleKumpulkan(t.id)}
                disabled={submitting}
                className="mt-3 border-2 border-[#38e0f2] bg-[rgba(64,156,233,0.34)] text-[#38e0f2] rounded-full px-5 py-1.5 text-[15px] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? "Mengirim..." : "Kirim tugas"}
              </button>
            </div>
          )}
        </Panel>
      ))}
      {tugas.length === 0 && <EmptyState>Belum ada tugas untuk kelasmu.</EmptyState>}
    </div>
  );
}
