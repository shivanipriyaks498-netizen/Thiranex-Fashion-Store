
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Coupon from "../models/Coupon.js";

// CREATE ORDER
export const createOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod = "COD",
      couponCode = "",
    } = req.body;

    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    const requiredAddressFields = [
      "fullName",
      "phone",
      "address",
      "city",
      "state",
      "postalCode",
    ];

    if (
      !shippingAddress ||
      requiredAddressFields.some(
        (field) =>
          typeof shippingAddress[field] !== "string" ||
          !shippingAddress[field].trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide complete shipping details.",
      });
    }

    if (!["COD", "Mock Online Payment"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    const quantities = new Map();

    for (const item of orderItems) {
      if (
        !mongoose.isValidObjectId(item.product) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product or quantity.",
        });
      }

      const productId = item.product.toString();

      quantities.set(
        productId,
        (quantities.get(productId) || 0) + item.quantity
      );
    }

    let createdOrder;

    await session.withTransaction(async () => {
      const verifiedItems = [];
      let itemsPrice = 0;

      // Verify products and reduce stock
      for (const [productId, quantity] of quantities) {
        const product = await Product.findOneAndUpdate(
          {
            _id: productId,
            isActive: true,
            stock: { $gte: quantity },
          },
          {
            $inc: { stock: -quantity },
          },
          {
            returnDocument: "after",
            session,
          }
        );

        if (!product) {
          throw new Error(
            "A product is unavailable or has insufficient stock. Please review your cart."
          );
        }

        const itemPrice = product.price * quantity;
        itemsPrice += itemPrice;

        verifiedItems.push({
          product: product._id,
          name: product.name,
          image: product.image,
          price: product.price,
          quantity,
        });
      }

      itemsPrice = Math.round(itemsPrice * 100) / 100;

      // Calculate shipping
      const shippingPrice = itemsPrice >= 1999 ? 0 : 99;

      // Validate and apply coupon
      let appliedCouponCode = "";
      let discountAmount = 0;

      if (
        typeof couponCode !== "string" ||
        couponCode.trim().length > 50
      ) {
        throw new Error("Invalid coupon code.");
      }

      if (couponCode.trim()) {
        const normalizedCode = couponCode.trim().toUpperCase();

        const coupon = await Coupon.findOne({
          code: normalizedCode,
          isActive: true,
          expiryDate: { $gt: new Date() },
        }).session(session);

        if (!coupon) {
          throw new Error("Invalid, inactive or expired coupon.");
        }

        if (itemsPrice < coupon.minimumOrderAmount) {
          throw new Error(
            `Minimum order amount for this coupon is ₹${coupon.minimumOrderAmount}.`
          );
        }

        if (
          coupon.usageLimit !== null &&
          coupon.usedCount >= coupon.usageLimit
        ) {
          throw new Error("This coupon has reached its usage limit.");
        }

        // Calculate discount using verified product prices
        let discount =
          coupon.discountType === "percentage"
            ? (itemsPrice * coupon.discountValue) / 100
            : coupon.discountValue;

        if (
          coupon.discountType === "percentage" &&
          coupon.maximumDiscount !== null
        ) {
          discount = Math.min(discount, coupon.maximumDiscount);
        }

        discount = Math.min(discount, itemsPrice);
        discountAmount = Math.round(discount * 100) / 100;

        // Reserve one coupon use
        const usageUpdate = await Coupon.updateOne(
          {
            _id: coupon._id,
            isActive: true,
            expiryDate: { $gt: new Date() },
            $or: [
              { usageLimit: null },
              {
                $expr: {
                  $lt: ["$usedCount", "$usageLimit"],
                },
              },
            ],
          },
          {
            $inc: { usedCount: 1 },
          },
          { session }
        );

        if (usageUpdate.modifiedCount !== 1) {
          throw new Error(
            "This coupon is no longer available. Please try another coupon."
          );
        }

        appliedCouponCode = coupon.code;
      }

      // Calculate final amount
      const totalPrice = Math.round(
        (itemsPrice - discountAmount + shippingPrice) * 100
      ) / 100;

      // Generate mock payment reference
      const paymentReference =
        paymentMethod === "Mock Online Payment"
          ? `MOCK-${Date.now()}-${Math.random()
              .toString(36)
              .slice(2, 8)
              .toUpperCase()}`
          : "";

      // Create order
      const orders = await Order.create(
        [
          {
            user: req.user._id,
            orderItems: verifiedItems,
            shippingAddress,
            paymentMethod,
            paymentReference,
            paymentStatus: "Pending",
            itemsPrice,
            couponCode: appliedCouponCode,
            discountAmount,
            shippingPrice,
            totalPrice,
          },
        ],
        { session }
      );

      createdOrder = orders[0];
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully!",
      order: createdOrder,
    });
  } catch (error) {
    console.error("Create order error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to place your order.",
    });
  } finally {
    await session.endSession();
  }
};

