
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Package,
  ArrowLeft,
  ShoppingBag,
  CreditCard,
  CalendarDays,
  CheckCircle,
} from "lucide-react";
import api from "../services/api";
import "./MyOrders.css";

function MyOrders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await api.get("/orders/myorders", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = response.data;

        setOrders(
          Array.isArray(data)
            ? data
            : Array.isArray(data.orders)
              ? data.orders
              : []
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load your orders. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [navigate]);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("en-IN");
  };

  const getStatusClass = (status) => {
    return status?.toLowerCase().replace(/\s+/g, "-") || "processing";
  };

  if (loading) {
    return (
      <div className="my-orders-message">
        Loading your orders...
      </div>
    );
  }

  return (
    <div className="my-orders-page">
      <header className="my-orders-header">
        <Link to="/" className="my-orders-logo">
          THIRANEX<span>.</span>
        </Link>

        <Link to="/cart" className="my-orders-cart">
          <ShoppingBag size={20} />
          Shopping Bag
        </Link>
      </header>

      <main className="my-orders-container">
        <Link to="/" className="my-orders-back">
          <ArrowLeft size={17} />
          Continue Shopping
        </Link>

        <div className="my-orders-heading">
          <p>YOUR ACCOUNT</p>
          <h1>My Orders</h1>
          <span>View and track all your purchases.</span>
        </div>

        {error && (
          <div className="my-orders-error">
            {error}
          </div>
        )}

        {!error && orders.length === 0 ? (
          <div className="no-orders">
            <Package size={55} />

            <h2>No orders yet</h2>

            <p>
              Your orders will appear here after you make a purchase.
            </p>

            <Link to="/">
              Start Shopping
            </Link>
          </div>
        ) : (
          !error && (
            <div className="orders-list">
              {orders.map((order) => (
                <div className="order-card" key={order._id}>

                  {/* ORDER HEADER */}
                  <div className="order-card-header">
                    <div>
                      <p>ORDER ID</p>
                      <strong>{order._id}</strong>
                    </div>

                    <span
                      className={`order-status ${getStatusClass(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus || "Processing"}
                    </span>
                  </div>

                  {/* ORDER INFORMATION */}
                  <div className="order-card-info">
                    <div>
                      <CalendarDays size={17} />
                      <span>Order Date</span>
                      <strong>
                        {formatDate(order.createdAt)}
                      </strong>
                    </div>

                    <div>
                      <CreditCard size={17} />
                      <span>Payment Method</span>
                      <strong>
                        {order.paymentMethod || "COD"}
                      </strong>
                    </div>

                    <div>
                      <CheckCircle size={17} />
                      <span>Payment Status</span>
                      <strong
                        className={`payment-status ${getStatusClass(
                          order.paymentStatus
                        )}`}
                      >
                        {order.paymentStatus || "Pending"}
                      </strong>
                    </div>

                    <div>
                      <ShoppingBag size={17} />
                      <span>Total Amount</span>
                      <strong>
                        ₹{formatPrice(order.totalPrice)}
                      </strong>
                    </div>
                  </div>

                  {/* ORDER ITEMS */}
                  <div className="order-items-preview">
                    <h3>Items Ordered</h3>

                    {order.orderItems?.map((item, index) => (
                      <div
                        className="order-item"
                        key={item.product || index}
                      >
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name || "Product"}
                          />
                        )}

                        <div>
                          <strong>
                            {item.name || "Product"}
                          </strong>

                          <span>
                            Quantity: {item.quantity}
                          </span>
                        </div>

                        <strong>
                          ₹{formatPrice(
                            Number(item.price) *
                            Number(item.quantity)
                          )}
                        </strong>
                      </div>
                    ))}
                  </div>

                  {/* VIEW DETAILS */}
                  <div className="order-card-footer">
                    <Link
                      to={`/order-details/${order._id}`}
                      className="view-order-details"
                    >
                      View Order Details →
                    </Link>
                  </div>

                </div>
              ))}
            </div>
          )
        )}
      </main>
    </div>
  );
}

export default MyOrders;
