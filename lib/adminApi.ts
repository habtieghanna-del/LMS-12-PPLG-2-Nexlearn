import { NextResponse } from "next/server";
import { getApiUser } from "./session";
import { getResource } from "./resources";

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

/** Pastikan pengguna adalah staff yang berhak atas resource ini (admin / guru). */
export async function authorizeResource(key: string) {
  const user = await getApiUser();
  if (!user) return { response: json({ error: "Belum login" }, 401) };
  const res = getResource(key);
  if (!res) return { response: json({ error: "Data tidak ditemukan" }, 404) };
  if (!res.roles.includes(user.roleId)) return { response: json({ error: "Tidak diizinkan" }, 403) };
  return { user, res };
}

export function handleError(err: unknown) {
  if (typeof err === "object" && err !== null && "code" in err && err.code === "P2002") {
    return json({ error: "Data sudah ada (email / NIS / nama kelas tidak boleh sama)." }, 409);
  }
  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err.code === "P2003" || err.code === "P2014")
  ) {
    return json({ error: "Data masih dipakai oleh data lain, tidak bisa dihapus." }, 409);
  }
  console.error(err);
  return json({ error: "Terjadi kesalahan di server." }, 500);
}
