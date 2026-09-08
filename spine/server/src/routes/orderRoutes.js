import { Router } from "express";
import { checkout, listOrders } from "../controllers/orderController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);

router.get("/", listOrders);
router.post("/", checkout);

export default router;
