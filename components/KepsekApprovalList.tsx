"use client";

import { useState } from "react";
import { EmptyState, ErrorText, Panel, Pill } from "@/components/ui";
import { formatTanggalJam } from "@/lib/format";

export default function KepsekApprovalList({ initialItems }) {
  const [items, setItems] = useState(initialItems);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  async function publish(item) {
    setBusyId(item.id);
    setError("");
    try {
      const response = await fetch("/api/kepsek/persetujuan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Gagal menerbitkan asesmen.");
      setItems((current) => current.filter((entry) => entry.id !== item.id));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Gagal menerbitkan asesmen.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="space-y-4">
      <ErrorText>{error}</ErrorText>
      {items.map((item) => (
        <Panel key={item.id}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="m-0 text-xl text-white">{item.judul}</h2>
              <p className="mt-1 text-sm text-[#8a8582]">
                {item.tipe === "UJIAN" ? "Ujian" : "Kuis"} · {item.mapel || "Tanpa mata pelajaran"} ·
                {" "}{item.creator} · diajukan {formatTanggalJam(item.createdAt)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Pill tone="orange">Menunggu persetujuan</Pill>
              <button
                type="button"
                onClick={() => publish(item)}
                disabled={Boolean(busyId)}
                className="rounded-full border-2 border-[#38f254] px-4 py-1.5 text-[#38f254] disabled:opacity-50"
              >
                {busyId === item.id ? "Menerbitkan..." : "Setujui & terbitkan"}
              </button>
            </div>
          </div>
        </Panel>
      ))}
      {!items.length && <EmptyState>Tidak ada asesmen yang menunggu persetujuan.</EmptyState>}
    </div>
  );
}
