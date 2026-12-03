
import { Router } from "express";

import {
  registerVisitor,
  getCurrentVisitor,
} from "../controllers/visitorController.js";

import { requireVisitor } from "../middleware/visitorAuth.js";

const router = Router();

// Register a new visitor.
router.post("/register", registerVisitor);

// Retrieve the currently authenticated visitor.
router.get("/me", requireVisitor, getCurrentVisitor);

export default router;
