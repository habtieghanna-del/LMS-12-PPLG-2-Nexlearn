"use client";

import { useState } from "react";
import { EmptyState, ErrorText, inputCls, Panel } from "@/components/ui";

export default function ExamEssayGradingList({ initialItems }) {
  const [items, setItems] = useState(initialItems);
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState("");
  const [errors, setErrors] = useState({});

  async function save(item) {
    const raw = drafts[item.answerId] ?? "";
    setSavingId(item.answerId);
    setErrors((current) => ({ ...current, [item.answerId]: "" }));
    try {
      const response = await fetch(`/api/penilaian-ujian/${item.submissionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answerId: item.answerId, nilai: Number(raw) }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Gagal menyimpan nilai esai.");
      setItems((current) => current.filter((entry) => (
        entry.answerId !== item.answerId && !(data.selesai && entry.submissionId === item.submissionId)
      )));
    } catch (cause) {
      setErrors((current) => ({
        ...current,
        [item.answerId]: cause instanceof Error ? cause.message : "Gagal menyimpan nilai esai.",
      }));
    } finally {
      setSavingId("");
    }
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <Panel key={item.answerId}>
          <p className="text-sm text-[#8a8582]">
            {item.siswa} · NIS {item.nis} · {item.kelas} · {item.asesmen}
          </p>
          <h2 className="mt-2 text-lg text-white">{item.pertanyaan}</h2>
          <p className="mt-3 whitespace-pre-wrap break-words rounded-[10px] bg-[#0f1524] p-3 text-[#d9d9d9]">
            {item.jawaban || "(tidak ada jawaban)"}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <input
              type="number"
              min={0}
              max={100}
              step="0.1"
              placeholder="Nilai 0–100"
              required
              aria-label={`Nilai esai ${item.siswa}`}
              className={`${inputCls} !w-40`}
              value={drafts[item.answerId] ?? ""}
              onChange={(event) => setDrafts((current) => ({ ...current, [item.answerId]: event.target.value }))}
            />
            <button
              type="button"
              onClick={() => void save(item)}
              disabled={savingId === item.answerId}
              className="rounded-full border-2 border-[#38e0f2] px-5 py-2 text-[#38e0f2] disabled:opacity-50"
            >
              {savingId === item.answerId ? "Menyimpan..." : "Simpan nilai"}
            </button>
          </div>
          <ErrorText>{errors[item.answerId]}</ErrorText>
        </Panel>
      ))}
      {!items.length && <EmptyState>Tidak ada jawaban esai yang menunggu penilaian.</EmptyState>}
    </div>
  );
}
