
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  LogOut,
  Package,
  Boxes,
  ShoppingBag,
  Tag,
  AlertTriangle,
  XCircle,
  Truck,
  CheckCircle,
  IndianRupee,
  Wallet,
  TrendingUp,
  Clock,
  Users,
  UserCheck,
  Repeat,
  UserPlus,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import api from "../services/api";
import "./Admin.css";

function Admin() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const [customerStats, setCustomerStats] = useState({
    totalCustomers: 0,
    customersWithOrders: 0,
    repeatCustomers: 0,
    newCustomers: 0,
  });

  const [customersLoading, setCustomersLoading] = useState(true);
  const [customerError, setCustomerError] = useState("");

  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [error, setError] = useState("");
  const [orderError, setOrderError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token || user.role !== "admin") {
      navigate("/login");
      return;
    }

    const fetchProducts = async () => {
      try {
        const response = await api.get("/products", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setProducts(response.data.products || []);
      } catch (err) {
        console.error("Admin product loading error:", err);
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    const fetchOrders = async () => {
      try {
        const response = await api.get("/orders", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setOrders(response.data.orders || []);
      } catch (err) {
        console.error("Admin order loading error:", err);
        setOrderError("Unable to load order statistics.");
      } finally {
        setOrdersLoading(false);
      }
    };

    const fetchCustomerStats = async () => {
      try {
        const response = await api.get("/auth/customer-stats", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setCustomerStats(response.data.customerStats);
        setCustomerError("");
      } catch (err) {
        console.error("Customer statistics loading error:", err);
        setCustomerError("Unable to load customer statistics.");
      } finally {
        setCustomersLoading(false);
      }
    };

    fetchProducts();
    fetchOrders();
    fetchCustomerStats();
  }, [navigate, token, user.role]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // Inventory statistics
  const totalStock = products.reduce(
    (total, product) => total + Number(product.stock || 0),
    0
  );

  const activeProducts = products.filter(
    (product) => product.isActive
  ).length;

  const lowStockProducts = products.filter(
    (product) =>
      Number(product.stock) > 0 &&
      Number(product.stock) <= 5
  );

  const outOfStockProducts = products.filter(
    (product) => Number(product.stock) === 0
  );

  // Order statistics
  const processingOrders = orders.filter(
    (order) => order.orderStatus === "Processing"
  ).length;

  const shippedOrders = orders.filter(
    (order) => order.orderStatus === "Shipped"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.orderStatus === "Delivered"
  ).length;

  // Revenue calculations
  const validOrders = orders.filter(
    (order) => order.orderStatus !== "Cancelled"
  );

  const totalSalesValue = validOrders.reduce(
    (total, order) => total + Number(order.totalPrice || 0),
    0
  );

  const deliveredRevenue = orders
    .filter((order) => order.orderStatus === "Delivered")
    .reduce(
      (total, order) => total + Number(order.totalPrice || 0),
      0
    );

  const processingRevenue = orders
    .filter((order) => order.orderStatus === "Processing")
    .reduce(
      (total, order) => total + Number(order.totalPrice || 0),
      0
    );

  const collectedPayments = validOrders
    .filter((order) => order.paymentStatus === "Paid")
    .reduce(
      (total, order) => total + Number(order.totalPrice || 0),
      0
    );

  // Latest five orders
  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  // Best-selling products
  const productSales = {};

  validOrders.forEach((order) => {
    (order.orderItems || []).forEach((item) => {
      const productId =
        item.product?._id || item.product || item.name;

      const key = String(productId);

      if (!productSales[key]) {
        productSales[key] = {
          name: item.name || "Unknown Product",
          quantity: 0,
          revenue: 0,
        };
      }

      const quantity = Number(item.quantity || 0);
      const price = Number(item.price || 0);

      productSales[key].quantity += quantity;
      productSales[key].revenue += price * quantity;
    });
  });

  const bestSellingProducts = Object.values(productSales)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  // Sales performance for the last 7 days
  const salesChartData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    const dailySales = validOrders
      .filter((order) => {
        const orderDate = new Date(order.createdAt);
        return orderDate >= date && orderDate < nextDate;
      })
      .reduce(
        (total, order) => total + Number(order.totalPrice || 0),
        0
      );

    return {
      date: date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      }),
      sales: Number(dailySales.toFixed(2)),
    };
  });

  const formatPrice = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStockStatus = (stock) => {
    const quantity = Number(stock || 0);

    if (quantity === 0) {
      return {
        label: "Out of Stock",
        className: "admin-stock-out",
      };
    }

    if (quantity <= 5) {
      return {
        label: "Low Stock",
        className: "admin-stock-low",
      };
    }

    return {
      label: "In Stock",
      className: "admin-stock-in",
    };
  };

  const getOrderStatusClass = (status) => {
    switch (status) {
      case "Delivered":
        return "recent-status-delivered";
      case "Shipped":
        return "recent-status-shipped";
      case "Cancelled":
        return "recent-status-cancelled";
      default:
        return "recent-status-processing";
    }
  };

  const getPaymentStatusClass = (status) => {
    switch (status) {
      case "Paid":
        return "recent-payment-paid";
      case "Failed":
        return "recent-payment-failed";
      default:
        return "recent-payment-pending";
    }
  };

  return (
    <div className="admin-page">
      <aside className="admin-sidebar">
        <h2 className="admin-logo">
          THIRANEX<span>.</span>
        </h2>

        <p className="admin-menu-title">MAIN MENU</p>

        <div className="admin-menu-item active">
          <Boxes size={19} />
          Dashboard
        </div>

        <Link to="/admin/products" className="admin-menu-item">
          <Package size={19} />
          Products
        </Link>

        <Link to="/admin/orders" className="admin-menu-item">
          <ShoppingBag size={19} />
          Orders
        </Link>

        <Link to="/admin/coupons" className="admin-menu-item">
          <Tag size={19} />
          Coupons
        </Link>

        <Link to="/admin/customers" className="admin-menu-item">
          <Users size={19} />
          Customers
        </Link>

        <button className="admin-logout" onClick={handleLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <p>ADMIN PANEL</p>
            <h1>Dashboard</h1>
          </div>

          <div className="admin-user">
            <span>Welcome, {user.name || "Admin"}</span>
            <div className="admin-avatar">
              {(user.name || "A").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <section className="admin-welcome">
          <div>
            <h2>Welcome to Thiranex Store!</h2>
            <p>Manage your fashion store from one place.</p>
          </div>
        </section>

        {error && (
          <p className="admin-message admin-error">{error}</p>
        )}

        {/* Inventory Statistics */}
        <section className="admin-stats">
          <div className="admin-stat-card">
            <div className="admin-stat-icon">
              <Package />
            </div>
            <p>Total Products</p>
            <h2>{loading ? "..." : products.length}</h2>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon">
              <Boxes />
            </div>
            <p>Active Products</p>
            <h2>{loading ? "..." : activeProducts}</h2>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-icon">
              <ShoppingBag />
            </div>
            <p>Total Stock Units</p>
            <h2>{loading ? "..." : totalStock}</h2>
          </div>

          <div className="admin-stat-card inventory-alert-card">
            <div className="admin-stat-icon inventory-warning-icon">
              <AlertTriangle />
            </div>
            <p>Low Stock Products</p>
            <h2>{loading ? "..." : lowStockProducts.length}</h2>
          </div>

          <div className="admin-stat-card inventory-alert-card">
            <div className="admin-stat-icon inventory-danger-icon">
              <XCircle />
            </div>
            <p>Out of Stock</p>
            <h2>{loading ? "..." : outOfStockProducts.length}</h2>
          </div>
        </section>

        {/* Inventory Alerts */}
        {!loading &&
          (lowStockProducts.length > 0 ||
            outOfStockProducts.length > 0) && (
            <section className="admin-inventory-alert">
              <div className="admin-inventory-alert-heading">
                <AlertTriangle size={21} />
                <h3>Inventory Attention Required</h3>
              </div>

              <p>
                {lowStockProducts.length} product(s) have low stock
                and {outOfStockProducts.length} product(s) are out of stock.
                Please review your inventory.
              </p>

              <Link to="/admin/products">
                Manage Inventory
              </Link>
            </section>
          )}

        {/* Order Statistics */}
        <section className="admin-order-stats">
          <div className="admin-section-heading">
            <div>
              <p>ORDER OVERVIEW</p>
              <h2>Order Statistics</h2>
            </div>

            <Link to="/admin/orders" className="admin-view-store">
              Manage Orders
            </Link>
          </div>

          {orderError && (
            <p className="admin-message admin-error">{orderError}</p>
          )}

          <div className="admin-stats">
            <div className="admin-stat-card">
              <div className="admin-stat-icon">
                <ShoppingBag />
              </div>
              <p>Total Orders</p>
              <h2>{ordersLoading ? "..." : orders.length}</h2>
            </div>

            <div className="admin-stat-card">
              <div className="admin-stat-icon">
                <Package />
              </div>
              <p>Processing Orders</p>
              <h2>{ordersLoading ? "..." : processingOrders}</h2>
            </div>

            <div className="admin-stat-card">
              <div className="admin-stat-icon">
                <Truck />
              </div>
              <p>Shipped Orders</p>
              <h2>{ordersLoading ? "..." : shippedOrders}</h2>
            </div>

            <div className="admin-stat-card">
              <div className="admin-stat-icon">
                <CheckCircle />
              </div>
              <p>Delivered Orders</p>
              <h2>{ordersLoading ? "..." : deliveredOrders}</h2>
            </div>
          </div>
        </section>

        {/* Customer Statistics */}
        <section className="admin-customer-section">
          <div className="admin-section-heading">
            <div>
              <p>CUSTOMER OVERVIEW</p>
              <h2>Customer Statistics</h2>
            </div>
          </div>

          {customerError ? (
            <p className="admin-message admin-error">{customerError}</p>
          ) : (
            <div className="admin-stats">
              <div className="admin-stat-card">
                <div className="admin-stat-icon">
                  <Users />
                </div>
                <p>Total Customers</p>
                <h2>
                  {customersLoading ? "..." : customerStats.totalCustomers}
                </h2>
              </div>

              <div className="admin-stat-card">
                <div className="admin-stat-icon">
                  <UserCheck />
                </div>
                <p>Customers with Orders</p>
                <h2>
                  {customersLoading
                    ? "..."
                    : customerStats.customersWithOrders}
                </h2>
              </div>

              <div className="admin-stat-card">
                <div className="admin-stat-icon">
                  <Repeat />
                </div>
                <p>Repeat Customers</p>
                <h2>
                  {customersLoading ? "..." : customerStats.repeatCustomers}
                </h2>
              </div>

              <div className="admin-stat-card">
                <div className="admin-stat-icon">
                  <UserPlus />
                </div>
                <p>New Customers (30 Days)</p>
                <h2>
                  {customersLoading ? "..." : customerStats.newCustomers}
                </h2>
              </div>
            </div>
          )}
        </section>

        {/* Revenue Statistics */}
        <section className="admin-revenue-section">
          <div className="admin-section-heading">
            <div>
              <p>FINANCIAL OVERVIEW</p>
              <h2>Revenue Statistics</h2>
            </div>
          </div>

          {orderError ? (
            <p className="admin-message admin-error">
              Revenue statistics are unavailable.
            </p>
          ) : (
            <div className="admin-stats">
              <div className="admin-stat-card revenue-card">
                <div className="admin-stat-icon">
                  <IndianRupee />
                </div>
                <p>Total Sales Value</p>
                <h2 className="revenue-amount">
                  {ordersLoading ? "..." : formatPrice(totalSalesValue)}
                </h2>
                <span>Excludes cancelled orders</span>
              </div>

              <div className="admin-stat-card revenue-card">
                <div className="admin-stat-icon">
                  <CheckCircle />
                </div>
                <p>Delivered Order Value</p>
                <h2 className="revenue-amount">
                  {ordersLoading ? "..." : formatPrice(deliveredRevenue)}
                </h2>
                <span>Value of delivered orders</span>
              </div>

              <div className="admin-stat-card revenue-card">
                <div className="admin-stat-icon">
                  <TrendingUp />
                </div>
                <p>Processing Order Value</p>
                <h2 className="revenue-amount">
                  {ordersLoading ? "..." : formatPrice(processingRevenue)}
                </h2>
                <span>Value of processing orders</span>
              </div>

              <div className="admin-stat-card revenue-card">
                <div className="admin-stat-icon">
                  <Wallet />
                </div>
                <p>Collected Payments</p>
                <h2 className="revenue-amount">
                  {ordersLoading ? "..." : formatPrice(collectedPayments)}
                </h2>
                <span>Paid, non-cancelled orders</span>
              </div>
            </div>
          )}
        </section>

        {/* Recent Orders */}
        <section className="admin-recent-orders">

          {/* Sales Performance Chart */}
          <section className="admin-sales-section">
            <div className="admin-section-heading">
              <div>
                <p>SALES ANALYTICS</p>
                <h2>Sales Performance</h2>
              </div>
              <span className="admin-sales-period">Last 7 Days</span>
            </div>

            {/* Best-Selling Products */}
            <section className="admin-best-selling">
              <div className="admin-section-heading">
                <div>
                  <p>PRODUCT PERFORMANCE</p>
                  <h2>Best-Selling Products</h2>
                </div>
                <Link to="/admin/products" className="admin-view-store">
                  Manage Products
                </Link>
              </div>

              {ordersLoading ? (
                <p className="admin-message">Loading product sales...</p>
              ) : orderError ? (
                <p className="admin-message admin-error">
                  Unable to load product sales.
                </p>
              ) : bestSellingProducts.length === 0 ? (
                <p className="admin-message">
                  No product sales available yet.
                </p>
              ) : (
                <div className="admin-table-wrapper">
                  <table className="admin-table best-selling-table">
                    <thead>
                      <tr>
                        <th>Rank</th>
                        <th>Product</th>
                        <th>Units Sold</th>
                        <th>Total Sales Value</th>
                      </tr>
                    </thead>

                    <tbody>
                      {bestSellingProducts.map((product, index) => (
                        <tr key={`${product.name}-${index}`}>
                          <td>
                            <span className="best-selling-rank">
                              #{index + 1}
                            </span>
                          </td>
                          <td className="best-selling-name">
                            {product.name}
                          </td>
                          <td>{product.quantity}</td>
                          <td className="best-selling-revenue">
                            {formatPrice(product.revenue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {ordersLoading ? (
              <p className="admin-message">Loading sales data...</p>
            ) : orderError ? (
              <p className="admin-message admin-error">
                Unable to load sales data.
              </p>
            ) : (
              <div className="admin-sales-chart">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={salesChartData}
                    margin={{ top: 15, right: 15, left: 5, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis dataKey="date" />

                    <YAxis
                      tickFormatter={(value) =>
                        `₹${Number(value).toLocaleString("en-IN")}`
                      }
                    />

                    <Tooltip
                      formatter={(value) => [
                        formatPrice(value),
                        "Sales",
                      ]}
                    />

                    <Bar
                      dataKey="sales"
                      fill="#b58a55"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          <div className="admin-section-heading">
            <div>
              <p>RECENT ACTIVITY</p>
              <h2>Recent Orders</h2>
            </div>

            <Link to="/admin/orders" className="admin-view-store">
              View All Orders
            </Link>
          </div>

          {ordersLoading ? (
            <p className="admin-message">Loading recent orders...</p>
          ) : orderError ? (
            <p className="admin-message admin-error">
              Unable to load recent orders.
            </p>
          ) : recentOrders.length === 0 ? (
            <p className="admin-message">No orders have been placed yet.</p>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table recent-orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Order Status</th>
                    <th>Payment Status</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td className="recent-order-id">
                        #{String(order._id).slice(-8).toUpperCase()}
                      </td>

                      <td>
                        {order.shippingAddress?.fullName ||
                          order.user?.name ||
                          "Customer"}
                      </td>

                      <td>{formatDate(order.createdAt)}</td>

                      <td className="recent-order-amount">
                        {formatPrice(order.totalPrice)}
                      </td>

                      <td>
                        <span
                          className={`recent-order-badge ${getOrderStatusClass(
                            order.orderStatus
                          )}`}
                        >
                          {order.orderStatus || "Processing"}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`recent-order-badge ${getPaymentStatusClass(
                            order.paymentStatus
                          )}`}
                        >
                          {order.paymentStatus || "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Product Management Table */}
        <section className="admin-products">
          <div className="admin-section-heading">
            <div>
              <p>STORE INVENTORY</p>
              <h2>Product Management</h2>
            </div>

            <Link to="/" className="admin-view-store">
              View Store
            </Link>
          </div>

          {loading ? (
            <p className="admin-message">Loading products...</p>
          ) : error ? (
            <p className="admin-message admin-error">{error}</p>
          ) : products.length === 0 ? (
            <p className="admin-message">No products available.</p>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Stock Status</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((product) => {
                    const stockStatus = getStockStatus(product.stock);

                    return (
                      <tr key={product._id}>
                        <td className="admin-product-name">
                          <img
                            src={
                              product.image ||
                              "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200"
                            }
                            alt={product.name}
                          />
                          {product.name}
                        </td>

                        <td>{product.category}</td>

                        <td>
                          ₹{Number(product.price).toLocaleString("en-IN")}
                        </td>

                        <td>{product.stock}</td>

                        <td>
                          <span
                            className={`admin-stock-status ${stockStatus.className}`}
                          >
                            {stockStatus.label}
                          </span>
                        </td>

                        <td>
                          <span className="admin-status">
                            {product.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Admin;
