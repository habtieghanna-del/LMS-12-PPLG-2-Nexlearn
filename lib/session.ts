import { cache } from "react";
import { cookies } from "next/headers";
import { signToken, verifyToken } from "./token";
import { prisma } from "./prisma";
import { Role } from "@prisma/client";

export const COOKIE = "lms_session";
export const MAX_AGE = 60 * 60 * 8; // 8 jam

export function createSessionToken(roleId, id) {
  return signToken({ role: roleId, sub: id }, MAX_AGE);
}

export function sessionCookieOptions(maxAge = MAX_AGE) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

/** Muat pengguna dari database. Mengembalikan null jika tidak ada / nonaktif. */
export async function loadUser(roleId, id) {
  const roleById: Record<string, Role> = {
    admin: Role.ADMIN,
    "super-admin": Role.SUPER_ADMIN,
    kepsek: Role.KEPSEK,
    kurikulum: Role.KURIKULUM,
    guru: Role.GURU,
    siswa: Role.SISWA,
  };
  const expectedRole = roleById[roleId];
  if (!expectedRole || typeof id !== "string" || !id) return null;

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      kelasReferensi: { include: { jurusan: true } },
      kelasGuruMapel: { include: { mapel: true } },
    },
  });
  if (!user || user.role !== expectedRole || user.status !== "Aktif") return null;

  return {
    id: user.id,
    nama: user.nama,
    email: user.email,
    nis: user.nis,
    nik: user.nik,
    kelasReferensiId: user.kelasReferensiId,
    kelas: user.kelasReferensi?.label ?? null,
    jurusan: user.kelasReferensi?.jurusan?.nama ?? null,
    semester: user.semester,
    status: user.status,
    mataPelajaran: user.kelasGuruMapel.map((assignment) => assignment.mapel.nama).join(", "),
    roleId,
  };
}

/** Pengguna yang sedang login (atau null). Di-cache per request supaya layout + halaman tidak query dua kali. */
export const getSessionUser = cache(async () => {
  const store = await cookies();
  const payload = verifyToken(store.get(COOKIE)?.value);
  if (!payload) return null;
  return loadUser(payload.role, payload.sub);
});

export const getApiUser = getSessionUser;

export const homePathFor = (user) => `/dashboard/${user.roleId}/ringkasan`;
