import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function PUT(request) {
  const user = await getApiUser();
  if (!user) return NextResponse.json({ error: "Belum login" }, { status: 401 });

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Data profil tidak valid." }, { status: 400 });
  }
  const nama = typeof body.nama === "string" ? body.nama.trim() : "";
  const deskripsi = typeof body.deskripsi === "string" ? body.deskripsi.trim() : "";
  if (nama.length < 2 || nama.length > 100) {
    return NextResponse.json({ error: "Nama harus berisi 2 sampai 100 karakter." }, { status: 400 });
  }
  if (deskripsi.length > 1000) {
    return NextResponse.json({ error: "Deskripsi maksimal 1000 karakter." }, { status: 400 });
  }

  const profile = await prisma.user.update({
    where: { id: user.id },
    data: { nama, deskripsi: deskripsi || null },
    select: { nama: true, email: true, deskripsi: true },
  });
  return NextResponse.json(profile);
}
