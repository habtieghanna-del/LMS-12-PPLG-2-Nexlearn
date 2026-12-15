"use client";

import { useState } from "react";
import { ErrorText, inputCls, Panel, textareaCls } from "@/components/ui";

export default function ProfileEditor({ initialProfile }) {
  const [nama, setNama] = useState(initialProfile.nama);
  const [deskripsi, setDeskripsi] = useState(initialProfile.deskripsi ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama, deskripsi }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Gagal menyimpan profil.");
      setNama(data.nama);
      setDeskripsi(data.deskripsi ?? "");
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Gagal menyimpan profil.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Panel className="max-w-2xl">
      <form onSubmit={save} className="space-y-5">
        <div>
          <label htmlFor="profile-name" className="mb-1.5 block text-[#8a8582]">Nama</label>
          <input id="profile-name" className={inputCls} value={nama} maxLength={100} onChange={(event) => setNama(event.target.value)} required />
        </div>
        <div>
          <label htmlFor="profile-email" className="mb-1.5 block text-[#8a8582]">Email</label>
          <input id="profile-email" className={inputCls} value={initialProfile.email} readOnly />
        </div>
        <div>
          <label htmlFor="profile-description" className="mb-1.5 block text-[#8a8582]">Tentang saya</label>
          <textarea id="profile-description" className={textareaCls} rows={5} maxLength={1000} value={deskripsi} onChange={(event) => setDeskripsi(event.target.value)} />
          <p className="mt-1 text-right text-xs text-[#8a8582]">{deskripsi.length}/1000</p>
        </div>
        <ErrorText>{error}</ErrorText>
        {saved && <p role="status" className="text-sm text-[#38f254]">Profil berhasil disimpan.</p>}
        <button type="submit" disabled={saving} className="rounded-full border-2 border-[#38e0f2] px-5 py-2 text-[#38e0f2] disabled:opacity-50">
          {saving ? "Menyimpan..." : "Simpan profil"}
        </button>
      </form>
    </Panel>
  );
}
