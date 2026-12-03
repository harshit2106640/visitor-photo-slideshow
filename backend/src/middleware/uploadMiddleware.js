
import multer from "multer";

const MAX_FILE_SIZE = Number(
  process.env.MAX_FILE_SIZE || 10 * 1024 * 1024
);

const MAX_FILES = Number(
  process.env.MAX_FILES_PER_UPLOAD || 10
);

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: MAX_FILE_SIZE,
    files: MAX_FILES,
    fields: 2,
    parts: MAX_FILES + 2,
  },
});

export const uploadPhotos = upload.array("photos", MAX_FILES);

export function handleUploadError(err, req, res, next) {
  if (!err) {
    return next();
  }

  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        success: false,
        message: "Each photograph must be 10 MB or smaller.",
      });
    }

    if (err.code === "LIMIT_FILE_COUNT") {
      return res.status(400).json({
        success: false,
        message: "You can upload a maximum of 10 photographs at once.",
      });
    }

    return res.status(400).json({
      success: false,
      message: "The uploaded files could not be processed.",
    });
  }

  next(err);
}
