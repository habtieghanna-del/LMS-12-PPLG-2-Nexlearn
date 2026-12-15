import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/session";
import { toId } from "@/lib/resources";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request, context) {
  const params = await context.params; // Promise sejak Next 15
  const user = await getApiUser();
  if (!user) return NextResponse.json({ error: "Belum login" }, { status: 401 });

  const id = typeof params.id === "string" && params.id.length <= 191 ? params.id : null;
  if (!id) return NextResponse.json({ error: "File tidak ditemukan" }, { status: 404 });

  const f = await prisma.berkas.findUnique({ where: { id } });
  if (!f) return NextResponse.json({ error: "File tidak ditemukan" }, { status: 404 });

  if (!["admin", "super-admin"].includes(user.roleId)) {
    const ownUpload = f.uploaderId === user.id;
    const studentClassIds =
      user.roleId === "siswa"
        ? (await prisma.kelasSiswa.findMany({
            where: { siswaId: user.id },
            select: { kelasId: true },
          })).map(({ kelasId }) => kelasId)
        : [];
    const visibleMaterial = await prisma.materi.findFirst({
      where: {
        url: `/api/berkas/${id}`,
        ...(user.roleId === "guru" ? { creatorId: user.id } : {}),
        ...(user.roleId === "siswa"
          ? {
              OR: [
                { kelasTujuan: { some: { kelasId: { in: studentClassIds } } } },
                { siswaAccess: { some: { siswaId: user.id } } },
              ],
            }
          : {}),
      },
      select: { id: true },
    });
    const visibleTaskAttachment = await prisma.lampiranTugas.findFirst({
      where: {
        url: `/api/berkas/${id}`,
        ...(user.roleId === "guru" ? { tugas: { creatorId: user.id } } : {}),
        ...(user.roleId === "siswa"
          ? {
              tugas: {
                OR: [
                  { kelasTujuan: { some: { kelasId: { in: studentClassIds } } } },
                  { siswaAccess: { some: { siswaId: user.id } } },
                ],
              },
            }
          : {}),
      },
      select: { id: true },
    });
    const ownSubmissionAttachment =
      user.roleId === "siswa"
        ? await prisma.lampiranTugasSubmission.findFirst({
            where: { url: `/api/berkas/${id}`, submission: { siswaId: user.id } },
            select: { id: true },
          })
        : null;

    if (!["guru", "kepsek", "kurikulum", "siswa"].includes(user.roleId) ||
        (!ownUpload && !visibleMaterial && !visibleTaskAttachment && !ownSubmissionAttachment)) {
      return NextResponse.json({ error: "Tidak diizinkan" }, { status: 403 });
    }
  }

  const inline = f.mime === "application/pdf" || f.mime.startsWith("image/");
  const namaAman = encodeURIComponent(f.namaFile);
  return new NextResponse(new Uint8Array(f.data), {
    status: 200,
    headers: {
      "Content-Type": f.mime,
      "Content-Length": String(f.ukuran),
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${namaAman}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=0, must-revalidate",
    },
  });
}
