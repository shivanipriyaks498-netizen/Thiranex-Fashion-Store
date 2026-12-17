
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Pencil, Trash2, X, ImagePlus } from "lucide-react";
import api from "../services/api";
import "./Products.css";

const initialForm = {
  name: "",
  description: "",
  price: "",
  category: "Men",
  brand: "Thiranex",
  sizes: "",
  colors: "",
  image: "",
  stock: "",
};

function Products() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const fetchProducts = async () => {
    try {
      const response = await api.get("/products");
      setProducts(response.data.products || []);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Unable to load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token || user.role !== "admin") {
      navigate("/login");
      return;
    }

    fetchProducts();
  }, [navigate, token, user.role]);

  useEffect(() => {
    if (!selectedImage) {
      setImagePreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(selectedImage);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [selectedImage]);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setSelectedImage(file);
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData(initialForm);
    setSelectedImage(null);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const handleEdit = (product) => {
    setEditingId(product._id);

    setFormData({
      name: product.name || "",
      description: product.description || "",
      price: product.price ?? "",
      category: product.category || "Men",
      brand: product.brand || "Thiranex",
      sizes: (product.sizes || []).join(", "),
      colors: (product.colors || []).join(", "),
      image: product.image || "",
      stock: product.stock ?? 0,
    });

    setSelectedImage(null);
    setError("");
    setMessage("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      let uploadedImageUrl = formData.image;

      // Upload selected image to Cloudinary first
      if (selectedImage) {
        setUploading(true);

        const imageData = new FormData();
        imageData.append("image", selectedImage);

        const uploadResponse = await api.post(
          "/products/upload",
          imageData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );

        uploadedImageUrl = uploadResponse.data.imageUrl;
        setUploading(false);
      }

      const productData = {
        ...formData,
        image: uploadedImageUrl,
        price: Number(formData.price),
        stock: Number(formData.stock),
        sizes: formData.sizes
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        colors: formData.colors
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };

      if (editingId) {
        await api.put(
          `/products/${editingId}`,
          productData,
          authConfig
        );
        setMessage("Product updated successfully!");
      } else {
        await api.post("/products", productData, authConfig);
        setMessage("Product added successfully!");
      }

      setFormData(initialForm);
      setSelectedImage(null);
      setEditingId(null);
      setShowForm(false);

      await fetchProducts();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
        "Unable to save product. Please check your details."
      );
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  const handleDelete = async (productId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await api.delete(`/products/${productId}`, authConfig);
      setMessage("Product deleted successfully!");
      await fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete product."
      );
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(initialForm);
    setSelectedImage(null);
    setError("");
  };

  return (
    <div className="products-admin-page">
      <header className="products-admin-header">
        <Link to="/admin" className="products-back-link">
          <ArrowLeft size={18} />
          Dashboard
        </Link>

        <h1>Product Management</h1>

        <p>Manage your Thiranex fashion inventory.</p>
      </header>

      <main className="products-admin-content">
        <div className="products-toolbar">
          <div>
            <h2>All Products</h2>
            <p>{products.length} products in your store</p>
          </div>

          <button className="add-product-button" onClick={openAddForm}>
            <Plus size={18} />
            Add Product
          </button>
        </div>

        {message && (
          <div className="products-success-message">{message}</div>
        )}

        {error && (
          <div className="products-error-message">{error}</div>
        )}

        {showForm && (
          <section className="product-form-card">
            <div className="product-form-heading">
              <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>

              <button
                type="button"
                className="close-product-form"
                onClick={handleCancel}
                aria-label="Close form"
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="product-form-grid">
                <div className="product-field">
                  <label>Product Name *</label>
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter product name"
                    required
                  />
                </div>

                <div className="product-field">
                  <label>Brand</label>
                  <input
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    placeholder="Thiranex"
                  />
                </div>

                <div className="product-field">
                  <label>Price (₹) *</label>
                  <input
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="1299"
                    required
                  />
                </div>

                <div className="product-field">
                  <label>Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Footwear">Footwear</option>
                  </select>
                </div>

                <div className="product-field">
                  <label>Stock Quantity *</label>
                  <input
                    name="stock"
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={handleChange}
                    placeholder="25"
                    required
                  />
                </div>

                <div className="product-field">
                  <label>Available Sizes</label>
                  <input
                    name="sizes"
                    value={formData.sizes}
                    onChange={handleChange}
                    placeholder="S, M, L, XL"
                  />
                </div>

                <div className="product-field">
                  <label>Available Colors</label>
                  <input
                    name="colors"
                    value={formData.colors}
                    onChange={handleChange}
                    placeholder="Black, White, Beige"
                  />
                </div>

                <div className="product-field full-width">
                  <label>Product Image</label>

                  <div className="product-image-upload">
                    <label
                      htmlFor="product-image"
                      className="product-image-upload-button"
                    >
                      <ImagePlus size={20} />
                      Choose Product Image
                    </label>

                    <input
                      id="product-image"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageChange}
                    />

                    <p>JPG, PNG or WebP. Maximum size: 5 MB.</p>

                    {(imagePreview || formData.image) && (
                      <div className="product-image-preview">
                        <img
                          src={imagePreview || formData.image}
                          alt="Product preview"
                        />

                        <span>
                          {selectedImage
                            ? "New image selected"
                            : "Current product image"}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="product-field full-width">
                  <label>Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe your product..."
                    rows="4"
                    required
                  />
                </div>
              </div>

              <div className="product-form-actions">
                <button
                  type="button"
                  className="cancel-product-button"
                  onClick={handleCancel}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-product-button"
                  disabled={saving || uploading}
                >
                  {uploading
                    ? "Uploading Image..."
                    : saving
                      ? "Saving..."
                      : editingId
                        ? "Update Product"
                        : "Save Product"}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="products-inventory-card">
          {loading ? (
            <p className="products-empty-message">Loading products...</p>
          ) : products.length === 0 ? (
            <p className="products-empty-message">
              No products available. Click Add Product to get started.
            </p>
          ) : (
            <div className="products-table-wrapper">
              <table className="products-admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Stock Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((product) => (
                    <tr key={product._id}>
                      <td>
                        <div className="inventory-product">
                          <img
                            src={
                              product.image ||
                              "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200"
                            }
                            alt={product.name}
                          />
                          <span>{product.name}</span>
                        </div>
                      </td>

                      <td>{product.category}</td>

                      <td>
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </td>

                      <td>{product.stock}</td>

<td>
  {Number(product.stock) === 0 ? (
    <span className="stock-status stock-out">
      Out of Stock
    </span>
  ) : Number(product.stock) <= 5 ? (
    <span className="stock-status stock-low">
      Low Stock
    </span>
  ) : (
    <span className="stock-status stock-in">
      In Stock
    </span>
  )}
</td>

                      <td>
                        <div className="inventory-actions">
                          <button
                            className="edit-product-button"
                            onClick={() => handleEdit(product)}
                            aria-label={`Edit ${product.name}`}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="delete-product-button"
                            onClick={() => handleDelete(product._id)}
                            aria-label={`Delete ${product.name}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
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

export default Products;
