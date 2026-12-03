
import { findVisitorByToken } from "../services/visitorService.js";

export function requireVisitor(req, res, next) {
  try {
    const token = req.cookies?.visitor_token;

    const visitor = findVisitorByToken(token);

    if (!visitor) {
      return res.status(401).json({
        success: false,
        message: "Visitor authentication required.",
      });
    }

    // Make the authenticated visitor available to API controllers.
    req.visitor = visitor;

    next();
  } catch (error) {
    next(error);
  }
}
