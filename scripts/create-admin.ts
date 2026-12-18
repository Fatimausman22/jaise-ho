import crypto from "node:crypto";
import { getDb, normalizeRow } from "../src/lib/db/client";
import { hashPassword } from "../src/lib/auth/password";

/**
 * Securely creates or updates an admin account from environment variables
 * or CLI arguments. Never hard-codes admin credentials in source control.
 *
 * Usage:
 *   $env:ADMIN_SEED_EMAIL="admin@jaiseho.pk"
 *   $env:ADMIN_SEED_PASSWORD="StrongPassword123!"
 *   npm run admin:create
 */
function main() {
  const email = (process.env.ADMIN_SEED_EMAIL || process.argv[2] || "").trim().toLowerCase();
  const password = process.env.ADMIN_SEED_PASSWORD || process.argv[3] || "";
  const fullName = process.env.ADMIN_SEED_NAME || process.argv[4] || "Jaise Ho Admin";

  if (!email || !email.includes("@")) {
    console.error("Error: Provide ADMIN_SEED_EMAIL env var or pass email as first argument.");
    process.exit(1);
  }
  if (password.length < 10) {
    console.error("Error: Admin password must be at least 10 characters long.");
    process.exit(1);
  }

  const db = getDb();
  const existing = normalizeRow<{ id: string }>(
    db.prepare(`SELECT id FROM profiles WHERE email = ?`).get(email)
  );
  const hash = hashPassword(password);

  if (existing) {
    db.prepare(
      `UPDATE profiles SET password_hash = ?, full_name = ?, role = 'admin', updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?`
    ).run(hash, fullName, existing.id);
    console.log(`Updated existing admin account: ${email}`);
  } else {
    db.prepare(
      `INSERT INTO profiles (id, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, 'admin')`
    ).run(crypto.randomUUID(), email, hash, fullName);
    console.log(`Created new admin account: ${email}`);
  }
}

main();
