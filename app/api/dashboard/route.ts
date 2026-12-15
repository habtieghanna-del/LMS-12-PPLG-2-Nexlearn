import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { getDashboard } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const user = await getSessionUser();
  if (!user || user.roleId !== "siswa") {
    return NextResponse.json({ error: "Belum login" }, { status: 401 });
  }

  const d = await getDashboard(user);
  return NextResponse.json({
    siswa: {
      nama: user.nama,
      nis: user.nis,
      kelas: user.kelas,
      jurusan: user.jurusan,
      status: user.status,
      semester: user.semester,
    },
    ringkasan: {
      materiTersedia: d.materiTersedia,
      tugasAktif: d.tugasAktif,
      ujianTersedia: d.ujianTersedia,
      rataRataNilai: d.rataRataNilai,
    },
    tugasTerbaru: d.tugasTerbaru,
    ujian: d.ujian,
  });
}
