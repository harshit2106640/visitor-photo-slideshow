
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";
import { fileTypeFromBuffer } from "file-type";

import { getDatabase } from "../database/db.js";

const MAX_PHOTOS_PER_VISITOR = 100;
const MAX_IMAGE_PIXELS = 40_000_000;
const POLICY_VERSION = "1.0";

const ALLOWED_FILE_EXTENSIONS = new Set([
  "jpg",
  "jpeg",
  "png",
  "webp"
]);

const ALLOWED_SHARP_FORMATS = new Set([
  "jpeg",
  "png",
  "webp"
]);

const UPLOAD_DIRECTORY = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../uploads"
);

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function sanitizeOriginalFilename(filename) {
  return path
    .basename(filename || "photo")
    .replace(/[^\w.-]/g, "_")
    .slice(0, 200);
}


async function processImage(file) {
  const detectedType = await fileTypeFromBuffer(file.buffer);

  if (
    !detectedType ||
    !ALLOWED_FILE_EXTENSIONS.has(detectedType.ext)
  ) {
    throw createHttpError(
      "Unsupported image format. Upload JPEG, PNG, or WebP.",
      400
    );
  }

  const metadata = await sharp(file.buffer, {
    failOn: "error",
    limitInputPixels: MAX_IMAGE_PIXELS
  }).metadata();

  if (!ALLOWED_SHARP_FORMATS.has(metadata.format)) {
    throw createHttpError(
      "Unsupported image format. Upload JPEG, PNG, or WebP.",
      400
    );
  }

  const expectedFormat =
    detectedType.mime === "image/jpeg"
      ? "jpeg"
      : detectedType.ext;

  if (metadata.format !== expectedFormat) {
    throw createHttpError(
      "The image contents do not match the detected file type.",
      400
    );
  }

  // Resize, correct image orientation and convert to WebP.
  const { data, info } = await sharp(file.buffer, {
    failOn: "error",
    limitInputPixels: MAX_IMAGE_PIXELS
  })
    .rotate()
    .resize({
      width: 1920,
      height: 1080,
      fit: "inside",
      withoutEnlargement: true
    })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });

  // Return the processed image and its details.
  return {
    buffer: data,
    originalFilename: path.basename(file.originalname || "photo"),
    mimeType: "image/webp",
    width: info.width,
    height: info.height
  };
}


export async function savePhotosForVisitor(visitorId, files) {
  if (!files || files.length === 0) {
    throw createHttpError("Please select at least one photograph.", 400);
  }

  const db = getDatabase();

  const existingCount = db.prepare(`
    SELECT COUNT(*) AS total
    FROM photos
    WHERE visitor_id = ? AND deleted_at IS NULL
  `).get(visitorId).total;

  if (existingCount + files.length > MAX_PHOTOS_PER_VISITOR) {
    throw createHttpError(
      `You can store a maximum of ${MAX_PHOTOS_PER_VISITOR} photographs.`,
      400
    );
  }

  await fs.mkdir(UPLOAD_DIRECTORY, { recursive: true });

  // Validate and process every image before saving any permanent records.
  const processedPhotos = [];

  for (const file of files) {
    processedPhotos.push(await processImage(file));
  }

  const savedFiles = [];

  try {
    const records = processedPhotos.map((photo) => ({
      ...photo,
      storedFilename: `${crypto.randomUUID()}.webp`,
    }));

    // Save processed files using generated names.
    for (const record of records) {
      const filePath = path.join(
        UPLOAD_DIRECTORY,
        record.storedFilename
      );

      await fs.writeFile(filePath, record.buffer, {
        flag: "wx",
      });

      savedFiles.push(filePath);
    }

    // Recheck the visitor limit inside the database transaction.
    const insertRecords = db.transaction(() => {
      const currentCount = db.prepare(`
        SELECT COUNT(*) AS total
        FROM photos
        WHERE visitor_id = ? AND deleted_at IS NULL
      `).get(visitorId).total;

      if (currentCount + records.length > MAX_PHOTOS_PER_VISITOR) {
        throw createHttpError(
          "Your photograph limit has been reached.",
          400
        );
      }

      const insertPhoto = db.prepare(`
        INSERT INTO photos (
          visitor_id,
          stored_filename,
          original_filename,
          mime_type,
          size_bytes,
          width,
          height
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      const insertConsent = db.prepare(`
        INSERT INTO consent_events (
          photo_id,
          event_type,
          policy_version
        )
        VALUES (?, 'granted', ?)
      `);

      const results = [];

      for (const record of records) {
        const result = insertPhoto.run(
          visitorId,
          record.storedFilename,
          record.originalFilename,
          record.mimeType,
          record.buffer.length,
          record.width,
          record.height
        );

        const photoId = Number(result.lastInsertRowid);

        insertConsent.run(photoId, POLICY_VERSION);

        results.push({
          id: photoId,
          filename: record.storedFilename,
          originalFilename: record.originalFilename,
          mimeType: record.mimeType,
          width: record.width,
          height: record.height,
        });
      }

      return results;
    });

    return insertRecords();
  } catch (error) {
    // Remove files if saving or database insertion fails.
    await Promise.all(
      savedFiles.map((filePath) =>
        fs.unlink(filePath).catch(() => {})
      )
    );

    throw error;
  }
}
