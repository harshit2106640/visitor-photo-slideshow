
import { Router } from "express";

import { requireVisitor } from "../middleware/visitorAuth.js";
import { requireTrustedOrigin } from "../middleware/requireTrustedOrigin.js";

import {
  uploadPhotos,
  handleUploadError,
} from "../middleware/uploadMiddleware.js";

import {
  uploadVisitorPhotos,
} from "../controllers/photoController.js";

import {
  getMyPhotos,
  getSlideshowPhotos,
  serveMyPhoto,
  servePublicPhoto,
} from "../controllers/photoRetrievalController.js";

import {
  withdrawConsent,
  deletePhoto
} from "../controllers/photoManagementController.js";

const router = Router();

// Upload photographs.
router.post(
  "/",
  requireVisitor,
  requireTrustedOrigin,
  uploadPhotos,
  handleUploadError,
  uploadVisitorPhotos
);

// Retrieve authenticated visitor's photographs.
router.get(
  "/mine",
  requireVisitor,
  getMyPhotos
);

// Retrieve public slideshow photographs.
router.get(
  "/public",
  getSlideshowPhotos
);

// Retrieve an individual visitor-owned photograph.
router.get(
  "/:id/image",
  requireVisitor,
  serveMyPhoto
);

// Retrieve an individual publicly approved photograph.
router.get(
  "/public/:id/image",
  servePublicPhoto
);

router.post(
  "/:id/withdraw-consent",
  requireVisitor,
  requireTrustedOrigin,
  withdrawConsent
);

router.delete(
  "/:id",
  requireVisitor,
  requireTrustedOrigin,
  deletePhoto
);

export default router;
