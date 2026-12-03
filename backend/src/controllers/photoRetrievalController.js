
import fs from "node:fs";

import {
  getVisitorPhotos,
  getPublicPhotos,
  getPhotoFileForVisitor,
  getPublicPhotoFile,
  getPhotoStoragePath,
} from "../services/photoRetrievalService.js";

// Return the authenticated visitor's photographs.
export function getMyPhotos(req, res) {
  const photos = getVisitorPhotos(req.visitor.id);

  return res.status(200).json({
    success: true,
    total: photos.length,
    photos: photos.map((photo) => ({
      ...photo,
      imageUrl: `/api/photos/${photo.id}/image`,
    })),
  });
}

// Return photographs approved for public display.
export function getSlideshowPhotos(req, res) {
  const photos = getPublicPhotos();

  return res.status(200).json({
    success: true,
    total: photos.length,
    photos: photos.map((photo) => ({
      ...photo,
      imageUrl: `/api/photos/public/${photo.id}/image`,
    })),
  });
}

// Serve a photograph belonging to the authenticated visitor.
export function serveMyPhoto(req, res, next) {
  const photo = getPhotoFileForVisitor(
    Number(req.params.id),
    req.visitor.id
  );

  if (!photo) {
    return res.status(404).json({
      success: false,
      message: "Photograph not found.",
    });
  }

  sendStoredImage(photo.stored_filename, res, next);
}

// Serve a photograph only when public consent is active.
export function servePublicPhoto(req, res, next) {
  const photo = getPublicPhotoFile(Number(req.params.id));

  if (!photo) {
    return res.status(404).json({
      success: false,
      message: "Public photograph not found.",
    });
  }

  sendStoredImage(photo.stored_filename, res, next);
}

function sendStoredImage(filename, res, next) {
  const imagePath = getPhotoStoragePath(filename);

  if (!imagePath) {
    return res.status(404).json({
      success: false,
      message: "Photograph not found.",
    });
  }

  fs.access(imagePath, fs.constants.R_OK, (error) => {
    if (error) {
      return res.status(404).json({
        success: false,
        message: "Photograph file is unavailable.",
      });
    }

    res.setHeader("Cache-Control", "no-store");
    res.type("image/webp");

    res.sendFile(imagePath, (sendError) => {
      if (sendError && !res.headersSent) {
        next(sendError);
      }
    });
  });
}
