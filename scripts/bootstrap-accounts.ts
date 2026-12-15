import { randomBytes } from "node:crypto";
import dotenv from "dotenv";
import { Role } from "@prisma/client";
import { hashPassword } from "../lib/hash";

const accounts = [
  { nama: "Super Admin NexLearn", email: "superadmin@lms.sch.id", role: Role.SUPER_ADMIN },
  { nama: "Admin NexLearn", email: "admin@lms.sch.id", role: Role.ADMIN },
  { nama: "Kepala Sekolah", email: "kepsek@lms.sch.id", role: Role.KEPSEK },
  { nama: "Tim Kurikulum", email: "kurikulum@lms.sch.id", role: Role.KURIKULUM },
] as const;

function isLocalDatabase() {
  if (process.env.DATABASE_URL) {
    let url: URL;
    try {
      url = new URL(process.env.DATABASE_URL);
    } catch {
      throw new Error("DATABASE_URL tidak valid.");
    }
    return ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
  }
  return ["localhost", "127.0.0.1", "::1"].includes(process.env.DB_HOST || "127.0.0.1");
}

async function main() {
  dotenv.config({ path: ".env.local", quiet: true });
  dotenv.config({ path: ".env", quiet: true });

  const args = process.argv.slice(2);
  if (args.includes("--help")) {
    console.log("Usage: npm run db:bootstrap-accounts [-- --allow-remote] [--rotate-existing]");
    console.log("Creates the four predefined administrative accounts with random passwords.");
    console.log("--allow-remote      Allow account bootstrap on a non-local database.");
    console.log("--rotate-existing  Replace passwords for existing accounts with matching emails.");
    return;
  }
  if (args.some((arg) => !["--allow-remote", "--rotate-existing"].includes(arg))) {
    throw new Error("Opsi tidak dikenal. Jalankan dengan --help untuk melihat penggunaan.");
  }
  if (!isLocalDatabase() && !args.includes("--allow-remote")) {
    throw new Error("Bootstrap database remote memerlukan opsi --allow-remote.");
  }

  const rotateExisting = args.includes("--rotate-existing");
  const [{ prisma }] = await Promise.all([import("../lib/prisma")]);
  try {
    const credentials = accounts.map((account) => ({
      ...account,
      password: randomBytes(24).toString("base64url"),
    }));

    const results = await prisma.$transaction(async (tx) => {
      const existing = new Map<string, { id: string; role: Role }>();
      for (const account of credentials) {
        const user = await tx.user.findUnique({
          where: { email: account.email },
          select: { id: true, role: true },
        });
        if (user && user.role !== account.role) {
          throw new Error(`${account.email} sudah digunakan oleh akun dengan role berbeda; tidak ada perubahan yang dilakukan.`);
        }
        if (user) existing.set(account.email, user);
      }

      const output: { email: string; password: string; action: "created" | "rotated" | "skipped" }[] = [];
      for (const account of credentials) {
        const user = existing.get(account.email);
        if (user && !rotateExisting) {
          output.push({ email: account.email, password: "", action: "skipped" });
          continue;
        }
        if (user) {
          await tx.user.update({
            where: { id: user.id },
            data: { password: hashPassword(account.password) },
          });
          output.push({ email: account.email, password: account.password, action: "rotated" });
        } else {
          await tx.user.create({
            data: {
              nama: account.nama,
              email: account.email,
              password: hashPassword(account.password),
              role: account.role,
              passwordSementara: false,
            },
          });
          output.push({ email: account.email, password: account.password, action: "created" });
        }
      }
      return output;
    });

    console.log("\nKredensial akun NexLearn (simpan dengan aman; password tidak dapat ditampilkan lagi):");
    for (const result of results) {
      if (result.action === "skipped") {
        console.log(`SKIP    ${result.email} — akun sudah ada. Gunakan --rotate-existing untuk membuat password baru.`);
      } else {
        console.log(`${result.action === "created" ? "BUAT" : "ROTASI"}   ${result.email}  ${result.password}`);
      }
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("Bootstrap akun gagal.", error);
  process.exitCode = 1;
});
