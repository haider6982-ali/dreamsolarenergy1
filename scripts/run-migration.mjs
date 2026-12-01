#!/usr/bin/env node
/**
 * run-migration.mjs
 * Executes supabase-schema.sql via the Supabase Management API.
 * Requires SUPABASE_ACCESS_TOKEN (personal access token from supabase.com/dashboard/account/tokens)
 * OR falls back to running via psql if DATABASE_URL is set.
 *
 * Usage:
 *   node scripts/run-migration.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import https from "https";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
dotenv.config({ path: path.join(ROOT, ".env.local") });

const PROJECT_REF  = "zvcfehnevpxcnkplbhts";
const ACCESS_TOKEN = process.env.SUPABASE_ACCESS_TOKEN;
const DB_URL       = process.env.DATABASE_URL || process.env.SUPABASE_DB_URL;
const SQL_FILE     = path.join(__dirname, "supabase-schema.sql");
const sql          = fs.readFileSync(SQL_FILE, "utf8");

function post(hostname, path, headers, body) {
  return new Promise((resolve, reject) => {
    const buf = Buffer.from(body);
    const req = https.request(
      { hostname, path, method: "POST", headers: { ...headers, "Content-Length": buf.length } },
      (res) => {
        let data = "";
        res.on("data", (d) => (data += d));
        res.on("end", () => resolve({ status: res.statusCode, body: data }));
      }
    );
    req.on("error", reject);
    req.write(buf);
    req.end();
  });
}

async function runViaManagementAPI() {
  console.log("🔑  Using Supabase Management API (personal access token)...\n");
  const r = await post(
    "api.supabase.com",
    `/v1/projects/${PROJECT_REF}/database/query`,
    {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${ACCESS_TOKEN}`,
    },
    JSON.stringify({ query: sql })
  );
  console.log(`HTTP ${r.status}`);
  if (r.status === 200 || r.status === 201) {
    console.log("✅  Migration ran successfully via Management API!");
    return true;
  }
  console.log("Body:", r.body.slice(0, 300));
  return false;
}

async function runViaPsql() {
  console.log("🐘  Trying psql direct connection...\n");
  const { execSync } = await import("child_process");
  try {
    execSync(`psql "${DB_URL}" -f "${SQL_FILE}"`, { stdio: "inherit" });
    console.log("\n✅  Migration ran successfully via psql!");
    return true;
  } catch (e) {
    console.error("psql failed:", e.message);
    return false;
  }
}

async function main() {
  console.log("=" .repeat(60));
  console.log("  Dream Solar – Run SQL Migration");
  console.log("=" .repeat(60));
  console.log(`  File: ${path.relative(ROOT, SQL_FILE)}`);
  console.log(`  Size: ${sql.length} chars\n`);

  if (ACCESS_TOKEN) {
    const ok = await runViaManagementAPI();
    if (ok) return;
  }

  if (DB_URL) {
    const ok = await runViaPsql();
    if (ok) return;
  }

  // Neither method available — print instructions
  console.log("\n" + "⚠️ ".repeat(30));
  console.log("\n  MANUAL STEP REQUIRED\n");
  console.log("  The SQL migration must be run manually in the Supabase SQL Editor.");
  console.log("  The file contents are printed below — copy and paste into:\n");
  console.log("  https://supabase.com/dashboard/project/zvcfehnevpxcnkplbhts/sql/new\n");
  console.log("=" .repeat(60));
  console.log(sql);
  console.log("=" .repeat(60));
}

main().catch((e) => { console.error("Fatal:", e); process.exit(1); });
