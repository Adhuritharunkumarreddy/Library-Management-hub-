import { Router } from "express";
import { listBooks, createBook, updateBook, deleteBook } from "../controllers/booksController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, listBooks);
router.post("/", requireAuth, requireRole("admin"), createBook);
router.put("/:id", requireAuth, requireRole("admin"), updateBook);
router.delete("/:id", requireAuth, requireRole("admin"), deleteBook);

export default router;
