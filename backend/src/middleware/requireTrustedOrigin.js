
export function requireTrustedOrigin(req, res, next) {
  const allowedOrigin = new URL(
    process.env.FRONTEND_URL || "http://localhost:5173"
  ).origin;

  const requestOrigin = req.get("Origin");

  if (!requestOrigin || requestOrigin !== allowedOrigin) {
    return res.status(403).json({
      success: false,
      message: "Request origin is not permitted.",
    });
  }

  next();
}
