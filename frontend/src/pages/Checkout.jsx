
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ShieldCheck, Tag, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import api from "../services/api";
import "./Checkout.css";

const initialAddress = {
  fullName: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
};

function Checkout() {
  const navigate = useNavigate();

  const { cartItems, cartTotal, clearCart } = useCart();

  const [shippingAddress, setShippingAddress] = useState(initialAddress);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState("COD");

  // Coupon states
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponMessage, setCouponMessage] = useState("");
  const [couponError, setCouponError] = useState(false);

  const shippingPrice = cartTotal >= 1999 ? 0 : 99;
  const discountAmount = appliedCoupon?.discountAmount || 0;

  const totalPrice = Math.max(
    0,
    cartTotal - discountAmount + shippingPrice
  );

  // HANDLE ADDRESS INPUTS
  const handleChange = (event) => {
    setShippingAddress({
      ...shippingAddress,
      [event.target.name]: event.target.value,
    });
  };

  // APPLY COUPON
  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();

    if (!code) {
      setCouponError(true);
      setCouponMessage("Please enter a coupon code.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    setCouponLoading(true);
    setCouponMessage("");
    setCouponError(false);
    setAppliedCoupon(null);

    try {
      const response = await api.post(
        "/coupons/validate",
        {
          code,
          orderAmount: cartTotal,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = response.data;
      const discount = Number(data.discount);

      if (
        data.success !== true ||
        !Number.isFinite(discount) ||
        discount < 0 ||
        discount > cartTotal
      ) {
        throw new Error("Invalid coupon response. Please try again.");
      }

      setAppliedCoupon({
        code: data.coupon?.code || code,
        discountAmount: discount,
      });

      setCouponInput(data.coupon?.code || code);
      setCouponError(false);
      setCouponMessage("Coupon applied successfully!");
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(true);

      setCouponMessage(
        err.response?.data?.message ||
        err.message ||
        "Unable to apply coupon. Please try again."
      );
    } finally {
      setCouponLoading(false);
    }
  };

  // REMOVE COUPON
  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponMessage("Coupon removed.");
    setCouponError(false);
  };

  // PLACE ORDER
  const handleSubmit = async (event) => {
    event.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    if (cartItems.length === 0) {
      setError("Your shopping bag is empty.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const orderData = {
        orderItems: cartItems.map((item) => ({
          product: item._id,
          quantity: item.quantity,
        })),
        shippingAddress,
        paymentMethod,
        couponCode: appliedCoupon?.code || "",
      };

      // CREATE ORDER
      const response = await api.post(
        "/orders",
        orderData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      let order = response.data.order;

      if (!order?._id) {
        throw new Error(
          "Order was created, but its ID was not returned."
        );
      }

      // MOCK ONLINE PAYMENT CONFIRMATION
      if (paymentMethod === "Mock Online Payment") {
        const paymentResponse = await api.post(
          `/orders/payment/${order._id}/confirm`,
          {
            outcome: "success",
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        order = paymentResponse.data.order || {
          ...order,
          paymentStatus: "Paid",
        };
      }

      clearCart();

      navigate("/order-success", {
        state: {
          order,
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to place your order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // EMPTY CART
  if (cartItems.length === 0) {
    return (
      <div className="checkout-empty">
        <h2>Your shopping bag is empty</h2>
        <Link to="/">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <header className="checkout-header">
        <Link to="/" className="checkout-logo">
          THIRANEX<span>.</span>
        </Link>

        <p>SECURE CHECKOUT</p>
      </header>

      <main className="checkout-container">
        <Link to="/cart" className="checkout-back">
          <ArrowLeft size={17} />
          Back to Shopping Bag
        </Link>

        <div className="checkout-heading">
          <p>ALMOST THERE</p>
          <h1>Checkout</h1>
        </div>

        {error && (
          <div className="checkout-error">
            {error}
          </div>
        )}

        <div className="checkout-layout">

          {/* DELIVERY FORM */}
          <section className="checkout-form-card">
            <h2>Delivery Information</h2>

            <p className="checkout-description">
              Enter your details to receive your order.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="checkout-fields">

                <div className="checkout-field full-width">
                  <label>Full Name *</label>

                  <input
                    type="text"
                    name="fullName"
                    value={shippingAddress.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                <div className="checkout-field full-width">
                  <label>Phone Number *</label>

                  <input
                    type="tel"
                    name="phone"
                    value={shippingAddress.phone}
                    onChange={handleChange}
                    placeholder="Enter your phone number"
                    pattern="[0-9]{10}"
                    maxLength="10"
                    required
                  />
                </div>

                <div className="checkout-field full-width">
                  <label>Full Address *</label>

                  <textarea
                    name="address"
                    value={shippingAddress.address}
                    onChange={handleChange}
                    placeholder="House number, street, area"
                    rows="3"
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label>City *</label>

                  <input
                    name="city"
                    value={shippingAddress.city}
                    onChange={handleChange}
                    placeholder="City"
                    required
                  />
                </div>

                <div className="checkout-field">
                  <label>State *</label>

                  <input
                    name="state"
                    value={shippingAddress.state}
                    onChange={handleChange}
                    placeholder="State"
                    required
                  />
                </div>

                <div className="checkout-field full-width">
                  <label>PIN Code *</label>

                  <input
                    name="postalCode"
                    value={shippingAddress.postalCode}
                    onChange={handleChange}
                    placeholder="6-digit PIN code"
                    pattern="[0-9]{6}"
                    maxLength="6"
                    required
                  />
                </div>

              </div>

              {/* PAYMENT METHOD */}
              <div className="payment-method">
                <h3>Payment Method</h3>

                <label className="cod-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={(event) =>
                      setPaymentMethod(event.target.value)
                    }
                  />

                  <span>
                    <strong>Cash on Delivery</strong>
                    <small>
                      Pay when your order arrives.
                    </small>
                  </span>
                </label>

                <label className="cod-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="Mock Online Payment"
                    checked={
                      paymentMethod === "Mock Online Payment"
                    }
                    onChange={(event) =>
                      setPaymentMethod(event.target.value)
                    }
                  />

                  <span>
                    <strong>Online Payment (Demo)</strong>
                    <small>
                      Simulate a successful online payment.
                    </small>
                  </span>
                </label>

                {paymentMethod === "Mock Online Payment" && (
                  <p className="checkout-description">
                    Demo payment only. No real money will be charged.
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="place-order-button"
                disabled={loading || couponLoading}
              >
                {loading
                  ? "Processing..."
                  : paymentMethod === "Mock Online Payment"
                    ? "Pay & Place Order"
                    : "Place Order"}
              </button>

              <p className="checkout-security">
                <ShieldCheck size={16} />
                Your order details are securely submitted.
              </p>

            </form>
          </section>

          {/* ORDER SUMMARY */}
          <aside className="checkout-summary">
            <h2>Order Summary</h2>

            {cartItems.map((item) => (
              <div
                className="checkout-product"
                key={item._id}
              >
                <img
                  src={
                    item.image ||
                    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200"
                  }
                  alt={item.name}
                />

                <div>
                  <h4>{item.name}</h4>

                  <p>Quantity: {item.quantity}</p>

                  <strong>
                    ₹{(
                      item.price * item.quantity
                    ).toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>
            ))}

            {/* COUPON SECTION */}
            <div className="checkout-coupon">
              <h3>
                <Tag size={18} />
                Apply Coupon
              </h3>

              {appliedCoupon ? (
                <div className="applied-coupon">
                  <div>
                    <strong>
                      {appliedCoupon.code}
                    </strong>

                    <p>
                      Coupon successfully applied!
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    aria-label="Remove coupon"
                    title="Remove coupon"
                  >
                    <X size={18} />
                  </button>
                </div>
              ) : (
                <div className="coupon-input-group">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(event) => {
                      setCouponInput(event.target.value);
                      setCouponMessage("");
                      setCouponError(false);
                    }}
                    placeholder="Enter coupon code"
                    disabled={couponLoading || loading}
                  />

                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={couponLoading || loading}
                  >
                    {couponLoading ? "Applying..." : "Apply"}
                  </button>
                </div>
              )}

              {couponMessage && (
                <p
                  className={`coupon-message ${
                    couponError
                      ? "coupon-error"
                      : "coupon-success"
                  }`}
                >
                  {couponMessage}
                </p>
              )}
            </div>

            {/* PRICE DETAILS */}
            <div className="checkout-total-row">
              <span>Subtotal</span>

              <span>
                ₹{cartTotal.toLocaleString("en-IN")}
              </span>
            </div>

            {appliedCoupon && (
              <div className="checkout-total-row discount-row">
                <span>Coupon Discount</span>

                <span>
                  -₹{discountAmount.toLocaleString("en-IN")}
                </span>
              </div>
            )}

            <div className="checkout-total-row">
              <span>Shipping</span>

              <span>
                {shippingPrice === 0
                  ? "FREE"
                  : `₹${shippingPrice}`}
              </span>
            </div>

            <div className="checkout-grand-total">
              <strong>Total</strong>

              <strong>
                ₹{totalPrice.toLocaleString("en-IN")}
              </strong>
            </div>

            <p className="checkout-shipping-note">
              Free shipping on orders above ₹1,999.
            </p>
          </aside>

        </div>
      </main>
    </div>
  );
}

export default Checkout;
