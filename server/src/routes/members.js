import { Router } from "express";
import { listMembers, myMember, createMember, deleteMember } from "../controllers/membersController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, requireRole("admin"), listMembers);
router.get("/me", requireAuth, myMember);
router.post("/", requireAuth, requireRole("admin"), createMember);
router.delete("/:id", requireAuth, requireRole("admin"), deleteMember);

export default router;
