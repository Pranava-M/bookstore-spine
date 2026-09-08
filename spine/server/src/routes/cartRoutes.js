import { Router } from "express";
import { getCart, addToCart, updateCartItem, removeFromCart } from "../controllers/cartController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);

router.get("/", getCart);
router.post("/add", addToCart);
router.put("/:bookId", updateCartItem);
router.delete("/:bookId", removeFromCart);

export default router;
