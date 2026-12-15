import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { kumpulkanTugas } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function POST(request, context) {
  const params = await context.params; // Promise sejak Next 15
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Belum login" }, { status: 401 });
  }
  if (!["siswa", "admin", "super-admin"].includes(user.roleId)) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Data pengumpulan tidak valid." }, { status: 400 });
  }
  const result = await kumpulkanTugas(user, params.id, body.isiJawaban || "", body.berkasId);
  if ("error" in result && typeof result.status === "number") {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json(result);
}
