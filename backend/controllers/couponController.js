
import mongoose from "mongoose";
import Coupon from "../models/Coupon.js";

// Admin: Create a coupon
export const createCoupon = async (req, res) => {
  try {
    const {
      code,
      description,
      discountType,
      discountValue,
      minimumOrderAmount,
      maximumDiscount,
      expiryDate,
      usageLimit,
    } = req.body;

    if (
      !code ||
      !discountType ||
      discountValue === undefined ||
      !expiryDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required coupon details.",
      });
    }

    if (!["percentage", "fixed"].includes(discountType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid discount type.",
      });
    }

    const value = Number(discountValue);

    if (
      !Number.isFinite(value) ||
      value < 1 ||
      (discountType === "percentage" && value > 100)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid discount value.",
      });
    }

    const expiry = new Date(expiryDate);

    if (Number.isNaN(expiry.getTime()) || expiry <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Expiry date must be in the future.",
      });
    }

    const normalizedCode = code.trim().toUpperCase();

    const existingCoupon = await Coupon.findOne({
      code: normalizedCode,
    });

    if (existingCoupon) {
      return res.status(409).json({
        success: false,
        message: "This coupon code already exists.",
      });
    }

    const coupon = await Coupon.create({
      code: normalizedCode,
      description,
      discountType,
      discountValue: value,
      minimumOrderAmount: Number(minimumOrderAmount || 0),
      maximumDiscount:
        maximumDiscount === "" ||
        maximumDiscount === null ||
        maximumDiscount === undefined
          ? null
          : Number(maximumDiscount),
      expiryDate: expiry,
      usageLimit:
        usageLimit === "" ||
        usageLimit === null ||
        usageLimit === undefined
          ? null
          : Number(usageLimit),
    });

    return res.status(201).json({
      success: true,
      message: "Coupon created successfully.",
      coupon,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This coupon code already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Public: Get active coupons available to customers
export const getActiveCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find({
      isActive: true,
      expiryDate: { $gt: new Date() },
      $or: [
        { usageLimit: null },
        { $expr: { $lt: ["$usedCount", "$usageLimit"] } },
      ],
    })
      .select(
        "code description discountType discountValue minimumOrderAmount maximumDiscount expiryDate"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      coupons,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin: Get all coupons
export const getAllCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      coupons,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Customer: Validate a coupon
export const validateCoupon = async (req, res) => {
  try {
    const { code, orderAmount } = req.body;

    const amount = Number(orderAmount);

    if (
      !code ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid coupon code and order amount.",
      });
    }

    const coupon = await Coupon.findOne({
      code: code.trim().toUpperCase(),
    });

    if (!coupon || !coupon.isActive) {
      return res.status(404).json({
        success: false,
        message: "Invalid or inactive coupon code.",
      });
    }

    if (coupon.expiryDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "This coupon has expired.",
      });
    }

    if (
      coupon.usageLimit !== null &&
      coupon.usedCount >= coupon.usageLimit
    ) {
      return res.status(400).json({
        success: false,
        message: "This coupon has reached its usage limit.",
      });
    }

    if (amount < coupon.minimumOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount is ₹${coupon.minimumOrderAmount}.`,
      });
    }

    let discount =
      coupon.discountType === "percentage"
        ? (amount * coupon.discountValue) / 100
        : coupon.discountValue;

    if (
      coupon.discountType === "percentage" &&
      coupon.maximumDiscount !== null
    ) {
      discount = Math.min(discount, coupon.maximumDiscount);
    }

    discount = Math.min(discount, amount);
    discount = Math.round(discount * 100) / 100;

    return res.status(200).json({
      success: true,
      message: "Coupon applied successfully.",
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      },
      discount,
      finalAmount: Math.round((amount - discount) * 100) / 100,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin: Update a coupon
export const updateCoupon = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon ID.",
      });
    }

    const allowedFields = [
      "description",
      "discountType",
      "discountValue",
      "minimumOrderAmount",
      "maximumDiscount",
      "expiryDate",
      "usageLimit",
      "isActive",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (
      updates.discountType !== undefined &&
      !["percentage", "fixed"].includes(updates.discountType)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid discount type.",
      });
    }

    if (updates.discountValue !== undefined) {
      updates.discountValue = Number(updates.discountValue);

      if (
        !Number.isFinite(updates.discountValue) ||
        updates.discountValue < 1 ||
        (updates.discountType === "percentage" &&
          updates.discountValue > 100)
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid discount value.",
        });
      }
    }

    if (updates.expiryDate !== undefined) {
      updates.expiryDate = new Date(updates.expiryDate);

      if (
        Number.isNaN(updates.expiryDate.getTime()) ||
        updates.expiryDate <= new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: "Expiry date must be in the future.",
        });
      }
    }

    const coupon = await Coupon.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Coupon updated successfully.",
      coupon,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin: Delete a coupon
export const deleteCoupon = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon ID.",
      });
    }

    const coupon = await Coupon.findByIdAndDelete(id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Coupon deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
