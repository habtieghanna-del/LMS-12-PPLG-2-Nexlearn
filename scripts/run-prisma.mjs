import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import dotenv from "dotenv";
import mysql from "mysql2/promise";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: path.join(root, ".env.local"), quiet: true });
dotenv.config({ path: path.join(root, ".env"), quiet: true });

function databaseUrl() {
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

async function ensureLocalDatabase() {
  const host = process.env.DB_HOST || "127.0.0.1";
  if (!["127.0.0.1", "localhost", "::1"].includes(host)) {
    throw new Error("Database creation is restricted to a local MySQL host.");
  }

  const database = process.env.DB_NAME || "NexLearn";
  if (!/^[A-Za-z0-9_$-]+$/.test(database)) {
    throw new Error("DB_NAME contains unsupported characters.");
  }

  const connection = await mysql.createConnection({
    host,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
  });

  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await connection.end();
  }
}

const args = process.argv.slice(2);
if (args.length === 0) {
  throw new Error("Pass a Prisma CLI command, for example: migrate dev.");
}

process.env.DATABASE_URL = databaseUrl();

if (
  args[0] === "migrate" &&
  ["dev", "deploy"].includes(args[1]) &&
  ["127.0.0.1", "localhost", "::1"].includes(process.env.DB_HOST || "127.0.0.1")
) {
  await ensureLocalDatabase();
}

const prismaCli = path.join(root, "node_modules", "prisma", "build", "index.js");
const result = spawnSync(process.execPath, [prismaCli, ...args], {
  cwd: root,
  env: process.env,
  stdio: "inherit",
});

if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
