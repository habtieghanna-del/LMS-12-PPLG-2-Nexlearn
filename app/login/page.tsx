"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import LogoMark from "@/components/Logo";
import { login } from "@/lib/auth-client";

const loginCategories = [
  {
    id: "admin",
    label: "Admin",
    description: "Mencakup Admin, Super Admin, Kepsek, dan Kurikulum.",
  },
  {
    id: "guru",
    label: "Guru",
    description: "Untuk akun Guru.",
  },
  {
    id: "siswa",
    label: "Siswa",
    description: "Untuk akun Siswa.",
  },
];

function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const blockedRedirect = searchParams.get("from");

  const [selectedCategory, setSelectedCategory] = useState("admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const categoryDescription =
    loginCategories.find((category) => category.id === selectedCategory)?.description;

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const result = await login(email, password);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    router.push(`/dashboard/${result.session.roleId}`);
    router.refresh();
  }

  return (
    <main className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#0f1524] px-4 py-8 text-white sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-16 h-72 w-72 rounded-full border border-[#38e0f2]/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -right-32 h-96 w-96 rounded-full border border-[#38e0f2]/10"
      />

      <section className="relative w-full max-w-[440px] rounded-3xl border border-white/10 bg-[#151e30]/95 p-6 shadow-2xl shadow-black/30 sm:p-9">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg pr-3 text-sm text-[#b8c2d0] transition hover:text-[#38e0f2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#38e0f2]"
        >
          <span aria-hidden="true" className="text-lg">←</span>
          Kembali
        </Link>

        <div className="mt-6 flex items-center gap-3">
          <LogoMark size={42} />
          <div>
            <p className="text-lg font-semibold leading-tight text-[#38e0f2]">NexLearn</p>
            <p className="mt-1 text-xs text-[#8a99aa]">Learning Management System</p>
          </div>
        </div>

        <div className="mt-8">
          <h1 className="text-2xl font-semibold sm:text-3xl">Masuk</h1>
          <p className="mt-2 text-sm leading-6 text-[#aeb9c8]">
            Masukkan email dan password akun NexLearn kamu.
          </p>
        </div>

        <fieldset className="mt-6">
          <legend className="mb-2 text-sm font-medium text-[#c0c9d4]">
            Pilih jenis akun
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {loginCategories.map((category) => {
              const isSelected = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`min-h-10 rounded-lg border px-2 py-2 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38e0f2] ${
                    isSelected
                      ? "border-[#38e0f2] bg-[#38e0f2]/10 text-[#38e0f2]"
                      : "border-[#536174] text-[#aeb9c8] hover:border-[#38e0f2]/60 hover:text-white"
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
          <p aria-live="polite" className="mt-2 min-h-5 text-xs leading-5 text-[#8491a3]">
            {categoryDescription}
          </p>
        </fieldset>

        {blockedRedirect && !error && (
          <p className="mt-5 rounded-xl border border-[#f28f38]/50 bg-[#f28f38]/10 px-4 py-3 text-sm leading-5 text-[#ffb66f]">
            Silakan login terlebih dahulu untuk mengakses halaman itu.
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-[#f25438]/50 bg-[#f25438]/10 px-4 py-3 text-sm leading-5 text-[#ff8c7a]"
          >
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#c0c9d4]">Email</span>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 w-full rounded-xl border border-[#536174] bg-[#0f1524] px-4 text-base text-white outline-none transition placeholder:text-[#718096] focus:border-[#38e0f2] focus:ring-2 focus:ring-[#38e0f2]/20"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#c0c9d4]">Password</span>
            <input
              type="password"
              required
              minLength={6}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 w-full rounded-xl border border-[#536174] bg-[#0f1524] px-4 text-base text-white outline-none transition placeholder:text-[#718096] focus:border-[#38e0f2] focus:ring-2 focus:ring-[#38e0f2]/20"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="min-h-12 w-full rounded-xl bg-gradient-to-r from-[#409ce9] to-[#c26ef3] px-5 py-3 text-base font-semibold text-[#0f1524] shadow-lg shadow-[#a365e8]/20 transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Memeriksa..." : "Masuk"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs leading-5 text-[#8491a3]">
          Setelah login, kamu diarahkan ke dashboard sesuai peran yang terdaftar.
        </p>
      </section>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <LoginPage />
    </Suspense>
  );
}
