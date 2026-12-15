// Central definition of every role available in the LMS login tabs.
export const ROLES = [
  { id: "admin", label: "Admin", defaultPath: "/dashboard/admin/ringkasan" },
  { id: "super-admin", label: "Super Admin", defaultPath: "/dashboard/super-admin/ringkasan" },
  { id: "kurikulum", label: "Kurikulum", defaultPath: "/dashboard/kurikulum/ringkasan" },
  { id: "kepsek", label: "Kepsek", defaultPath: "/dashboard/kepsek/ringkasan" },
  { id: "guru", label: "Guru", defaultPath: "/dashboard/guru/ringkasan" },
  { id: "siswa", label: "Siswa", defaultPath: "/dashboard/siswa/ringkasan" },
];

export const getRoleById = (id) => ROLES.find((role) => role.id === id);
