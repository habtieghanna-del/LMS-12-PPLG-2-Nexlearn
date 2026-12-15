import Link from "next/link";
import LogoMark from "@/components/Logo";

const features = [
  {
    number: "01",
    title: "Materi",
    description: "Akses bahan belajar yang dibagikan untuk kelasmu.",
  },
  {
    number: "02",
    title: "Tugas",
    description: "Lihat tenggat dan kumpulkan pekerjaan dari satu tempat.",
  },
  {
    number: "03",
    title: "Asesmen",
    description: "Ikuti kuis dan ujian sesuai jadwal pembelajaran.",
  },
];

export default function HomePage() {
  return (
    <main className="relative min-h-[100svh] overflow-hidden bg-[#0f1524] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-40 h-80 w-80 rounded-full border border-[#38e0f2]/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 top-24 h-72 w-72 rounded-full border border-[#38e0f2]/10"
      />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label="NexLearn, beranda">
          <LogoMark size={40} />
          <span className="text-xl font-semibold tracking-wide text-[#38e0f2]">NexLearn</span>
        </Link>
        <Link
          href="/login"
          className="rounded-full border border-[#38e0f2]/60 px-5 py-2.5 text-sm font-medium text-[#38e0f2] transition hover:bg-[#38e0f2]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38e0f2]"
        >
          Masuk
        </Link>
      </header>

      <section className="relative z-10 mx-auto grid min-h-[calc(100svh-80px)] w-full max-w-6xl items-center gap-12 px-5 py-12 sm:px-8 md:grid-cols-2 md:gap-16 md:py-16">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#38e0f2]">
            Learning Management System
          </p>
          <h1 className="mt-5 max-w-xl text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">
            Belajar lebih terarah,
            <span className="block text-[#38e0f2]">tumbuh bersama.</span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-[#c0c9d4] sm:text-lg">
            Satu ruang untuk materi, tugas, dan asesmen yang membantu kegiatan belajar di
            sekolah berjalan lebih mudah.
          </p>
          <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <Link
              href="/login"
              className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-[#38d6e8] px-6 py-3 font-semibold text-[#0f1524] shadow-[0_8px_28px_rgba(56,224,242,0.18)] transition hover:bg-[#6ce9f4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Masuk ke NexLearn <span aria-hidden="true">→</span>
            </Link>
            <span className="text-sm text-[#8a99aa]">Untuk seluruh warga sekolah</span>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#151e30]/90 p-5 shadow-2xl shadow-black/20 backdrop-blur sm:p-7">
          <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#8a99aa]">NexLearn</p>
              <h2 className="mt-2 text-xl font-semibold sm:text-2xl">Ruang belajar dalam satu tempat</h2>
            </div>
            <div className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl bg-[#38e0f2]/10 text-sm font-semibold text-[#38e0f2]">
              NL
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3 md:grid-cols-1">
            {features.map((feature) => (
              <article
                key={feature.number}
                className="flex gap-4 rounded-2xl border border-white/5 bg-[#0f1524]/70 p-4"
              >
                <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-[#38e0f2]/10 text-xs font-semibold text-[#38e0f2]">
                  {feature.number}
                </span>
                <div>
                  <h3 className="font-semibold">{feature.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-[#aeb9c8]">{feature.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
