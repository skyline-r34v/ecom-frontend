import React, { useEffect, useState } from "react";
import "../../styles/AddProduct.css";
import api from "../../api";
import { useNavigate, useParams } from "react-router-dom";
import { message } from "antd";

export default function EditProduct() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [form, setForm] = useState({
    title: "",
    brand: "",
    category: "",
    price: "",
    discountPrice: "",
    description: "",
    specifications: "",
    stock: "",
    warranty: "",
    returnPolicy: "",
    pickUpaddresses: {
      street: "",
      city: "",
      state: "",
      country: "",
      postalCode: "",
    },
  });

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProduct();
    fetchCategories();
    fetchBrands();
  }, []);

  /* ================= FETCH PRODUCT ================= */

  const fetchProduct = async () => {
    try {
      const res = await api.get(`/products/${id}`);
      const product = res.data.data;

      setForm({
        title: product.title || "",
        brand: product.brand?._id || "",
        category: product.category?._id || "",
        price: product.price || "",
        discountPrice: product.discountPrice || "",
        description: product.description || "",
        specifications: product.specifications || "",
        stock: product.stock || "",
        warranty: product.warranty || "",
        returnPolicy: product.returnPolicy || "",
        pickUpaddresses: product.pickUpaddresses || {
          street: "",
          city: "",
          state: "",
          country: "",
          postalCode: "",
        },
      });
    } catch (err) {
      message.error("Failed to load product");
    }
  };

  /* ================= FETCH DROPDOWN DATA ================= */

  const fetchCategories = async () => {
    try {
      const res = await api.post("/categories/list", {
        page: 1,
        size: 100,
      });
      setCategories(res.data.data || []);
    } catch {
      message.error("Failed to load categories");
    }
  };

  const fetchBrands = async () => {
    try {
      const res = await api.post("/brands/list", {
        page: 1,
        size: 100,
      });
      setBrands(res.data.data || []);
    } catch {
      message.error("Failed to load brands");
    }
  };

  /* ================= FORM HANDLERS ================= */

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  /* ================= UPDATE PRODUCT ================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const payload = {
        id,
        update: {
          title: form.title,
          brand: form.brand || undefined,
          category: form.category || undefined,
          price: Number(form.price),
          discountPrice: form.discountPrice ? Number(form.discountPrice) : undefined,
          detail: {
            description: form.description,
            specifications: form.specifications,
            stock: Number(form.stock),
            warranty: form.warranty,
            returnPolicy: form.returnPolicy,
            pickUpaddresses: form.pickUpaddresses,
          },
        },
      };

      await api.post("/products/update", payload);

      message.success("Product updated successfully");
      navigate("/products");
    } catch (err) {
      message.error(
        err.response?.data?.message || "Server error while updating product"
      );
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */

  return (
    <div className="add-product-container">
      <div className="add-product-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <h2>Edit Product</h2>
      </div>

      <form className="add-product-form" onSubmit={handleSubmit}>
        <h3 className="section-title">Basic Information</h3>

        <div className="grid-2">
          <div className="form-group">
            <label>Title *</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Brand</label>
            <select name="brand" value={form.brand} onChange={handleChange}>
              <option value="">Select Brand</option>

              {brands.map((brand) => (
                <option key={brand._id} value={brand._id}>
                  {brand.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Category *</label>

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
            >
              <option value="">Select Category</option>

              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <h3 className="section-title">Pricing & Inventory</h3>

        <div className="grid-2">
          <div className="form-group">
            <label>Price *</label>
            <input
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Discount Price</label>
            <input
              type="number"
              name="discountPrice"
              value={form.discountPrice}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Stock *</label>
            <input
              type="number"
              name="stock"
              value={form.stock}
              onChange={handleChange}
            />
          </div>
        </div>

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? "Updating..." : "Update Product"}
        </button>
      </form>
    </div>
  );
}