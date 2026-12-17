
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  ArrowLeft,
  Minus,
  Plus,
  Check,
} from "lucide-react";

import api from "../services/api";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import ProductReviews from "../components/ProductReviews";
import "./ProductDetails.css";

function ProductDetails() {
  const { id } = useParams();

  const { addToCart } = useCart();

  const {
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
  } = useWishlist();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/products/${id}`);

        const fetchedProduct = response.data.product;
        setProduct(fetchedProduct);

        setSelectedSize(fetchedProduct.sizes?.[0] || "");
        setSelectedColor(fetchedProduct.colors?.[0] || "");
        setQuantity(1);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load this product."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleQuantityChange = (change) => {
    setQuantity((current) =>
      Math.max(1, Math.min(product.stock, current + change))
    );
  };

  const handleAddToCart = () => {
    if (!product || product.stock < 1) return;

    if (product.sizes?.length > 0 && !selectedSize) {
      setMessage("Please select a size.");
      return;
    }

    if (product.colors?.length > 0 && !selectedColor) {
      setMessage("Please select a colour.");
      return;
    }

    addToCart({
      ...product,
      selectedSize,
      selectedColor,
      quantity,
    });

    setMessage("Product added to your shopping bag!");
  };

  const handleWishlist = async () => {
    if (!product) return;

    if (isInWishlist(product._id)) {
      const result = await removeFromWishlist(product._id);

      if (result.success) {
        setMessage("Removed from your wishlist.");
      } else {
        setMessage(result.message || "Unable to update wishlist.");
      }
    } else {
      const result = await addToWishlist(product);

      if (result.success) {
        setMessage("Added to your wishlist!");
      } else {
        setMessage(result.message || "Unable to update wishlist.");
      }
    }
  };

  if (loading) {
    return <div className="product-details-loading">Loading product...</div>;
  }

  if (error || !product) {
    return (
      <div className="product-details-error">
        <h2>Product not found</h2>
        <p>{error || "This product is unavailable."}</p>
        <Link to="/">Back to Home</Link>
      </div>
    );
  }

  const saved = isInWishlist(product._id);

  return (
    <div className="product-details-page">
      <div className="product-details-container">
        <Link to="/" className="back-to-store">
          <ArrowLeft size={17} />
          Continue Shopping
        </Link>

        <div className="product-details-layout">
          <div className="product-details-image">
            <img
              src={
                product.image ||
                "https://placehold.co/600x750?text=Thiranex"
              }
              alt={product.name}
            />
          </div>

          <div className="product-details-info">
            <p className="product-details-brand">
              {product.brand || "THIRANEX"}
            </p>

            <h1>{product.name}</h1>

            <p className="product-details-price">
              ₹{Number(product.price).toLocaleString("en-IN")}
            </p>

            <div className="product-details-divider" />

            <p className="product-details-description">
              {product.description}
            </p>

            <p className="product-stock">
              {product.stock > 0
                ? `${product.stock} items available`
                : "Currently out of stock"}
            </p>

            {product.sizes?.length > 0 && (
              <div className="product-option">
                <h3>
                  Select Size <span>{selectedSize}</span>
                </h3>

                <div className="product-option-list">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      className={selectedSize === size ? "selected" : ""}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.colors?.length > 0 && (
              <div className="product-option">
                <h3>
                  Select Colour <span>{selectedColor}</span>
                </h3>

                <div className="product-option-list">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={selectedColor === color ? "selected" : ""}
                      onClick={() => setSelectedColor(color)}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="product-option">
              <h3>Quantity</h3>

              <div className="quantity-selector">
                <button
                  type="button"
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  <Minus size={15} />
                </button>

                <span>{quantity}</span>

                <button
                  type="button"
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= product.stock}
                  aria-label="Increase quantity"
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>

            <div className="product-details-actions">
              <button
                type="button"
                className="details-add-button"
                onClick={handleAddToCart}
                disabled={product.stock < 1}
              >
                <ShoppingBag size={18} />
                {product.stock > 0 ? "ADD TO BAG" : "OUT OF STOCK"}
              </button>

              <button
                type="button"
                className={`details-wishlist-button ${
                  saved ? "active" : ""
                }`}
                onClick={handleWishlist}
                aria-label="Toggle wishlist"
              >
                <Heart
                  size={20}
                  fill={saved ? "currentColor" : "none"}
                />
              </button>
            </div>

            {message && (
              <p className="product-details-message" role="status">
                <Check size={16} />
                {message}
              </p>
            )}

            <div className="product-details-benefits">
              <p>✓ Secure Checkout</p>
              <p>✓ Quality Fashion</p>
              <p>✓ Easy Shopping Experience</p>
            </div>
          </div>
        </div>

        {/* Product Reviews Section */}
        <ProductReviews productId={product._id} />
      </div>
    </div>
  );
}

export default ProductDetails;
