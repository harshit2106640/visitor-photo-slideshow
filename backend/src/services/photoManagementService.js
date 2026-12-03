import fs from "node:fs/promises";
import { getDatabase } from "../database/db.js";
import { getPhotoStoragePath } from "./photoRetrievalService.js";

function findOwnedPhoto(photoId, visitorId) {
  const db = getDatabase();

  return db.prepare(`
    SELECT id, stored_filename
    FROM photos
    WHERE id = ?
      AND visitor_id = ?
      AND deleted_at IS NULL
  `).get(photoId, visitorId);
}

export async function withdrawPhotoConsent(photoId, visitorId) {
  const db = getDatabase();
  const photo = findOwnedPhoto(photoId, visitorId);

  if (!photo) {
    const error = new Error("Photo not found.");
    error.statusCode = 404;
    throw error;
  }

  const transaction = db.transaction(() => {
    const latestConsent = db.prepare(`
      SELECT event_type
      FROM consent_events
      WHERE photo_id = ?
      ORDER BY id DESC
      LIMIT 1
    `).get(photoId);

    if (latestConsent?.event_type !== "withdrawn") {
      db.prepare(`
        INSERT INTO consent_events (photo_id, event_type, policy_version)
        VALUES (?, 'withdrawn', '1.0')
      `).run(photoId);
    }
  });

  transaction();

  return { id: photoId, consent: "withdrawn" };
}

export async function deleteVisitorPhoto(photoId, visitorId) {
  const db = getDatabase();
  const photo = findOwnedPhoto(photoId, visitorId);

  if (!photo) {
    const error = new Error("Photo not found.");
    error.statusCode = 404;
    throw error;
  }

  const transaction = db.transaction(() => {
    const latestConsent = db.prepare(`
      SELECT event_type
      FROM consent_events
      WHERE photo_id = ?
      ORDER BY id DESC
      LIMIT 1
    `).get(photoId);

    if (latestConsent?.event_type !== "withdrawn") {
      db.prepare(`
        INSERT INTO consent_events (photo_id, event_type, policy_version)
        VALUES (?, 'withdrawn', '1.0')
      `).run(photoId);
    }

    db.prepare(`
      UPDATE photos
      SET deleted_at = CURRENT_TIMESTAMP
      WHERE id = ? AND visitor_id = ?
    `).run(photoId, visitorId);
  });

  transaction();

  const filePath = getPhotoStoragePath(photo.stored_filename);

  try {
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }

  return { id: photoId, deleted: true };
}