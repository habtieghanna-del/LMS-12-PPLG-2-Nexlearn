"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PageHead, OutlineButton, Pill, DataTable, inputCls, textareaCls, fileInputCls, ErrorText, EmptyState } from "@/components/ui";
import { formatTanggal, formatTanggalJam } from "@/lib/format";

/* ---------- helper form ---------- */
const pad = (n) => String(n).padStart(2, "0");

function toLocalInput(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function buildForm(fields, row, locked) {
  const form = {};
  for (const f of fields) {
    if (row) {
      const v = row[f.key];
      if (f.type === "datetime") form[f.key] = toLocalInput(v);
      else if (f.type === "list") form[f.key] = (v || []).join("\n");
      else if (f.type === "password") form[f.key] = "";
      else form[f.key] = v == null ? "" : String(v);
    } else if (f.type === "datetime") {
      form[f.key] = f.defaultNow ? toLocalInput(new Date().toISOString()) : "";
    } else {
      form[f.key] = f.default != null ? String(f.default) : "";
    }
  }
  return { ...form, ...(locked || {}) };
}

function buildPayload(fields, form) {
  const out = {};
  for (const f of fields) {
    const v = form[f.key];
    if (f.type === "datetime") out[f.key] = v ? new Date(v).toISOString() : "";
    else if (f.type === "list") out[f.key] = String(v || "").split("\n");
    else out[f.key] = v;
  }
  return out;
}

/* ---------- helper tampilan sel ---------- */
function renderCell(col, row) {
  const v = row[col.key];
  if (col.type === "ratio") return `${row[col.key] ?? 0} / ${row[col.of] ?? 0}`;
  if (v == null || v === "") return "-";
  switch (col.type) {
    case "date":
      return formatTanggal(v);
    case "datetime":
      return formatTanggalJam(v);
    case "list":
      return `${v.length} pilihan`;
    case "status":
      return <Pill tone={v === "Aktif" ? "green" : "gray"}>{v}</Pill>;
    case "pill":
      return <Pill tone={v === "Video" ? "purple" : "cyan"}>{v}</Pill>;
    case "deadlineStatus":
      return new Date(v) > new Date() ? <Pill tone="cyan">Berjalan</Pill> : <Pill tone="purple">Selesai</Pill>;
    case "ujianStatus":
      return new Date(v) <= new Date() ? <Pill tone="green">Tersedia</Pill> : <Pill tone="orange">Mendatang</Pill>;
    default: {
      const s = String(v);
      return s.length > 80 ? `${s.slice(0, 80)}…` : s;
    }
  }
}

/**
 * CRUD generik (tabel + modal) untuk panel Admin & Guru. Tampilan mengikuti
 * komponen ui.jsx (PageHead, OutlineButton, Pill, DataTable) supaya sama dengan
 * halaman dashboard lainnya.
 *
 *  variant "table"    : daftar berbentuk tabel
 *  variant "accounts" : daftar akun (nama + email di kiri, pill di kanan)
 *  locked             : { key: nilai } — field dikunci & daftar difilter (mis. kelas)
 */
export default function ResourceManager({
  resource,
  initialRows,
  refOptions = {},
  variant = "table",
  locked = null,
  title,
  subtitle,
}) {
  const [rows, setRows] = useState(initialRows);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [modal, setModal] = useState(null); // null | { mode: "create" | "edit", id? }
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [pageError, setPageError] = useState("");

  const filterOptions = resource.filterBy ? refOptions[resource.filterBy] || [] : [];

  const visibleRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter && String(r[resource.filterBy]) !== filter) return false;
      if (!q) return true;
      return resource.columns.some((c) => {
        const v = r[c.key];
        if (v == null) return false;
        return (Array.isArray(v) ? v.join(" ") : String(v)).toLowerCase().includes(q);
      });
    });
  }, [rows, search, filter, resource]);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  function openCreate() {
    setForm(buildForm(resource.fields, null, locked));
    setError("");
    setModal({ mode: "create" });
  }

  function openEdit(row) {
    setForm(buildForm(resource.fields, row, locked));
    setError("");
    setModal({ mode: "edit", id: row.id });
  }

  async function reload() {
    const qs = locked ? `?${new URLSearchParams(locked).toString()}` : "";
    const res = await fetch(`/api/admin/${resource.key}${qs}`);
    if (res.status === 401) {
      window.location.href = "/";
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (res.ok) setRows(data.rows);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const isEdit = modal.mode === "edit";
      const res = await fetch(
        isEdit ? `/api/admin/${resource.key}/${modal.id}` : `/api/admin/${resource.key}`,
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(buildPayload(resource.fields, form)),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan");
      setModal(null);
      await reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(row) {
    const msg =
      resource.deleteConfirm ||
      `Hapus ${resource.singular.toLowerCase()} ini? Data yang terkait dengannya ikut terhapus.`;
    if (!window.confirm(msg)) return;
    setPageError("");
    const res = await fetch(`/api/admin/${resource.key}/${row.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setPageError(data.error || "Gagal menghapus");
      return;
    }
    await reload();
  }

  async function handleFile(field, file) {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal mengunggah file");
      setForm((prev) => ({
        ...prev,
        [field.key]: data.url,
        ...(field.sizeField ? { [field.sizeField]: data.ukuran } : {}),
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  function renderField(f) {
    const isEdit = modal?.mode === "edit";
    const disabled = (locked && f.key in locked) || (f.createOnly && isEdit);
    const common = { id: `f-${f.key}`, value: form[f.key] ?? "", disabled };
    switch (f.type) {
      case "textarea":
        return <textarea {...common} rows={4} className={textareaCls} onChange={(e) => setField(f.key, e.target.value)} />;
      case "list":
        return (
          <textarea
            {...common}
            rows={5}
            className={textareaCls}
            placeholder={"Pilihan A\nPilihan B\nPilihan C"}
            onChange={(e) => setField(f.key, e.target.value)}
          />
        );
      case "number":
        return (
          <input {...common} type="number" min={f.min ?? undefined} max={f.max ?? undefined} className={inputCls} onChange={(e) => setField(f.key, e.target.value)} />
        );
      case "datetime":
        return <input {...common} type="datetime-local" className={inputCls} onChange={(e) => setField(f.key, e.target.value)} />;
      case "select":
        return (
          <select {...common} className={inputCls} onChange={(e) => setField(f.key, e.target.value)}>
            {f.options.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        );
      case "ref":
        return (
          <select {...common} className={inputCls} onChange={(e) => setField(f.key, e.target.value)}>
            <option value="">— pilih —</option>
            {(refOptions[f.key] || []).map((o) => (
              <option key={o.value} value={String(o.value)}>{o.label}</option>
            ))}
          </select>
        );
      case "password":
        return (
          <input
            {...common}
            type="password"
            autoComplete="new-password"
            className={inputCls}
            placeholder={isEdit ? "Kosongkan jika tidak diubah" : ""}
            onChange={(e) => setField(f.key, e.target.value)}
          />
        );
      case "email":
        return <input {...common} type="email" autoComplete="off" className={inputCls} onChange={(e) => setField(f.key, e.target.value)} />;
      case "file":
        return (
          <div className="space-y-2">
            <input {...common} type="text" className={inputCls} placeholder="https://... atau unggah file di bawah" onChange={(e) => setField(f.key, e.target.value)} />
            <input type="file" disabled={uploading} onChange={(e) => handleFile(f, e.target.files?.[0])} className={fileInputCls} />
            {uploading && <p className="text-sm text-[#8a8582]">Mengunggah...</p>}
          </div>
        );
      default:
        return (
          <input {...common} type="text" className={inputCls} placeholder={f.placeholder || ""} onChange={(e) => setField(f.key, e.target.value)} />
        );
    }
  }

  /* ---------- aksi per baris ---------- */
  function rowActions(row) {
    return (
      <span className="flex gap-2.5 justify-end whitespace-nowrap">
        {resource.rowLinks.map((l) => (
          <Link key={l.label} href={l.href.replace("{id}", row.id)}>
            <Pill>{l.label}</Pill>
          </Link>
        ))}
        {!resource.readOnly && (
          <Pill tone="cyan" onClick={() => openEdit(row)}>Edit</Pill>
        )}
        <Pill tone="red" onClick={() => handleDelete(row)}>{resource.deleteLabel}</Pill>
      </span>
    );
  }

  const tableRows = visibleRows.map((row) => [
    ...resource.columns.map((c) => renderCell(c, row)),
    rowActions(row),
  ]);

  return (
    <>
      <PageHead
        title={title || resource.label}
        subtitle={subtitle || resource.description}
        action={
          !resource.readOnly && (
            <OutlineButton type="button" onClick={openCreate}>{resource.addLabel}</OutlineButton>
          )
        }
      />

      <div className="flex flex-wrap items-center gap-3 mb-2">
        <input
          className={`${inputCls} !w-64`}
          placeholder="Cari..."
          aria-label="Cari"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {resource.filterBy && (
          <select className={`${inputCls} !w-auto max-w-[360px]`} aria-label="Filter" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">{resource.filterLabel || "Semua"}</option>
            {filterOptions.map((o) => (
              <option key={o.value} value={String(o.value)}>{o.label}</option>
            ))}
          </select>
        )}
      </div>

      {pageError && <ErrorText>{pageError}</ErrorText>}

      {variant === "accounts" ? (
        <>
          <p className="text-[#8a8582] text-lg mt-4 mb-2">{rows.length} akun terdaftar</p>
          {visibleRows.map((row) => (
            <div key={row.id} className="flex justify-between items-center gap-4 py-4 max-w-[900px] flex-wrap">
              <div>
                <div className="text-[#d9d9d9] text-lg mb-1">{row.nama}</div>
                <div className="text-[#8a8582] text-base">{row.email}</div>
              </div>
              <div className="flex gap-3 flex-wrap">
                <Pill tone={row.status === "Aktif" ? "green" : "gray"}>{row.status}</Pill>
                <Pill tone="cyan" onClick={() => openEdit(row)}>Edit</Pill>
                <Pill tone="red" onClick={() => handleDelete(row)}>{resource.deleteLabel}</Pill>
              </div>
            </div>
          ))}
          {visibleRows.length === 0 && <EmptyState>Belum ada akun.</EmptyState>}
        </>
      ) : (
        <>
          <div className="overflow-x-auto">
            <DataTable columns={[...resource.columns.map((c) => c.label), ""]} rows={tableRows} />
          </div>
          {visibleRows.length === 0 && <EmptyState>Belum ada data.</EmptyState>}
        </>
      )}

      {modal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onMouseDown={(e) => e.target === e.currentTarget && setModal(null)}
        >
          <form
            onSubmit={handleSave}
            className="bg-[#0f1524] border border-[rgba(56,224,242,0.44)] rounded-[10px] w-full max-w-xl max-h-[90vh] overflow-y-auto p-7 font-['Intel_One_Mono',_monospace]"
          >
            <p className="text-white text-2xl mb-5">
              {modal.mode === "create" ? "Tambah" : "Ubah"} {resource.singular}
            </p>

            <div className="space-y-4">
              {resource.fields.map((f) => (
                <div key={f.key}>
                  <label htmlFor={`f-${f.key}`} className="block text-[#8a8582] text-base mb-1.5">
                    {f.label}
                    {f.required && !(f.type === "password" && modal.mode === "edit") && (
                      <span className="text-[#f25438]"> *</span>
                    )}
                  </label>
                  {renderField(f)}
                  {f.help && <p className="text-sm text-[#8a8582]/80 mt-1">{f.help}</p>}
                </div>
              ))}
            </div>

            <ErrorText>{error}</ErrorText>

            <div className="flex justify-end gap-3 mt-7">
              <Pill tone="gray" onClick={() => setModal(null)}>Batal</Pill>
              <button
                type="submit"
                disabled={saving || uploading}
                className="border-2 border-[#38e0f2] bg-[rgba(64,156,233,0.34)] text-[#38e0f2] rounded-full px-5 py-1.5 text-[15px] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
