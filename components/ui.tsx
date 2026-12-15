import Link from "next/link";
import type { ButtonHTMLAttributes, MouseEventHandler, ReactNode } from "react";

export function PageHead({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-9 flex w-full flex-wrap items-start justify-between gap-4">
      <div className="flex min-w-0 gap-4">
        <div
          className="w-2 rounded-[10px] self-stretch"
          style={{
            backgroundImage:
              "linear-gradient(180deg, #409ce9 7%, #9ab5cc 71%, #c26ef3 99%)",
          }}
        />
        <div className="min-w-0">
          <h1 className="m-0 break-words text-[36px] font-normal text-white">{title}</h1>
          <p className="mt-1 m-0 max-w-[700px] break-words text-lg text-[#8a8582]">{subtitle}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

export function OutlineButton({
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className="border-2 border-[#38e0f2] bg-[rgba(64,156,233,0.34)] text-[#38e0f2] rounded-full px-5 py-2 text-lg whitespace-nowrap cursor-pointer font-['Intel_One_Mono',_monospace]"
      {...props}
    >
      {children}
    </button>
  );
}

const statColors = {
  cyan: { border: "border-[#38e0f2]", text: "text-[#38e0f2]" },
  purple: { border: "border-[#bd38f2]", text: "text-[#bd38f2]" },
  green: { border: "border-[#38f254]", text: "text-[#38f254]" },
  orange: { border: "border-[#f28f38]", text: "text-[#f28f38]" },
};

export function StatCard({ value, label, color = "cyan" }) {
  const c = statColors[color];
  return (
    <div className={`bg-[#122535] rounded-[10px] p-5 pb-4 flex-1 min-w-[190px] border-t-4 ${c.border}`}>
      <div className={`text-[44px] leading-none ${c.text}`}>{value}</div>
      <div className="text-[#8a8582] text-[15px] mt-2">{label}</div>
    </div>
  );
}

export function FeatureCard({
  title,
  desc,
  to,
  onClick,
}: {
  title: string;
  desc: string;
  to?: string;
  onClick?: MouseEventHandler<HTMLDivElement>;
}) {
  const content = (
    <>
      <div className="absolute top-0 left-[12%] right-[12%] h-[9px] rounded bg-[#38e0f2]" />
      <div className="w-[55px] h-[55px] rounded-[10px] bg-[#0f1524] border border-[rgba(56,224,242,0.44)] mb-3.5" />
      <h3 className="text-[22px] font-normal text-white m-0 mb-2.5">{title}</h3>
      <p className="text-[#8a8582] text-[15px] m-0 mb-5">{desc}</p>
      <span className="text-[#38e0f2] font-bold text-[15px]">Buka &rarr;</span>
    </>
  );
  const className =
    "block bg-[#122535] border border-[rgba(56,224,242,0.44)] rounded-[10px] p-6 relative overflow-hidden cursor-pointer";

  if (to) return <Link href={to} className={className}>{content}</Link>;
  return <div onClick={onClick} className={className}>{content}</div>;
}

export function Pill({ children, tone = "cyan", ...props }) {
  const tones = {
    cyan: "border-[#38e0f2] bg-[rgba(64,156,233,0.34)] text-[#38e0f2]",
    green: "border-[#38f254] bg-[rgba(56,242,84,0.44)] text-[#38f254]",
    red: "border-[#f25438] bg-[rgba(242,84,56,0.44)] text-[#f25438]",
    purple: "border-[#c26ef3] bg-[rgba(189,56,242,0.44)] text-[#c26ef3]",
    orange: "border-[#f28f38] bg-[rgba(242,143,56,0.30)] text-[#f28f38]",
    gray: "border-[#8a8582] bg-[rgba(138,133,130,0.25)] text-[#8a8582]",
  };
  return (
    <span
      className={`inline-block border-2 rounded-full px-[18px] py-1.5 text-[15px] cursor-pointer ${tones[tone]}`}
      {...props}
    >
      {children}
    </span>
  );
}

export function DataTable({ columns, rows }) {
  return (
    <table className="w-full border-collapse mt-2.5 font-['Intel_One_Mono',_monospace]">
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c} className="text-left text-[#8a8582] font-normal text-base py-2.5 px-3 first:pl-0">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) => (
              <td key={j} className="py-3 px-3 text-base text-[#d9d9d9] first:pl-0">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Kelas input dark (dipakai form / filter di seluruh dashboard). */
export const inputCls =
  "w-full h-[46px] rounded-[10px] bg-[#122535] border-2 border-[#8a8582] px-3 text-white text-base focus:outline-none focus:border-[#38e0f2] disabled:opacity-60 font-['Intel_One_Mono',_monospace]";
export const textareaCls =
  "w-full rounded-[10px] bg-[#122535] border-2 border-[#8a8582] px-3 py-2 text-white text-base focus:outline-none focus:border-[#38e0f2] font-['Intel_One_Mono',_monospace]";
export const fileInputCls =
  "block w-full text-[15px] text-[#8a8582] file:mr-3 file:rounded-full file:border-2 file:border-[#38e0f2] file:bg-[rgba(64,156,233,0.34)] file:px-4 file:py-1.5 file:text-[#38e0f2] file:cursor-pointer";

/** Kotak konten gelap (kartu daftar tugas / ujian / penilaian). */
export function Panel({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return (
    <div className={`bg-[#122535] border border-[rgba(56,224,242,0.44)] rounded-[10px] p-5 ${className}`}>
      {children}
    </div>
  );
}

export function EmptyState({ children }: { children?: ReactNode }) {
  return <p className="text-[#8a8582] text-lg mt-4">{children}</p>;
}

export function ErrorText({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="mt-3 rounded-[10px] border-2 border-[#f25438] bg-[rgba(242,84,56,0.12)] px-4 py-2 text-[#f25438] text-sm">
      {children}
    </p>
  );
}
