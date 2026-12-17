
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  RefreshCw,
  Eye,
  AlertCircle,
} from "lucide-react";
import api from "../services/api";
import "./AdminOrders.css";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const token = localStorage.getItem("token");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/orders", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = response.data;
      setOrders(
        Array.isArray(data)
          ? data
          : data.orders || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      setError("");

      await api.put(
        `/orders/${orderId}/status`,
        { orderStatus: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      await fetchOrders();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update order status."
      );
    } finally {
      setUpdatingId("");
    }
  };

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  if (loading) {
    return (
      <div className="admin-orders-message">
        <RefreshCw className="loading-icon" />
        <p>Loading customer orders...</p>
      </div>
    );
  }

  return (
    <div className="admin-orders-page">
      <div className="admin-orders-header">
        <div>
          <p className="admin-orders-eyebrow">THIRANEX ADMIN</p>
          <h1>Order Management</h1>
          <p>View and manage customer orders.</p>
        </div>

        <button
          className="refresh-orders-button"
          onClick={fetchOrders}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="admin-orders-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="admin-orders-summary">
        <div className="admin-orders-stat">
          <Package size={22} />
          <div>
            <span>Total Orders</span>
            <strong>{orders.length}</strong>
          </div>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="admin-orders-empty">
          <Package size={42} />
          <h2>No Orders Yet</h2>
          <p>Customer orders will appear here.</p>
        </div>
      ) : (
        <div className="admin-orders-table-wrapper">
          <table className="admin-orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td>
                    <strong>#{order._id.slice(-8).toUpperCase()}</strong>
                  </td>

                  <td>
                    <div className="admin-order-customer">
                      <strong>
                        {order.user?.name || "Customer"}
                      </strong>
                      <span>{order.user?.email || ""}</span>
                    </div>
                  </td>

                  <td>{formatDate(order.createdAt)}</td>

                  <td>
                    <strong>{formatPrice(order.totalPrice)}</strong>
                  </td>

                  <td>{order.paymentMethod || "COD"}</td>

                  <td>
                    <select
                      className={`order-status-select status-${order.orderStatus?.toLowerCase()}`}
                      value={order.orderStatus}
                      disabled={
                        updatingId === order._id ||
                        ["Delivered", "Cancelled"].includes(
                          order.orderStatus
                        )
                      }
                      onChange={(e) =>
                        handleStatusChange(order._id, e.target.value)
                      }
                    >
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>

                  <td>
                    <Link
                      to={`/order-details/${order._id}`}
                      className="admin-view-order"
                    >
                      <Eye size={16} />
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;
