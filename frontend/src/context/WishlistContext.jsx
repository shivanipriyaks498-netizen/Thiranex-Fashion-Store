
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const token = localStorage.getItem("token");

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const fetchWishlist = async () => {
    if (!token) {
      setWishlistItems([]);
      return;
    }

    try {
      setWishlistLoading(true);

      const response = await api.get(
        "/wishlist",
        authConfig
      );

      setWishlistItems(
        response.data.wishlist?.products || []
      );
    } catch (error) {
      console.error("Wishlist loading error:", error);
    } finally {
      setWishlistLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, [token]);

  const addToWishlist = async (product) => {
    if (!token) {
      return { success: false, message: "Please login first." };
    }

    try {
      const response = await api.post(
        "/wishlist",
        { productId: product._id },
        authConfig
      );

      setWishlistItems(
        response.data.wishlist?.products || []
      );

      return { success: true, message: response.data.message };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Unable to add product to wishlist.",
      };
    }
  };

  const removeFromWishlist = async (productId) => {
    try {
      const response = await api.delete(
        `/wishlist/${productId}`,
        authConfig
      );

      setWishlistItems(
        response.data.wishlist?.products || []
      );

      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message ||
          "Unable to remove product.",
      };
    }
  };

  const clearWishlist = async () => {
    try {
      await api.delete("/wishlist", authConfig);
      setWishlistItems([]);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message ||
          "Unable to clear wishlist.",
      };
    }
  };

  const isInWishlist = (productId) =>
    wishlistItems.some(
      (item) => item._id === productId
    );

  const wishlistCount = wishlistItems.length;

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount,
        wishlistLoading,
        fetchWishlist,
        addToWishlist,
        removeFromWishlist,
        clearWishlist,
        isInWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistContext);
}
