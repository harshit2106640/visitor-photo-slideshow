
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import request from "supertest";
import sharp from "sharp";
import fsPromises from "node:fs/promises";

let app;
let temporaryDirectory;
let db;

before(async () => {
  // Use a separate temporary database for testing.
  temporaryDirectory = fs.mkdtempSync(
    path.join(os.tmpdir(), "visitor-slideshow-test-")
  );

  process.env.DATABASE_PATH = path.join(
    temporaryDirectory,
    "test.db"
  );

  process.env.FRONTEND_URL = "http://localhost:5174";

  const databaseModule = await import("../src/database/db.js");

  databaseModule.initializeDatabase();
  db = databaseModule.getDatabase();

  const appModule = await import("../src/app.js");
  app = appModule.default;
});

after(() => {
  if (db) {
    db.close();
  }

  if (temporaryDirectory) {
    fs.rmSync(temporaryDirectory, {
      recursive: true,
      force: true
    });
  }
});

test("Health endpoint returns success", async () => {
  const response = await request(app)
    .get("/api/health");

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
});

test("Visitor can register successfully", async () => {
  const response = await request(app)
    .post("/api/visitors/register")
    .send({ name: "Test Visitor" });

  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  assert.equal(response.body.visitor.name, "Test Visitor");
  assert.ok(response.headers["set-cookie"]);
});

test("Visitor name cannot be empty", async () => {
  const response = await request(app)
    .post("/api/visitors/register")
    .send({ name: "   " });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("Visitor can access their account using the session cookie", async () => {
  const agent = request.agent(app);

  const registration = await agent
    .post("/api/visitors/register")
    .send({ name: "Session Test" });

  assert.equal(registration.status, 201);

  const response = await agent
    .get("/api/visitors/me");

  assert.equal(response.status, 200);
  assert.equal(response.body.visitor.name, "Session Test");
});

test("Private photo collection requires authentication", async () => {
  const response = await request(app)
    .get("/api/photos/mine");

  assert.equal(response.status, 401);
});



test("Photo upload requires consent confirmation", async () => {
  const agent = request.agent(app);

  await agent
    .post("/api/visitors/register")
    .send({ name: "Consent Test" });

  const imageBuffer = await sharp({
    create: {
      width: 100,
      height: 100,
      channels: 3,
      background: "#2563eb"
    }
  }).png().toBuffer();

  const response = await agent
    .post("/api/photos")
    .set("Origin", "http://localhost:5174")
    .attach("photos", imageBuffer, "test.png");

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("Photo upload rejects unsupported file types", async () => {
  const agent = request.agent(app);

  await agent
    .post("/api/visitors/register")
    .send({ name: "Invalid File Test" });

  const invalidBuffer = Buffer.from("This is not an image.");

  const response = await agent
    .post("/api/photos")
    .set("Origin", "http://localhost:5174")
    .field("consentConfirmed", "true")
    .attach("photos", invalidBuffer, "invalid.txt");

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("Visitor can upload a valid PNG photograph", async () => {
  const agent = request.agent(app);

  await agent
    .post("/api/visitors/register")
    .send({ name: "Photo Upload Test" });

  const imageBuffer = await sharp({
    create: {
      width: 300,
      height: 200,
      channels: 3,
      background: "#2563eb"
    }
  }).png().toBuffer();

  const response = await agent
    .post("/api/photos")
    .set("Origin", "http://localhost:5174")
    .field("consentConfirmed", "true")
    .attach("photos", imageBuffer, "valid-test.png");

  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);

  const savedPhoto = db.prepare(`
    SELECT id, stored_filename, mime_type
    FROM photos
    WHERE original_filename = ?
  `).get("valid-test.png");

  assert.ok(savedPhoto);
  assert.equal(savedPhoto.mime_type, "image/webp");

  // Remove the test image from storage.
  await fsPromises.unlink(
    path.join(
      process.cwd(),
      "uploads",
      savedPhoto.stored_filename
    )
  );
});




test("Visitor can withdraw consent and delete their photo", async () => {
  const agent = request.agent(app);

  // Register a visitor.
  const registration = await agent
    .post("/api/visitors/register")
    .send({ name: "Consent Management Test" });

  assert.equal(registration.status, 201);

  const visitorId = registration.body.visitor.id;

  // Generate a test photograph.
  const imageBuffer = await sharp({
    create: {
      width: 200,
      height: 150,
      channels: 3,
      background: "#2563eb"
    }
  }).png().toBuffer();

  // Upload the photograph with consent.
  const upload = await agent
    .post("/api/photos")
    .set("Origin", "http://localhost:5174")
    .field("consentConfirmed", "true")
    .attach("photos", imageBuffer, "consent-test.png");

  assert.equal(upload.status, 201);

  // Find the uploaded photograph.
  const photo = db.prepare(`
    SELECT id, stored_filename
    FROM photos
    WHERE visitor_id = ?
      AND original_filename = ?
  `).get(visitorId, "consent-test.png");

  assert.ok(photo);

  const filePath = path.join(
    process.cwd(),
    "uploads",
    photo.stored_filename
  );

  assert.equal(fs.existsSync(filePath), true);

  // Withdraw public display consent.
  const withdrawal = await agent
    .post(`/api/photos/${photo.id}/withdraw-consent`)
    .set("Origin", "http://localhost:5174");

  assert.equal(withdrawal.status, 200);

  const consent = db.prepare(`
    SELECT event_type
    FROM consent_events
    WHERE photo_id = ?
    ORDER BY id DESC
    LIMIT 1
  `).get(photo.id);

  assert.equal(consent.event_type, "withdrawn");

  // Confirm the photo is no longer publicly available.
  const publicPhotos = await request(app)
    .get("/api/photos/public");

  assert.equal(publicPhotos.status, 200);

  assert.equal(
    publicPhotos.body.photos.some(
      (item) => item.id === photo.id
    ),
    false
  );

  // Delete the photograph.
  const deletion = await agent
    .delete(`/api/photos/${photo.id}`)
    .set("Origin", "http://localhost:5174");

  assert.equal(deletion.status, 200);

  // Confirm the photo record is soft-deleted.
  const deletedPhoto = db.prepare(`
    SELECT deleted_at
    FROM photos
    WHERE id = ?
  `).get(photo.id);

  assert.ok(deletedPhoto.deleted_at);

  // Confirm the stored image file is removed.
  assert.equal(fs.existsSync(filePath), false);

  // Confirm the visitor's active collection no longer contains it.
  const privatePhotos = await agent
    .get("/api/photos/mine");

  assert.equal(privatePhotos.status, 200);

  assert.equal(
    privatePhotos.body.photos.some(
      (item) => item.id === photo.id
    ),
    false
  );
});
