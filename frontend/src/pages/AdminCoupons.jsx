
import { useEffect, useState } from "react";
import { Plus, Trash2, Tag, RefreshCw } from "lucide-react";
import api from "../services/api";
import "./AdminCoupons.css";

function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    code: "",
    description: "",
    discountType: "percentage",
    discountValue: "",
    minimumOrderAmount: 0,
    maximumDiscount: "",
    expiryDate: "",
    usageLimit: "",
  });

  const getConfig = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const response = await api.get("/coupons", getConfig());
      setCoupons(response.data.coupons || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load coupons.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);

    try {
      const couponData = {
        ...form,
        code: form.code.trim().toUpperCase(),
        discountValue: Number(form.discountValue),
        minimumOrderAmount: Number(form.minimumOrderAmount),
        maximumDiscount:
          form.maximumDiscount === "" ? null : Number(form.maximumDiscount),
        usageLimit: form.usageLimit === "" ? null : Number(form.usageLimit),
        expiryDate: new Date(form.expiryDate).toISOString(),
      };

      await api.post("/coupons", couponData, getConfig());

      setMessage("Coupon created successfully!");
      setForm({
        code: "",
        description: "",
        discountType: "percentage",
        discountValue: "",
        minimumOrderAmount: 0,
        maximumDiscount: "",
        expiryDate: "",
        usageLimit: "",
      });

      await fetchCoupons();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create coupon.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this coupon?")) {
      return;
    }

    try {
      await api.delete(`/coupons/${id}`, getConfig());
      setMessage("Coupon deleted successfully!");
      await fetchCoupons();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete coupon.");
    }
  };

  const handleToggle = async (coupon) => {
    try {
      await api.put(
        `/coupons/${coupon._id}`,
        { isActive: !coupon.isActive },
        getConfig()
      );
      setMessage("Coupon status updated.");
      await fetchCoupons();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update coupon.");
    }
  };

  return (
    <div className="admin-coupons-page">
      <div className="admin-coupons-header">
        <div>
          <span className="admin-coupons-eyebrow">PROMOTIONS</span>
          <h1>Coupon Management</h1>
          <p>Create and manage store discount coupons.</p>
        </div>

        <button className="coupon-refresh-btn" onClick={fetchCoupons}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {message && <div className="coupon-alert success">{message}</div>}
      {error && <div className="coupon-alert error">{error}</div>}

      <section className="coupon-create-card">
        <h2><Plus size={20} /> Create New Coupon</h2>

        <form onSubmit={handleCreate}>
          <div className="coupon-form-grid">
            <label>
              Coupon Code *
              <input
                name="code"
                value={form.code}
                onChange={handleChange}
                placeholder="EXAMPLE10"
                required
              />
            </label>

            <label>
              Description
              <input
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Discount description"
              />
            </label>

            <label>
              Discount Type *
              <select
                name="discountType"
                value={form.discountType}
                onChange={handleChange}
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
              </select>
            </label>

            <label>
              Discount Value *
              <input
                type="number"
                name="discountValue"
                value={form.discountValue}
                onChange={handleChange}
                min="1"
                max={form.discountType === "percentage" ? "100" : undefined}
                required
              />
            </label>

            <label>
              Minimum Order Amount (₹)
              <input
                type="number"
                name="minimumOrderAmount"
                value={form.minimumOrderAmount}
                onChange={handleChange}
                min="0"
              />
            </label>

            <label>
              Maximum Discount (₹)
              <input
                type="number"
                name="maximumDiscount"
                value={form.maximumDiscount}
                onChange={handleChange}
                min="0"
                placeholder="Optional"
              />
            </label>

            <label>
              Expiry Date *
              <input
                type="date"
                name="expiryDate"
                value={form.expiryDate}
                onChange={handleChange}
                min={new Date().toISOString().split("T")[0]}
                required
              />
            </label>

            <label>
              Usage Limit
              <input
                type="number"
                name="usageLimit"
                value={form.usageLimit}
                onChange={handleChange}
                min="1"
                placeholder="Unlimited if empty"
              />
            </label>
          </div>

          <button className="coupon-create-btn" type="submit" disabled={saving}>
            <Plus size={17} />
            {saving ? "Creating..." : "Create Coupon"}
          </button>
        </form>
      </section>

      <section className="coupon-list-section">
        <div className="coupon-list-heading">
          <h2><Tag size={20} /> Existing Coupons</h2>
          <span>{coupons.length} coupons</span>
        </div>

        {loading ? (
          <p className="coupon-empty">Loading coupons...</p>
        ) : coupons.length === 0 ? (
          <p className="coupon-empty">No coupons found.</p>
        ) : (
          <div className="coupon-table-wrapper">
            <table className="coupon-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Minimum Order</th>
                  <th>Usage</th>
                  <th>Expiry</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {coupons.map((coupon) => (
                  <tr key={coupon._id}>
                    <td>
                      <strong>{coupon.code}</strong>
                      <small>{coupon.description}</small>
                    </td>

                    <td>
                      {coupon.discountType === "percentage"
                        ? `${coupon.discountValue}%`
                        : `₹${coupon.discountValue}`}
                    </td>

                    <td>₹{coupon.minimumOrderAmount}</td>

                    <td>
                      {coupon.usedCount} / {coupon.usageLimit ?? "Unlimited"}
                    </td>

                    <td>
                      {new Date(coupon.expiryDate).toLocaleDateString()}
                    </td>

                    <td>
                      <button
                        className={`coupon-status ${
                          coupon.isActive ? "active" : "inactive"
                        }`}
                        onClick={() => handleToggle(coupon)}
                      >
                        {coupon.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>

                    <td>
                      <button
                        className="coupon-delete-btn"
                        onClick={() => handleDelete(coupon._id)}
                        title="Delete coupon"
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminCoupons;
