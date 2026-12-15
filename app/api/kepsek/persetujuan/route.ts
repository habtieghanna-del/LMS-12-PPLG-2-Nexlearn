import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const user = await getApiUser();
  if (!user) return NextResponse.json({ error: "Belum login" }, { status: 401 });
  if (user.roleId !== "kepsek") {
    return NextResponse.json({ error: "Tidak diizinkan" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id.trim() : "";
  if (!id) return NextResponse.json({ error: "Asesmen tidak valid." }, { status: 400 });

  const assessment = await prisma.asesmen.findUnique({
    where: { id },
    select: { id: true, publishedAt: true, status: true, _count: { select: { soal: true } } },
  });
  if (!assessment || assessment.status !== "PROSES" || assessment.publishedAt) {
    return NextResponse.json({ error: "Asesmen tidak lagi menunggu persetujuan." }, { status: 409 });
  }
  if (!assessment._count.soal) {
    return NextResponse.json({ error: "Tambahkan soal sebelum menerbitkan asesmen." }, { status: 409 });
  }

  const publishedAt = new Date();
  const result = await prisma.asesmen.updateMany({
    where: { id, status: "PROSES", publishedAt: null },
    data: { publishedAt },
  });
  if (!result.count) {
    return NextResponse.json({ error: "Asesmen sudah diproses oleh pengguna lain." }, { status: 409 });
  }
  return NextResponse.json({ id, publishedAt: publishedAt.toISOString() });
}
