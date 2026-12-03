
import { z } from "zod";

import {
  createVisitor,
  findVisitorByToken,
} from "../services/visitorService.js";

const visitorSchema = z.object({
  name: z.string()
    .trim()
    .min(1, "Please enter your name.")
    .max(80, "Name must not exceed 80 characters."),
});

const COOKIE_NAME = "visitor_token";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 365 * 24 * 60 * 60 * 1000,
  path: "/",
};

export function registerVisitor(req, res, next) {
  try {
    // If this browser already belongs to a visitor,
    // return that visitor rather than creating duplicates.
    const existingToken = req.cookies?.[COOKIE_NAME];

    const existingVisitor = findVisitorByToken(existingToken);

    if (existingVisitor) {
      return res.status(200).json({
        success: true,
        returningVisitor: true,
        message: `Welcome back, ${existingVisitor.name}!`,
        visitor: existingVisitor,
      });
    }

    const validation = visitorSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: validation.error.issues[0].message,
      });
    }

    const { name } = validation.data;

    const visitor = createVisitor(name);

    // The raw token is sent only through an HTTP-only cookie.
    res.cookie(COOKIE_NAME, visitor.token, cookieOptions);

    return res.status(201).json({
      success: true,
      returningVisitor: false,
      message: `Welcome, ${visitor.name}!`,
      visitor: {
        id: visitor.id,
        name: visitor.name,
      },
    });
  } catch (error) {
    next(error);
  }
}

export function getCurrentVisitor(req, res) {
  return res.status(200).json({
    success: true,
    returningVisitor: true,
    visitor: req.visitor,
  });
}
