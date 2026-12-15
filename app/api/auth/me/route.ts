import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sesi tidak valid atau kedaluwarsa." }, { status: 401 });
  }
  return NextResponse.json({ name: user.nama, email: user.email, roleId: user.roleId });
}
