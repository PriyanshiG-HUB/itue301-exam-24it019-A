import { Router } from "express";
import {
  bookParcel,
  cancelParcel,
  listAllParcels,
  listMyParcels,
  updateParcelStatus
} from "../controllers/parcelController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { authGuard } from "../middleware/authGuard.js";
import { authorize } from "../middleware/authorize.js";
import { validateParcel } from "../middleware/validateParcel.js";

const router = Router();

router.post("/", authGuard, validateParcel, asyncHandler(bookParcel));
router.get("/", authGuard, authorize("agent"), asyncHandler(listAllParcels));
router.get("/my", authGuard, asyncHandler(listMyParcels));
router.patch("/:id/cancel", authGuard, asyncHandler(cancelParcel));
router.patch("/:id/status", authGuard, authorize("agent"), asyncHandler(updateParcelStatus));

export default router;
