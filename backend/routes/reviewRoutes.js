
import express from "express";

import {
  createReview,
  getProductReviews,
  deleteReview,
  updateReview,
} from "../controllers/reviewController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// View product reviews
router.get("/:productId", getProductReviews);

// Submit a review
router.post("/:productId", protect, createReview);

// Update your own review
router.put("/:reviewId", protect, updateReview);

// Delete your own review
router.delete("/:reviewId", protect, deleteReview);

export default router;
