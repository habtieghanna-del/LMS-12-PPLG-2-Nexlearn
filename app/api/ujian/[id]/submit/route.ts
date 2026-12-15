import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { kumpulkanUjian, simpanDraftUjian } from "@/lib/queries";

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
    return NextResponse.json({ error: "Jawaban tidak valid." }, { status: 400 });
  }
  const result = await kumpulkanUjian(user, params.id, body.jawaban || {});
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json(result);
}

export async function PUT(request, context) {
  const params = await context.params;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Belum login" }, { status: 401 });
  if (!["siswa", "admin", "super-admin"].includes(user.roleId)) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body) || !("jawaban" in body)) {
    return NextResponse.json({ error: "Jawaban tidak valid." }, { status: 400 });
  }
  const result = await simpanDraftUjian(user, params.id, body.jawaban);
  if ("error" in result) return NextResponse.json(result, { status: result.status });
  return NextResponse.json(result);
}
