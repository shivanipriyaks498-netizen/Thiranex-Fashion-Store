
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Users,
  Search,
  ArrowLeft,
  LogOut,
  CalendarDays,
  Eye,
} from "lucide-react";
import api from "../services/api";
import "./Customers.css";

function Customers() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token || user.role !== "admin") {
      navigate("/login");
      return;
    }

    const fetchCustomers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/auth/customers", {
          params: search.trim()
            ? { search: search.trim() }
            : {},
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setCustomers(response.data.customers || []);
      } catch (err) {
        console.error("Customer loading error:", err);
        setError("Unable to load customers. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, [navigate, token, user.role, search]);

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

  return (
    <div className="customers-page">
      <aside className="customers-sidebar">
        <h2 className="customers-logo">
          THIRANEX<span>.</span>
        </h2>

        <p className="customers-menu-title">MAIN MENU</p>

        <Link to="/admin" className="customers-menu-item">
          <ArrowLeft size={19} />
          Dashboard
        </Link>

        <Link
          to="/admin/customers"
          className="customers-menu-item active"
        >
          <Users size={19} />
          Customers
        </Link>

        <button className="customers-logout" onClick={handleLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      <main className="customers-main">
        <header className="customers-header">
          <div>
            <p>ADMIN PANEL</p>
            <h1>Customer Management</h1>
          </div>

          <div className="customers-admin">
            Welcome, {user.name || "Admin"}
          </div>
        </header>

        <section className="customers-welcome">
          <div>
            <h2>Manage Your Customers</h2>
            <p>View and search registered customers.</p>
          </div>

          <div className="customers-total">
            <Users size={24} />
            <div>
              <span>Total Customers</span>
              <h2>{loading ? "..." : customers.length}</h2>
            </div>
          </div>
        </section>

        <section className="customers-content">
          <div className="customers-section-heading">
            <div>
              <p>CUSTOMER DATABASE</p>
              <h2>Registered Customers</h2>
            </div>
          </div>

          <div className="customers-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search by customer name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {error ? (
            <p className="customers-message customers-error">
              {error}
            </p>
          ) : loading ? (
            <p className="customers-message">
              Loading customers...
            </p>
          ) : customers.length === 0 ? (
            <p className="customers-message">
              No customers found.
            </p>
          ) : (
            <div className="customers-table-wrapper">
              <table className="customers-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Email Address</th>
                    <th>Registration Date</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer._id}>
                      <td>
                        <div className="customer-name-cell">
                          <div className="customer-avatar">
                            {(customer.name || "C")
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                          <strong>{customer.name}</strong>
                        </div>
                      </td>

                      <td>{customer.email}</td>

                      <td>
                        <span className="customer-date">
                          <CalendarDays size={15} />
                          {formatDate(customer.createdAt)}
                        </span>
                      </td>

                      <td>
                        <button
                          className="customer-view-button"
                          onClick={() =>
                            navigate(`/admin/customers/${customer._id}`)
                          }
                        >
                          <Eye size={15} />
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Customers;
