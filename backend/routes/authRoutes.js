
import express from "express";

import {
  registerUser,
  loginUser,
  getMe,
  getCustomerStats,
  getAllCustomers,
  getCustomerDetails
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";
import { admin } from "../middleware/adminMiddleware.js";

const router = express.Router();

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected routes
router.get("/me", protect, getMe);

// Admin-only customer routes
router.get("/customer-stats", protect, admin, getCustomerStats);
router.get("/customers", protect, admin, getAllCustomers);
router.get("/customers/:id", protect, admin, getCustomerDetails);

export default router;
