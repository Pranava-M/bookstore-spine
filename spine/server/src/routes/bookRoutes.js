import { Router } from "express";
import {
  listBooks,
  getFeatured,
  getGenres,
  getBook,
  addReview,
} from "../controllers/bookController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", listBooks);
router.get("/featured", getFeatured);
router.get("/genres", getGenres);
router.get("/:id", getBook);
router.post("/:id/reviews", requireAuth, addReview);

export default router;
