
import path from "node:path";
import { fileURLToPath } from "node:url";

import { getDatabase } from "../database/db.js";

const UPLOAD_DIRECTORY = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../uploads"
);

// Retrieve photos belonging to one authenticated visitor.
export function getVisitorPhotos(visitorId) {
  const db = getDatabase();

  return db.prepare(`
    SELECT
      p.id,
      p.original_filename,
      p.mime_type,
      p.size_bytes,
      p.width,
      p.height,
      p.created_at,
      (
        SELECT ce.event_type
        FROM consent_events ce
        WHERE ce.photo_id = p.id
        ORDER BY ce.id DESC
        LIMIT 1
      ) AS consent_status
    FROM photos p
    WHERE p.visitor_id = ?
      AND p.deleted_at IS NULL
    ORDER BY p.created_at DESC
  `).all(visitorId);
}

// Retrieve photos approved for the public slideshow.
export function getPublicPhotos() {
  const db = getDatabase();

  return db.prepare(`
    SELECT
      p.id,
      p.original_filename,
      p.mime_type,
      p.width,
      p.height,
      p.created_at
    FROM photos p
    WHERE p.deleted_at IS NULL
      AND (
        SELECT ce.event_type
        FROM consent_events ce
        WHERE ce.photo_id = p.id
        ORDER BY ce.id DESC
        LIMIT 1
      ) = 'granted'
    ORDER BY p.created_at DESC
  `).all();
}

// Find the actual stored filename for a photo.
export function getPhotoFileForVisitor(photoId, visitorId) {
  const db = getDatabase();

  return db.prepare(`
    SELECT stored_filename
    FROM photos
    WHERE id = ?
      AND visitor_id = ?
      AND deleted_at IS NULL
  `).get(photoId, visitorId) || null;
}

// Find a photograph only if it has active public consent.
export function getPublicPhotoFile(photoId) {
  const db = getDatabase();

  return db.prepare(`
    SELECT p.stored_filename
    FROM photos p
    WHERE p.id = ?
      AND p.deleted_at IS NULL
      AND (
        SELECT ce.event_type
        FROM consent_events ce
        WHERE ce.photo_id = p.id
        ORDER BY ce.id DESC
        LIMIT 1
      ) = 'granted'
  `).get(photoId) || null;
}

export function getPhotoStoragePath(filename) {
  // Stored filenames are generated UUIDs with a WebP extension.
  if (!/^[0-9a-f-]{36}\.webp$/i.test(filename)) {
    return null;
  }

  return path.join(UPLOAD_DIRECTORY, filename);
}
