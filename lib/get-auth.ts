import { redirect } from "next/navigation";
import { getSessionUser } from "./session";

// Server-only helper — dipanggil dari layout.jsx / page.jsx (Server Component)
// untuk memastikan pengguna sudah login DAN punya role yang sesuai.
// Dicek di server (bukan di browser), langsung ke database.
export async function requireRole(roleId: string | string[]) {
  const user = await getSessionUser();
  const allowed = Array.isArray(roleId) ? roleId : [roleId];
  if (!user) {
    redirect(`/login?from=${encodeURIComponent(`/dashboard/${allowed[0]}`)}`);
  }
  if (!allowed.includes(user.roleId)) {
    redirect(`/dashboard/${user.roleId}/ringkasan`);
  }
  return user;
}

export { getSessionUser };
