"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { inputCls } from "@/components/ui";

/** Filter rekap nilai guru (kelas / jurusan / mata pelajaran) lewat query string. */
export default function NilaiFilter({ options, current }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function ubah(key, value) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  const sel = `${inputCls} !w-auto max-w-[300px]`;
  return (
    <div className="flex flex-wrap items-center gap-3 mb-2">
      <select className={sel} aria-label="Filter mata pelajaran" value={current.mapel || ""} onChange={(e) => ubah("mapel", e.target.value)}>
        <option value="">Semua mata pelajaran</option>
        {options.mapel.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
      </select>
      <select className={sel} aria-label="Filter kelas" value={current.kelas || ""} onChange={(e) => ubah("kelas", e.target.value)}>
        <option value="">Semua kelas</option>
        {options.kelas.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
      </select>
      <select className={sel} aria-label="Filter jurusan" value={current.jurusan || ""} onChange={(e) => ubah("jurusan", e.target.value)}>
        <option value="">Semua jurusan</option>
        {options.jurusan.map((j) => <option key={j.id} value={j.id}>{j.label}</option>)}
      </select>
    </div>
  );
}
