import { NextResponse } from "next/server";
import { verifyPassword, hashPassword } from "@/lib/hash";
import { COOKIE, createSessionToken, sessionCookieOptions } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Dipakai agar waktu respons tetap sama walau akun tidak ada
const DUMMY_HASH = hashPassword("bukan-password-asli");
const ROLE_IDS: Record<Role, string> = {
  [Role.ADMIN]: "admin",
  [Role.SUPER_ADMIN]: "super-admin",
  [Role.KEPSEK]: "kepsek",
  [Role.KURIKULUM]: "kurikulum",
  [Role.GURU]: "guru",
  [Role.SISWA]: "siswa",
};

/**
 * Role ditentukan oleh akun di database, bukan oleh tab yang dipilih pada form.
 */
export async function POST(req) {
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Body request tidak valid." }, { status: 400 });
  }

  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");

  if (!email) return NextResponse.json({ error: "Email wajib diisi." }, { status: 400 });
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: "Format email tidak valid." }, { status: 400 });
  if (!password) return NextResponse.json({ error: "Password wajib diisi." }, { status: 400 });
  if (password.length < 6) return NextResponse.json({ error: "Password minimal 6 karakter." }, { status: 400 });

  try {
    const account = await prisma.user.findUnique({
      where: { email },
      select: { id: true, nama: true, email: true, password: true, role: true, status: true },
    });
    const passwordMatches = verifyPassword(password, account?.password ?? DUMMY_HASH);
    const user = account && passwordMatches
      ? { id: account.id, nama: account.nama, email: account.email, roleId: ROLE_IDS[account.role], status: account.status }
      : null;

    // Pesan sama untuk email tak dikenal / password salah, supaya tidak membocorkan akun.
    if (!user) {
      return NextResponse.json({ error: "Email atau password salah." }, { status: 401 });
    }
    if (user.status !== "Aktif") {
      return NextResponse.json({ error: "Akun ini tidak aktif. Hubungi admin sekolah." }, { status: 403 });
    }

    const res = NextResponse.json({ name: user.nama, email: user.email, roleId: user.roleId });
    res.cookies.set(COOKIE, createSessionToken(user.roleId, user.id), sessionCookieOptions());
    return res;
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Tidak bisa masuk. Periksa koneksi database / SESSION_SECRET." },
      { status: 500 }
    );
  }
}
