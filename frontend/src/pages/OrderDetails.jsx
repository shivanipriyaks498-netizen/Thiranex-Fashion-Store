
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Package,
  MapPin,
  CreditCard,
  CheckCircle,
  Truck,
  Tag,
  CalendarDays,
} from "lucide-react";
import api from "../services/api";
import "./OrderDetails.css";

function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await api.get(`/orders/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setOrder(response.data.order || response.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load order details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="order-details-message">
        Loading order details...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-details-message">
        <h2>{error || "Order not found"}</h2>
        <Link to="/my-orders">Back to My Orders</Link>
      </div>
    );
  }

  const steps = ["Processing", "Shipped", "Delivered"];

  const currentStep = steps.indexOf(order.orderStatus);

  const isCancelled = order.orderStatus === "Cancelled";

  const discountAmount = Number(order.discountAmount || 0);
  const hasCoupon = Boolean(order.couponCode);

  const formatPrice = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const paymentStatus = order.paymentStatus || "Pending";

  return (
    <div className="order-details-page">

      <header className="order-details-header">
        <Link to="/" className="order-details-logo">
          THIRANEX<span>.</span>
        </Link>

        <Link to="/my-orders">My Orders</Link>
      </header>

      <main className="order-details-container">

        <Link to="/my-orders" className="order-details-back">
          <ArrowLeft size={17} />
          Back to My Orders
        </Link>

        {/* PAGE HEADING */}
        <div className="order-details-title">
          <div>
            <p>YOUR PURCHASE</p>
            <h1>Order Details</h1>
          </div>

          <span
            className={`details-status ${
              isCancelled ? "cancelled" : ""
            }`}
          >
            {order.orderStatus || "Processing"}
          </span>
        </div>

        {/* ORDER INFORMATION */}
        <section className="tracking-card">
          <h2>
            <Package size={21} />
            Order Information
          </h2>

          <div className="details-total-row">
            <span>Order ID</span>
            <strong>{order._id}</strong>
          </div>

          <div className="details-total-row">
            <span>
              <CalendarDays size={16} />
              Order Date
            </span>
            <strong>{formatDate(order.createdAt)}</strong>
          </div>
        </section>

        {/* ORDER TRACKING */}
        <section className="tracking-card">
          <h2>
            <Truck size={21} />
            Order Tracking
          </h2>

          {isCancelled ? (
            <p className="cancelled-message">
              This order has been cancelled.
            </p>
          ) : (
            <div className="tracking-steps">
              {steps.map((step, index) => (
                <div
                  className={`tracking-step ${
                    currentStep >= index ? "active" : ""
                  }`}
                  key={step}
                >
                  <div className="tracking-icon">
                    <CheckCircle size={22} />
                  </div>

                  <strong>{step}</strong>
                </div>
              ))}
            </div>
          )}

          <p className="tracking-note">
            Order placed on {formatDate(order.createdAt)}
          </p>
        </section>

        <div className="order-details-grid">

          {/* ORDERED PRODUCTS */}
          <section className="details-card">
            <h2>
              <Package size={20} />
              Ordered Products
            </h2>

            {order.orderItems?.map((item, index) => (
              <div
                className="details-product"
                key={item.product || index}
              >
                {item.image && (
                  <img src={item.image} alt={item.name} />
                )}

                <div className="details-product-info">
                  <strong>{item.name}</strong>

                  <span>Quantity: {item.quantity}</span>

                  <span>{formatPrice(item.price)} each</span>
                </div>

                <strong>
                  {formatPrice(
                    Number(item.price) * Number(item.quantity)
                  )}
                </strong>
              </div>
            ))}
          </section>

          <div className="details-side">

            {/* DELIVERY ADDRESS */}
            <section className="details-card">
              <h2>
                <MapPin size={20} />
                Delivery Address
              </h2>

              <div className="delivery-address">
                <strong>
                  {order.shippingAddress?.fullName}
                </strong>

                <p>{order.shippingAddress?.phone}</p>

                <p>{order.shippingAddress?.address}</p>

                <p>
                  {order.shippingAddress?.city},{" "}
                  {order.shippingAddress?.state}
                </p>

                <p>{order.shippingAddress?.postalCode}</p>
              </div>
            </section>

            {/* PAYMENT SUMMARY */}
            <section className="details-card payment-card">
              <h2>
                <CreditCard size={20} />
                Payment Summary
              </h2>

              <div className="details-total-row">
                <span>Subtotal</span>
                <span>{formatPrice(order.itemsPrice)}</span>
              </div>

              {hasCoupon && (
                <>
                  <div className="applied-order-coupon">
                    <div>
                      <Tag size={16} />
                      <span>Coupon Applied</span>
                    </div>

                    <strong>{order.couponCode}</strong>
                  </div>

                  <div className="details-total-row discount-row">
                    <span>Discount</span>
                    <span>
                      - {formatPrice(discountAmount)}
                    </span>
                  </div>
                </>
              )}

              <div className="details-total-row">
                <span>Shipping</span>
                <span>{formatPrice(order.shippingPrice)}</span>
              </div>

              <div className="details-total-row grand-total">
                <strong>Order Total</strong>
                <strong>{formatPrice(order.totalPrice)}</strong>
              </div>

              <div className="details-total-row">
                <span>Payment Method</span>
                <strong>{order.paymentMethod || "COD"}</strong>
              </div>

              <div className="details-total-row">
                <span>Payment Status</span>

                <strong
                  className={`payment-status ${
                    paymentStatus.toLowerCase()
                  }`}
                >
                  {paymentStatus}
                </strong>
              </div>

              <p className="tracking-note">
                {paymentStatus === "Paid"
                  ? "Payment successfully recorded."
                  : paymentStatus === "Pending"
                    ? "Payment is pending."
                    : `Payment status: ${paymentStatus}`}
              </p>
            </section>

          </div>
        </div>
      </main>
    </div>
  );
}

export default OrderDetails;
