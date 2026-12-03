
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

let db;

export function initializeDatabase() {
  if (db) {
    return db;
  }

  const databasePath =
    process.env.DATABASE_PATH || "./data/visitor-slideshow.db";

  const absolutePath = path.resolve(databasePath);

  fs.mkdirSync(path.dirname(absolutePath), {
    recursive: true,
  });

  db = new Database(absolutePath);

  // Enable foreign key relationships.
  db.pragma("foreign_keys = ON");

  // Improve concurrent read/write behavior.
  db.pragma("journal_mode = WAL");

  // Create tables if they do not already exist.
  db.exec(`
    CREATE TABLE IF NOT EXISTS visitors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      visitor_token_hash TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      visitor_id INTEGER NOT NULL,
      stored_filename TEXT NOT NULL UNIQUE,
      original_filename TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      width INTEGER,
      height INTEGER,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      deleted_at TEXT,

      FOREIGN KEY (visitor_id)
        REFERENCES visitors(id)
        ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS consent_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      photo_id INTEGER NOT NULL,
      event_type TEXT NOT NULL
        CHECK (event_type IN ('granted', 'withdrawn')),
      policy_version TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

      FOREIGN KEY (photo_id)
        REFERENCES photos(id)
        ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_photos_visitor_id
      ON photos(visitor_id);

    CREATE INDEX IF NOT EXISTS idx_consent_photo_id
      ON consent_events(photo_id);
  `);

  console.log("SQLite database initialized successfully.");

  return db;
}

export function getDatabase() {
  if (!db) {
    throw new Error(
      "Database has not been initialized. Call initializeDatabase() first."
    );
  }

  return db;
}
