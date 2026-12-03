
import crypto from "node:crypto";
import { getDatabase } from "../database/db.js";

const TOKEN_LENGTH = 32;

export function generateVisitorToken() {
  return crypto.randomBytes(TOKEN_LENGTH).toString("hex");
}

export function hashVisitorToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function createVisitor(name) {
  const db = getDatabase();

  const token = generateVisitorToken();
  const tokenHash = hashVisitorToken(token);

  const result = db.prepare(`
    INSERT INTO visitors (visitor_token_hash, name)
    VALUES (?, ?)
  `).run(tokenHash, name);

  return {
    id: Number(result.lastInsertRowid),
    name,
    token,
  };
}

export function findVisitorByToken(token) {
  if (!token || typeof token !== "string") {
    return null;
  }

  const db = getDatabase();
  const tokenHash = hashVisitorToken(token);

  return db.prepare(`
    SELECT id, name, created_at
    FROM visitors
    WHERE visitor_token_hash = ?
  `).get(tokenHash) || null;
}
