
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Users,
  ArrowLeft,
  LogOut,
  Mail,
  CalendarDays,
  ShoppingBag,
  IndianRupee,
  Eye,
} from "lucide-react";
import api from "../services/api";
import "./CustomerDetails.css";

function CustomerDetails() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token || user.role !== "admin") {
      navigate("/login");
      return;
    }

    const fetchCustomerDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/auth/customers/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setCustomer(response.data.customer);
        setOrders(response.data.orders || []);
      } catch (err) {
        console.error("Customer details loading error:", err);
        setError(
          err.response?.data?.message ||
            "Unable to load customer details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCustomerDetails();
  }, [navigate, token, user.role, id]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatPrice = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const getOrderStatusClass = (status) => {
    switch (status) {
      case "Delivered":
        return "customer-order-delivered";
      case "Shipped":
        return "customer-order-shipped";
      case "Cancelled":
        return "customer-order-cancelled";
      default:
        return "customer-order-processing";
    }
  };

  const getPaymentStatusClass = (status) => {
    switch (status) {
      case "Paid":
        return "customer-payment-paid";
      case "Failed":
        return "customer-payment-failed";
      default:
        return "customer-payment-pending";
    }
  };

  return (
    <div className="customer-details-page">
      <aside className="customer-details-sidebar">
        <h2 className="customer-details-logo">
          THIRANEX<span>.</span>
        </h2>

        <p className="customer-details-menu-title">MAIN MENU</p>

        <Link to="/admin" className="customer-details-menu-item">
          <ArrowLeft size={19} />
          Dashboard
        </Link>

        <Link
          to="/admin/customers"
          className="customer-details-menu-item active"
        >
          <Users size={19} />
          Customers
        </Link>

        <button
          className="customer-details-logout"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      <main className="customer-details-main">
        <header className="customer-details-header">
          <div>
            <p>ADMIN PANEL</p>
            <h1>Customer Details</h1>
          </div>

          <div className="customer-details-admin">
            Welcome, {user.name || "Admin"}
          </div>
        </header>

        <Link
          to="/admin/customers"
          className="customer-details-back"
        >
          <ArrowLeft size={17} />
          Back to Customers
        </Link>

        {loading ? (
          <p className="customer-details-message">
            Loading customer details...
          </p>
        ) : error ? (
          <p className="customer-details-message customer-details-error">
            {error}
          </p>
        ) : customer ? (
          <>
            <section className="customer-profile-card">
              <div className="customer-profile-avatar">
                {(customer.name || "C").charAt(0).toUpperCase()}
              </div>

              <div className="customer-profile-info">
                <p>CUSTOMER PROFILE</p>
                <h2>{customer.name}</h2>

                <div className="customer-profile-meta">
                  <span>
                    <Mail size={16} />
                    {customer.email}
                  </span>

                  <span>
                    <CalendarDays size={16} />
                    Joined {formatDate(customer.createdAt)}
                  </span>
                </div>
              </div>
            </section>

            <section className="customer-details-stats">
              <div className="customer-details-stat-card">
                <div className="customer-details-stat-icon">
                  <ShoppingBag />
                </div>
                <p>Total Orders</p>
                <h2>{orders.length}</h2>
              </div>

              <div className="customer-details-stat-card">
                <div className="customer-details-stat-icon">
                  <IndianRupee />
                </div>
                <p>Total Order Value</p>
                <h2>
                  {formatPrice(
                    orders
                      .filter((order) => order.orderStatus !== "Cancelled")
                      .reduce(
                        (total, order) =>
                          total + Number(order.totalPrice || 0),
                        0
                      )
                  )}
                </h2>
              </div>
            </section>

            <section className="customer-order-history">
              <div className="customer-order-heading">
                <div>
                  <p>ORDER RECORDS</p>
                  <h2>Customer Order History</h2>
                </div>

                <span>{orders.length} Orders</span>
              </div>

              {orders.length === 0 ? (
                <p className="customer-details-message">
                  This customer has not placed any orders yet.
                </p>
              ) : (
                <div className="customer-orders-table-wrapper">
                  <table className="customer-orders-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Order Date</th>
                        <th>Amount</th>
                        <th>Payment</th>
                        <th>Order Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {orders.map((order) => (
                        <tr key={order._id}>
                          <td className="customer-order-id">
                            #{String(order._id)
                              .slice(-8)
                              .toUpperCase()}
                          </td>

                          <td>
                            {formatDate(order.createdAt)}
                          </td>

                          <td className="customer-order-amount">
                            {formatPrice(order.totalPrice)}
                          </td>

                          <td>
                            <span
                              className={`customer-order-badge ${getPaymentStatusClass(
                                order.paymentStatus
                              )}`}
                            >
                              {order.paymentStatus || "Pending"}
                            </span>
                          </td>

                          <td>
                            <span
                              className={`customer-order-badge ${getOrderStatusClass(
                                order.orderStatus
                              )}`}
                            >
                              {order.orderStatus || "Processing"}
                            </span>
                          </td>

                          <td>
                            <button
                              className="customer-order-view-button"
                              onClick={() =>
                                navigate(`/order-details/${order._id}`)
                              }
                            >
                              <Eye size={15} />
                              View Order
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
}

export default CustomerDetails;
