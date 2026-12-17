import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";

const makeAdmin = async () => {
  try {
    const email = process.argv[2]?.trim().toLowerCase();

    if (!email) {
      console.log("Please provide the registered user's email.");
      process.exitCode = 1;
      return;
    }

    await connectDB();

    const user = await User.findOneAndUpdate(
      { email },
      { role: "admin" },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) {
      console.log("User not found. Register this account first.");
      process.exitCode = 1;
      return;
    }

    console.log("Admin account created successfully!");
    console.log({
      name: user.name,
      email: user.email,
      role: user.role
    });
  } catch (error) {
    console.error("Error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

makeAdmin();