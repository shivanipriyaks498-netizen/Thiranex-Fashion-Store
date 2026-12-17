
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  Check,
  AlertCircle,
} from "lucide-react";

import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import "./Wishlist.css";

function Wishlist() {
  const {
    wishlistItems = [],
    wishlistLoading,
    removeFromWishlist,
  } = useWishlist();

  const { addToCart } = useCart();

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [busyId, setBusyId] = useState("");

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  const handleRemove = async (productId) => {
    setBusyId(productId);
    setMessage("");

    try {
      const result = await removeFromWishlist(productId);

      if (!result.success) {
        setMessageType("error");
        setMessage(result.message || "Unable to remove product.");
      } else {
        setMessageType("success");
        setMessage("Product removed from your wishlist.");
      }
    } catch {
      setMessageType("error");
      setMessage("Something went wrong. Please try again.");
    } finally {
      setBusyId("");
    }
  };

  const handleAddToCart = (product) => {
    if (product.stock < 1) {
      setMessageType("error");
      setMessage("This product is currently out of stock.");
      return;
    }

    addToCart(product);
    setMessageType("success");
    setMessage(`${product.name} added to your shopping bag.`);
  };

  if (wishlistLoading) {
    return (
      <div className="wishlist-message">
        Loading your wishlist...
      </div>
    );
  }

  return (
    <section className="wishlist-page">
      <div className="wishlist-header">
        <div>
          <p className="wishlist-eyebrow">
            YOUR PERSONAL COLLECTION
          </p>

          <h1>
            My Wishlist <Heart size={25} />
          </h1>

          <p>
            Your favourite styles, saved in one place.
          </p>
        </div>

        <span className="wishlist-count">
          {wishlistItems.length} Items
        </span>
      </div>

      {message && (
        <div
          className={`wishlist-message ${
            messageType === "error"
              ? "wishlist-error"
              : "wishlist-success"
          }`}
        >
          {messageType === "error" ? (
            <AlertCircle size={17} />
          ) : (
            <Check size={17} />
          )}
          {message}
        </div>
      )}

      {wishlistItems.length === 0 ? (
        <div className="wishlist-empty">
          <Heart size={55} />

          <h2>Your Wishlist is Empty</h2>

          <p>
            Save your favourite fashion pieces here
            and come back to them anytime.
          </p>

          <Link to="/" className="wishlist-shop-button">
            Explore Collection
            <ArrowRight size={17} />
          </Link>
        </div>
      ) : (
        <>
          <div className="wishlist-grid">
            {wishlistItems.map((product) => (
              <article
                className="wishlist-card"
                key={product._id}
              >
                <div className="wishlist-image-wrapper">
                  <Link to={`/product/${product._id}`}>
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="wishlist-product-image"
                      />
                    ) : (
                      <div className="wishlist-no-image">
                        No Image Available
                      </div>
                    )}
                  </Link>

                  <button
                    className="wishlist-remove-icon"
                    onClick={() => handleRemove(product._id)}
                    disabled={busyId === product._id}
                    aria-label="Remove from wishlist"
                    title="Remove from wishlist"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="wishlist-product-info">
                  <p className="wishlist-brand">
                    {product.brand || "THIRANEX"}
                  </p>

                  <Link
                    to={`/product/${product._id}`}
                    className="wishlist-product-link"
                  >
                    <h3>{product.name}</h3>
                  </Link>

                  <p className="wishlist-price">
                    {formatPrice(product.price)}
                  </p>

                  {product.stock > 0 ? (
                    <p className="wishlist-stock">
                      <span className="stock-dot"></span>
                      In Stock ({product.stock} available)
                    </p>
                  ) : (
                    <p className="wishlist-out-stock">
                      Out of Stock
                    </p>
                  )}

                  <button
                    className="wishlist-add-cart"
                    onClick={() => handleAddToCart(product)}
                    disabled={
                      product.stock < 1 ||
                      busyId === product._id
                    }
                  >
                    <ShoppingBag size={17} />
                    Add to Bag
                  </button>

                  <button
                    className="wishlist-remove-button"
                    onClick={() => handleRemove(product._id)}
                    disabled={busyId === product._id}
                  >
                    <Trash2 size={15} />
                    {busyId === product._id
                      ? "Removing..."
                      : "Remove from Wishlist"}
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="wishlist-continue">
            <Link to="/">
              <ArrowRight size={17} />
              Continue Shopping
            </Link>
          </div>
        </>
      )}
    </section>
  );
}

export default Wishlist;
