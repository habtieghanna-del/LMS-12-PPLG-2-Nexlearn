import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { getUjianDetail } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(request, context) {
  const params = await context.params; // Promise sejak Next 15
  const user = await getSessionUser();
  if (!user || !["admin", "super-admin", "kepsek", "kurikulum", "guru", "siswa"].includes(user.roleId)) {
    return NextResponse.json({ error: "Belum login" }, { status: 401 });
  }

  const detail = await getUjianDetail(user, params.id);
  if (!detail) {
    return NextResponse.json({ error: "Ujian tidak ditemukan" }, { status: 404 });
  }

  const { hasil, ...rest } = detail;
  return NextResponse.json(detail.sudahDikerjakan ? { ...rest, hasil } : rest);
}