// CONFIRM MOCK ONLINE PAYMENT
export const confirmMockPayment = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { outcome } = req.body;

    if (!["success", "failure"].includes(outcome)) {
      return res.status(400).json({
        success: false,
        message: "Invalid mock payment outcome.",
      });
    }

    let updatedOrder;

    await session.withTransaction(async () => {
      const order = await Order.findOne({
        _id: req.params.id,
        user: req.user._id,
      }).session(session);

      if (!order) {
        throw new Error("Order not found.");
      }

      if (order.paymentMethod !== "Mock Online Payment") {
        throw new Error("This order does not use mock online payment.");
      }

      if (order.paymentStatus !== "Pending") {
        throw new Error("This payment has already been processed.");
      }

      if (outcome === "success") {
        order.paymentStatus = "Paid";
        await order.save({ session });
        updatedOrder = order;
        return;
      }

      // Failed payment: cancel order and restore stock
      for (const item of order.orderItems) {
        await Product.updateOne(
          { _id: item.product },
          { $inc: { stock: item.quantity } },
          { session }
        );
      }

      // Release reserved coupon usage
      if (order.couponCode) {
        await Coupon.updateOne(
          {
            code: order.couponCode,
            usedCount: { $gt: 0 },
          },
          {
            $inc: { usedCount: -1 },
          },
          { session }
        );
      }

      order.paymentStatus = "Failed";
      order.orderStatus = "Cancelled";

      await order.save({ session });
      updatedOrder = order;
    });

    return res.status(200).json({
      success: true,
      message:
        outcome === "success"
          ? "Mock payment successful!"
          : "Mock payment failed. Order cancelled and stock restored.",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Mock payment confirmation error:", error);

    return res.status(
      error.message === "Order not found." ? 404 : 400
    ).json({
      success: false,
      message: error.message || "Unable to process mock payment.",
    });
  } finally {
    await session.endSession();
  }
};

// GET LOGGED-IN USER ORDERS
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your orders.",
    });
  }
};

// GET SINGLE USER ORDER
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid order ID.",
    });
  }
};

// ADMIN: GET ALL ORDERS
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve orders.",
    });
  }
};

// ADMIN: UPDATE ORDER STATUS
export const updateOrderStatus = async (req, res) => {
  try {
    const allowedStatuses = [
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    const { orderStatus } = req.body;

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (
      order.orderStatus === "Cancelled" ||
      order.orderStatus === "Delivered"
    ) {
      return res.status(400).json({
        success: false,
        message: "This order can no longer be updated.",
      });
    }

    if (orderStatus === "Cancelled") {
      const session = await mongoose.startSession();

      try {
        await session.withTransaction(async () => {
          for (const item of order.orderItems) {
            await Product.updateOne(
              { _id: item.product },
              { $inc: { stock: item.quantity } },
              { session }
            );
          }

          if (order.couponCode) {
            await Coupon.updateOne(
              {
                code: order.couponCode,
                usedCount: { $gt: 0 },
              },
              {
                $inc: { usedCount: -1 },
              },
              { session }
            );
          }

          order.orderStatus = "Cancelled";
          await order.save({ session });
        });
      } finally {
        await session.endSession();
      }
    } else {
      order.orderStatus = orderStatus;
      await order.save();
    }

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      order,
    });
  } catch (error) {
    console.error("Update order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update order status.",
    });
  }
};
