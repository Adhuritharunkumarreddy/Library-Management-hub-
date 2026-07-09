import { Router } from "express";
import {
  listCheckouts,
  myCheckouts,
  createCheckout,
  returnCheckout,
} from "../controllers/checkoutsController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, requireRole("admin"), listCheckouts);
router.get("/mine", requireAuth, myCheckouts);
router.post("/", requireAuth, createCheckout);
router.post("/:id/return", requireAuth, returnCheckout);

export default router;
