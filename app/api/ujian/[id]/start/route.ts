import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { mulaiUjian } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function POST(request, context) {
  const { id } = await context.params;
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Belum login" }, { status: 401 });
  const result = await mulaiUjian(user, id);
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result);
}
