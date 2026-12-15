"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import LogoMark from "./Logo";

type NavItem = { label: string; to: string };

export default function Sidebar({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [open]);

  async function handleLogout() {
    setLogoutError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Gagal keluar. Coba lagi.");
      router.push("/");
      router.refresh();
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "Gagal keluar. Coba lagi.");
    }
  }

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-[#8a8582] bg-[#122535] px-4 md:hidden">
        <div className="flex items-center gap-2 text-[#38e0f2]">
          <LogoMark size={34} />
          <span className="text-lg">NexLearn</span>
        </div>
        <button
          type="button"
          aria-label={open ? "Tutup navigasi" : "Buka navigasi"}
          aria-expanded={open}
          aria-controls="role-sidebar"
          onClick={() => setOpen((value) => !value)}
          className="rounded border border-[#8a8582] px-3 py-2 text-white"
        >
          {open ? "Tutup" : "Menu"}
        </button>
      </header>
      {open && (
        <button
          type="button"
          aria-label="Tutup navigasi"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
        />
      )}
      <aside
        id="role-sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-[min(84vw,320px)] flex-col border-r border-[#8a8582] font-['Intel_One_Mono',_monospace] transition-transform md:sticky md:top-0 md:h-screen md:w-[280px] md:translate-x-0 lg:w-[320px] ${
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
        style={{
          backgroundImage:
            "linear-gradient(130.24deg, rgb(18, 34, 50) 0.96%, rgb(21, 51, 68) 72.3%)",
        }}
      >
        <div className="flex items-center gap-3 px-4 pt-4">
          <LogoMark size={42} />
          <span className="text-xl leading-none text-[#38e0f2]">NexLearn</span>
        </div>
        <hr className="mx-3 mt-4 border-t border-[#8a8582] opacity-60" />

        <nav className="mt-3 flex-1 overflow-y-auto" aria-label="Navigasi utama">
          {items.map(({ label, to }) => {
            const isActive = pathname === to || pathname?.startsWith(`${to}/`);
            return (
              <Link
                key={`${label}:${to}`}
                href={to}
                onClick={() => setOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-12 items-center gap-3 px-5 py-3 text-lg ${
                  isActive
                    ? "border-r-[3px] border-[#38e0f2] bg-[rgba(64,156,233,0.34)] text-[#38e0f2]"
                    : "text-[#c0bab8] hover:text-white"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-[7px] w-[7px] flex-none rounded-full ${
                    isActive ? "bg-[#38e0f2] shadow-[0_0_8px_#38e0f2]" : "bg-[#8a8582]"
                  }`}
                />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="px-5 pb-6">
          {logoutError && <p role="alert" className="mb-2 text-sm text-[#f27979]">{logoutError}</p>}
          <button
            type="button"
            onClick={handleLogout}
            className="min-h-11 text-left text-base text-[#c0bab8] hover:text-[#f27979]"
          >
            Keluar
          </button>
        </div>
      </aside>
    </>
  );
}
