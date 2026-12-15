export function getDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;

  const host = process.env.DB_HOST || "127.0.0.1";
  const port = Number(process.env.DB_PORT || 3306);
  const user = encodeURIComponent(process.env.DB_USER || "root");
  const password = process.env.DB_PASSWORD
    ? `:${encodeURIComponent(process.env.DB_PASSWORD)}`
    : "";
  const database = encodeURIComponent(process.env.DB_NAME || "NexLearn");
  const ssl = process.env.DB_SSL === "true" ? "?sslaccept=strict" : "";

  return `mysql://${user}${password}@${host}:${port}/${database}${ssl}`;
}
