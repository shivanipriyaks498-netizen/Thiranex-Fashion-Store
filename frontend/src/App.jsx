
import { useEffect, useState } from "react";
import {
  Search,
  ShoppingBag,
  UserRound,
  Heart,
  ArrowRight,
  Menu,
  X,
} from "lucide-react";

import { Routes, Route, Link } from "react-router-dom";

import api from "./services/api";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import Products from "./pages/Products";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import MyOrders from "./pages/MyOrders";
import OrderDetails from "./pages/OrderDetails";
import AdminOrders from "./pages/AdminOrders";
import Wishlist from "./pages/Wishlist";
import ProductDetails from "./pages/ProductDetails";
import AdminCoupons from "./pages/AdminCoupons";
import Customers from "./pages/Customers";
import CustomerDetails from "./pages/CustomerDetails";

import { useCart } from "./context/CartContext";
import { useWishlist } from "./context/WishlistContext";

import "./App.css";

function Home() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showSearch, setShowSearch] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const { addToCart, cartCount } = useCart();

  const {
    wishlist = [],
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
  } = useWishlist();

  const wishlistItems = Array.isArray(wishlist) ? wishlist : [];

  const checkWishlist = (productId) => {
    return typeof isInWishlist === "function"
      ? isInWishlist(productId)
      : wishlistItems.some((item) => item._id === productId);
  };

  // Fetch all products
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const response = await api.get("/products");

      setProducts(response.data.products || []);
    } catch (error) {
      console.error("Error fetching products:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Wishlist toggle
  const handleWishlistToggle = async (product) => {
    try {
      if (checkWishlist(product._id)) {
        await removeFromWishlist(product._id);
      } else {
        await addToWishlist(product._id);
      }
    } catch (error) {
      console.error("Wishlist error:", error);
    }
  };

  // Category and search filtering
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    const matchesSearch = (product.name || "")
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // Change category and scroll to products
  const handleCategoryChange = (category) => {
    setSelectedCategory(category);

    setTimeout(() => {
      document.getElementById("shop")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 50);
  };

  const categories = [
    {
      name: "Women",
      image:
        "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800",
      alt: "Women's fashion",
    },
    {
      name: "Men",
      image:
        "https://images.unsplash.com/photo-1516826957135-700dedea698c?w=800",
      alt: "Men's fashion",
    },
    {
      name: "Accessories",
      image:
        "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800",
      alt: "Fashion accessories",
    },
    {
      name: "Footwear",
      image:
        "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800",
      alt: "Footwear",
    },
  ];

  const categoryFilters = [
    "All",
    "Men",
    "Women",
    "Accessories",
    "Footwear",
  ];

  return (
    <>
      {/* Announcement Bar */}
      <div className="announcement-bar">
        Free shipping on orders above ₹1,999
      </div>

      {/* Navbar */}
      <header className="navbar">
        <div className="navbar-container">
          <button
            className="mobile-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <Link to="/" className="logo">
            THIRANEX
          </Link>

          <nav className={`nav-links ${menuOpen ? "active" : ""}`}>
            <Link to="/" onClick={() => setMenuOpen(false)}>
              Home
            </Link>

            <a
              href="#categories"
              onClick={() => setMenuOpen(false)}
            >
              Categories
            </a>

            <a href="#shop" onClick={() => setMenuOpen(false)}>
              Shop
            </a>

            <a href="#about" onClick={() => setMenuOpen(false)}>
              About
            </a>
          </nav>

          <div className="nav-actions">
            <button
              className="icon-button"
              onClick={() => setShowSearch(!showSearch)}
              aria-label="Search"
            >
              <Search size={21} />
            </button>

            <Link
              to="/login"
              className="icon-button"
              aria-label="Login"
            >
              <UserRound size={21} />
            </Link>

            {/* Wishlist */}
            <Link
              to="/wishlist"
              className="icon-button wishlist-nav-button"
              aria-label="Wishlist"
            >
              <Heart size={21} />

              {wishlistItems.length > 0 && (
                <span>{wishlistItems.length}</span>
              )}
            </Link>

            {/* Shopping Bag */}
            <Link
              to="/cart"
              className="icon-button cart-nav-button"
              aria-label="Shopping Bag"
            >
              <ShoppingBag size={21} />

              {cartCount > 0 && <span>{cartCount}</span>}
            </Link>

            <Link to="/my-orders" className="my-orders-link">
              My Orders
            </Link>
          </div>
        </div>

        {/* Search Panel */}
        {showSearch && (
          <div className="search-panel">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
            />

            <button
              onClick={() => {
                setSearchTerm("");
                setShowSearch(false);
              }}
              aria-label="Close search"
            >
              <X size={20} />
            </button>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <p className="hero-subtitle">DISCOVER YOUR STYLE</p>

          <h1>
            Fashion That
            <br />
            Defines You.
          </h1>

          <p>
            Discover the latest trends and express your
            personality with our exclusive collection.
          </p>

          <a href="#shop" className="hero-button">
            Explore Collection
            <ArrowRight size={18} />
          </a>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200"
            alt="Fashion collection"
          />
        </div>
      </section>

      {/* Benefits Section */}
      <section className="benefits-section">
        <div>
          <h3>Free Shipping</h3>
          <p>On orders above ₹1,999</p>
        </div>

        <div>
          <h3>Premium Quality</h3>
          <p>Quality you can trust</p>
        </div>

        <div>
          <h3>Easy Returns</h3>
          <p>Simple and hassle-free</p>
        </div>

        <div>
          <h3>Secure Payment</h3>
          <p>Safe shopping experience</p>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section" id="categories">
        <div className="section-heading">
          <p>EXPLORE OUR COLLECTION</p>
          <h2>Shop By Category</h2>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <button
              type="button"
              className="category-card"
              key={category.name}
              onClick={() => handleCategoryChange(category.name)}
            >
              <img
                src={category.image}
                alt={category.alt}
              />

              <h3>{category.name}</h3>
            </button>
          ))}
        </div>
      </section>

      {/* Products Section */}
      <section className="products-section" id="shop">
        <div className="section-heading">
          <p>OUR LATEST COLLECTION</p>

          <h2>
            {selectedCategory === "All"
              ? "All Products"
              : `${selectedCategory} Collection`}
          </h2>
        </div>

        {/* Category Filter Buttons */}
        <div className="category-filter-buttons">
          {categoryFilters.map((category) => (
            <button
              type="button"
              key={category}
              className={
                selectedCategory === category ? "active" : ""
              }
              onClick={() => setSelectedCategory(category)}
            >
              {category === "All" ? "All Products" : category}
            </button>
          ))}
        </div>

        {/* Product Count */}
        <p className="product-count">
          Showing {filteredProducts.length} products
        </p>

        {/* Product Grid */}
        <div className="product-grid">
          {loading ? (
            <p className="no-products">Loading products...</p>
          ) : filteredProducts.length > 0 ? (
            filteredProducts.map((product) => {
              const productInWishlist = checkWishlist(product._id);

              return (
                <div className="product-card" key={product._id}>
                  {/* Product Image */}
                  <div className="product-image">
                    <Link to={`/product/${product._id}`}>
                      <img
                        src={
                          product.image ||
                          "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800"
                        }
                        alt={product.name}
                        loading="lazy"
                      />
                    </Link>

                    {/* Wishlist Button */}
                    <button
                      className={`wishlist-heart-button ${
                        productInWishlist ? "active" : ""
                      }`}
                      onClick={() => handleWishlistToggle(product)}
                      aria-label={
                        productInWishlist
                          ? "Remove from Wishlist"
                          : "Add to Wishlist"
                      }
                      title={
                        productInWishlist
                          ? "Remove from Wishlist"
                          : "Add to Wishlist"
                      }
                    >
                      <Heart
                        size={21}
                        fill={
                          productInWishlist ? "currentColor" : "none"
                        }
                      />
                    </button>

                    {/* Add to Cart */}
                    <button
                      className="quick-add"
                      onClick={() => addToCart(product)}
                      disabled={Number(product.stock) < 1}
                    >
                      {Number(product.stock) > 0
                        ? "Add to Bag"
                        : "Out of Stock"}
                    </button>
                  </div>

                  {/* Product Information */}
                  <div className="product-info">
                    <p>{product.category}</p>

                    <Link
                      to={`/product/${product._id}`}
                      className="product-name-link"
                    >
                      <h3>{product.name}</h3>
                    </Link>

                    <strong>
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </strong>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="no-products">
              {searchTerm
                ? "No products found. Try another search."
                : "No products available in this category."}
            </p>
          )}
        </div>
      </section>

      {/* Promotional Section */}
      <section className="promo-section">
        <div>
          <p>STYLE YOUR WAY</p>

          <h2>
            Upgrade Your
            <br />
            Everyday Look
          </h2>

          <a href="#shop">
            Shop Now
            <ArrowRight size={18} />
          </a>
        </div>
      </section>

      {/* About Section */}
      <section className="about-section" id="about">
        <div className="section-heading">
          <p>ABOUT THIRANEX</p>
          <h2>Style Meets Confidence</h2>
        </div>

        <p>
          At Thiranex, we believe fashion is more than clothing.
          It is a way to express who you are. Explore our collection
          and discover styles made for your everyday confidence.
        </p>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div>
            <h2>THIRANEX</h2>
            <p>Discover your style. Define your identity.</p>
          </div>

          <div>
            <h3>Quick Links</h3>
            <Link to="/">Home</Link>
            <a href="#categories">Categories</a>
            <a href="#shop">Shop</a>
            <Link to="/my-orders">My Orders</Link>
          </div>

          <div>
            <h3>Customer Service</h3>
            <Link to="/cart">Shopping Bag</Link>
            <Link to="/wishlist">Wishlist</Link>
            <Link to="/login">My Account</Link>
          </div>
        </div>

        <div className="footer-bottom">
          © {new Date().getFullYear()} Thiranex Fashion Store.
          All rights reserved.
        </div>
      </footer>
    </>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      <Route path="/admin" element={<Admin />} />
      <Route path="/admin/products" element={<Products />} />
      <Route path="/admin/orders" element={<AdminOrders />} />
      <Route path="/admin/coupons" element={<AdminCoupons />} />

      <Route path="/admin/customers" element={<Customers />} />
      <Route
        path="/admin/customers/:id"
        element={<CustomerDetails />}
      />

      <Route path="/product/:id" element={<ProductDetails />} />

      <Route path="/cart" element={<Cart />} />
      <Route path="/wishlist" element={<Wishlist />} />

      <Route path="/checkout" element={<Checkout />} />
      <Route path="/order-success" element={<OrderSuccess />} />

      <Route path="/my-orders" element={<MyOrders />} />
      <Route path="/order-details/:id" element={<OrderDetails />} />
    </Routes>
  );
}

export default App;
