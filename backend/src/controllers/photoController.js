
import { savePhotosForVisitor } from "../services/photoService.js";

export async function uploadVisitorPhotos(req, res, next) {
  try {
    // Public-display consent is mandatory.
    if (req.body.consentConfirmed !== "true") {
      return res.status(400).json({
        success: false,
        message: "Please provide consent before uploading photographs.",
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one photograph.",
      });
    }

    const photos = await savePhotosForVisitor(
      req.visitor.id,
      req.files
    );

    return res.status(201).json({
      success: true,
      message: `${photos.length} photograph(s) uploaded successfully.`,
      photos: photos.map((photo) => ({
        id: photo.id,
        originalFilename: photo.originalFilename,
        mimeType: photo.mimeType,
        width: photo.width,
        height: photo.height,
      })),
    });
  } catch (error) {
    next(error);
  }
}
