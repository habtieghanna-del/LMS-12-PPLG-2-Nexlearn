import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { getMateri } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const user = await getSessionUser();
  if (!user || !["admin", "super-admin", "kepsek", "kurikulum", "guru", "siswa"].includes(user.roleId)) {
    return NextResponse.json({ error: "Belum login" }, { status: 401 });
  }
  return NextResponse.json(await getMateri(user));
}
