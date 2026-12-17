
import { Link } from "react-router-dom";
import { ArrowLeft, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import "./Cart.css";

function Cart() {
  const {
    cartItems,
    cartCount,
    cartTotal,
    removeFromCart,
    updateQuantity,
  } = useCart();

  const formatPrice = (price) =>
    `₹${Number(price).toLocaleString("en-IN")}`;

  return (
    <div className="cart-page">
      <header className="cart-header">
        <Link to="/" className="cart-logo">
          THIRANEX<span>.</span>
        </Link>

        <p>YOUR SHOPPING BAG</p>
      </header>

      <main className="cart-container">
        <div className="cart-title">
          <div>
            <p className="cart-eyebrow">YOUR SELECTION</p>
            <h1>Shopping Bag</h1>
            <p>{cartCount} item(s) in your bag</p>
          </div>

          <Link to="/" className="continue-shopping">
            <ArrowLeft size={17} />
            Continue Shopping
          </Link>
        </div>

        {cartItems.length === 0 ? (
          <section className="empty-cart">
            <ShoppingBag size={55} strokeWidth={1.3} />
            <h2>Your shopping bag is empty</h2>
            <p>Discover something special from our collection.</p>

            <Link to="/" className="cart-shop-button">
              Explore Collection
            </Link>
          </section>
        ) : (
          <div className="cart-layout">
            <section className="cart-items">
              {cartItems.map((item) => (
                <article className="cart-item" key={item._id}>
                  <img
                    className="cart-item-image"
                    src={
                      item.image ||
                      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400"
                    }
                    alt={item.name}
                  />

                  <div className="cart-item-details">
                    <p className="cart-item-category">{item.category}</p>
                    <h3>{item.name}</h3>
                    <p className="cart-item-brand">{item.brand}</p>
                    <strong>{formatPrice(item.price)}</strong>

                    <div className="cart-item-actions">
                      <div className="quantity-control">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item._id, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={15} />
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item._id, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.stock}
                          aria-label="Increase quantity"
                        >
                          <Plus size={15} />
                        </button>
                      </div>

                      <button
                        type="button"
                        className="remove-cart-item"
                        onClick={() => removeFromCart(item._id)}
                      >
                        <Trash2 size={15} />
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="cart-item-total">
                    {formatPrice(item.price * item.quantity)}
                  </div>
                </article>
              ))}
            </section>

            <aside className="cart-summary">
              <h2>Order Summary</h2>

              <div className="summary-row">
                <span>Items ({cartCount})</span>
                <span>{formatPrice(cartTotal)}</span>
              </div>

              <div className="summary-row">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>

              <div className="summary-divider" />

              <div className="summary-total">
                <span>Subtotal</span>
                <strong>{formatPrice(cartTotal)}</strong>
              </div>


<Link to="/checkout" className="checkout-button">
  Proceed to Checkout
</Link>


              <p className="shipping-note">
                Free shipping on orders above ₹1,999.
              </p>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}

export default Cart;
