import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/session";
import { gradeExamEssay } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function PUT(request, context) {
  const { id } = await context.params;
  const user = await getApiUser();
  if (!user) return NextResponse.json({ error: "Belum login" }, { status: 401 });
  if (!["guru", "admin", "super-admin"].includes(user.roleId)) {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Data nilai tidak valid." }, { status: 400 });
  }
  const result = await gradeExamEssay(user, id, body.answerId, body.nilai);
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result);
}
