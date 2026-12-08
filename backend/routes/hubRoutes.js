import { Router } from "express";
import { listHubs, toggleHub } from "../controllers/hubController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authGuard } from "../middleware/authGuard.js";
import { authorize } from "../middleware/authorize.js";

const router = Router();

router.get("/", asyncHandler(listHubs));
router.patch("/:id", authGuard, authorize("agent"), asyncHandler(toggleHub));

export default router;
