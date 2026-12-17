
import express from "express";

import {
  createCoupon,
  getActiveCoupons,
  getAllCoupons,
  validateCoupon,
  updateCoupon,
  deleteCoupon,
} from "../controllers/couponController.js";

import { protect } from "../middleware/authMiddleware.js";
import { admin } from "../middleware/adminMiddleware.js";

const router = express.Router();

// Public routes
router.get("/active", getActiveCoupons);

// Customer coupon validation
router.post("/validate", protect, validateCoupon);

// Admin routes
router.get("/", protect, admin, getAllCoupons);
router.post("/", protect, admin, createCoupon);
router.put("/:id", protect, admin, updateCoupon);
router.delete("/:id", protect, admin, deleteCoupon);

export default router;
