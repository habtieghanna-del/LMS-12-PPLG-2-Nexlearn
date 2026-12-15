"use client";

import { OutlineButton } from "@/components/ui";

function csvCell(value) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

export default function KepsekReportDownload({ rows }) {
  function download() {
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "laporan-akademik-nexlearn.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return <OutlineButton type="button" onClick={download}>Unduh CSV</OutlineButton>;
}
