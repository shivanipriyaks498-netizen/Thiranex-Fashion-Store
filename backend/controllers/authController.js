
import User from "../models/User.js";
import Order from "../models/Order.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
  );
};

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email and password"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters"
      });
    }

    const userExists = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (userExists) {
      return res.status(400).json({
        success: false,
        message: "Email is already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Registration Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error during registration"
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password"
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Login Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error during login"
    });
  }
};

export const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    }
  });
};

// Admin customer statistics
export const getCustomerStats = async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const validOrderFilter = {
      orderStatus: { $ne: "Cancelled" }
    };

    const [
      totalCustomers,
      newCustomers,
      customersWithOrders,
      repeatCustomerGroups
    ] = await Promise.all([
      User.countDocuments({ role: "user" }),

      User.countDocuments({
        role: "user",
        createdAt: { $gte: thirtyDaysAgo }
      }),

      Order.distinct("user", validOrderFilter),

      Order.aggregate([
        { $match: validOrderFilter },
        {
          $group: {
            _id: "$user",
            orderCount: { $sum: 1 }
          }
        },
        {
          $match: {
            orderCount: { $gte: 2 }
          }
        },
        { $count: "repeatCustomers" }
      ])
    ]);

    res.status(200).json({
      success: true,
      customerStats: {
        totalCustomers,
        customersWithOrders: customersWithOrders.length,
        repeatCustomers: repeatCustomerGroups[0]?.repeatCustomers || 0,
        newCustomers
      }
    });

  } catch (error) {
    console.error("Customer Statistics Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load customer statistics."
    });
  }
};


// Admin: Get all registered customers
export const getAllCustomers = async (req, res) => {
  try {
    const search = req.query.search?.trim() || "";

    const searchFilter = {
      role: "user",
      ...(search
        ? {
            $or: [
              { name: { $regex: search, $options: "i" } },
              { email: { $regex: search, $options: "i" } }
            ]
          }
        : {})
    };

    const customers = await User.find(searchFilter)
      .select("name email createdAt")
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: customers.length,
      customers
    });

  } catch (error) {
    console.error("Get Customers Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load customers."
    });
  }
};


// Admin: Get customer details and order history
export const getCustomerDetails = async (req, res) => {
  try {
    const customer = await User.findOne({
  _id: req.params.id,
  role: "user",
})
  .select("name email createdAt")
  .lean();

    if (!customer || customer.role === "admin") {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    const orders = await Order.find({
      user: customer._id,
    })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      customer,
      orders,
      totalOrders: orders.length,
    });
  } catch (error) {
    console.error("Get Customer Details Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load customer details.",
    });
  }
};
