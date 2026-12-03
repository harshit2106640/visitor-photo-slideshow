import {
  withdrawPhotoConsent,
  deleteVisitorPhoto
} from "../services/photoManagementService.js";

export async function withdrawConsent(req, res, next) {
  try {
    const photoId = Number(req.params.id);

    if (!Number.isSafeInteger(photoId) || photoId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid photo ID."
      });
    }

    const result = await withdrawPhotoConsent(photoId, req.visitor.id);

    res.status(200).json({
      success: true,
      message: "Photo consent withdrawn successfully.",
      photo: result
    });
  } catch (error) {
    next(error);
  }
}

export async function deletePhoto(req, res, next) {
  try {
    const photoId = Number(req.params.id);

    if (!Number.isSafeInteger(photoId) || photoId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid photo ID."
      });
    }

    const result = await deleteVisitorPhoto(photoId, req.visitor.id);

    res.status(200).json({
      success: true,
      message: "Photo deleted successfully.",
      photo: result
    });
  } catch (error) {
    next(error);
  }
}