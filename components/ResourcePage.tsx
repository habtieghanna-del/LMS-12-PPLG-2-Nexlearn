import { notFound } from "next/navigation";
import { requireRole } from "@/lib/get-auth";
import { getResource, listRows, loadRefOptions, serializeResource } from "@/lib/resources";
import ResourceManager from "@/components/ResourceManager";

/** Halaman daftar + CRUD untuk satu resource (Server Component). */
export default async function ResourcePage({
  roleId,
  resourceKey,
  variant = "table",
  locked,
  title,
  subtitle,
}: {
  roleId: string;
  resourceKey: string;
  variant?: string;
  locked?: Record<string, string>;
  title?: string;
  subtitle?: string;
}) {
  const allowedRoles =
    roleId === "guru"
      ? ["guru", "admin", "super-admin"]
      : roleId === "admin"
        ? ["admin", "super-admin"]
        : roleId;
  const user = await requireRole(allowedRoles);
  const res = getResource(resourceKey);
  if (!res || !res.roles.includes(user.roleId)) notFound();

  const [rows, refOptions] = await Promise.all([listRows(res, locked || {}, user), loadRefOptions(res)]);
  return (
    <ResourceManager
      resource={serializeResource(res)}
      initialRows={rows}
      refOptions={refOptions}
      variant={variant}
      locked={locked}
      title={title}
      subtitle={subtitle}
    />
  );
}
