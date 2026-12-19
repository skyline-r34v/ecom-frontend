import { message } from "antd";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../api";
import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import useCartStore from "../Profile/cartStore";
import "../../styles/products.css";
import "../../styles/home.css";
import { FaHeart, FaStar, FaArrowLeft, FaTimes, FaPlus, FaSearch } from "react-icons/fa";
import { getProductImage, sanitizeProduct } from "../../utils/productUtils";


export default function Product() {
  const navigate = useNavigate();
  const location = useLocation();

  const params = new URLSearchParams(location.search);
  const categoryId = params.get("category");
  const brandId = params.get("brand");
  const priceRange = params.get("price");
  const minRating = params.get("rating");
  const availability = params.get("availability");
  const searchQueryParam = params.get("search");
  const role = localStorage.getItem("role");
  const syncCart = useCartStore((state) => state.syncCart);

  const PRODUCTS_PER_PAGE = 12;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [currency, setCurrency] = useState("INR");
  const [conversionRate, setConversionRate] = useState(0.012);
  const [searchTerm, setSearchTerm] = useState(searchQueryParam || "");
  const [wishlist, setWishlist] = useState([]);

  const fetchProducts = async (pageNumber = 1, search = "") => {
    try {
      setLoading(true);

      const res = await api.post("/products/list", {
        page: pageNumber,
        size: PRODUCTS_PER_PAGE,
        category: categoryId || "all",
        search: search || ""
      });

      let fetchedList = (res.data?.data || []).map(sanitizeProduct);

      if (brandId) {
        fetchedList = fetchedList.filter(
          (p) =>
            p.brand?._id === brandId ||
            p.brand === brandId ||
            p.brand?.name?.toLowerCase() === brandId.toLowerCase()
        );
      }

      if (priceRange) {
        const [minP, maxP] = priceRange.split("-").map(Number);
        fetchedList = fetchedList.filter((p) => {
          const effPrice = p.discountPrice ?? p.price ?? 0;
          if (!Number.isNaN(minP) && effPrice < minP) return false;
          if (!Number.isNaN(maxP) && effPrice > maxP) return false;
          return true;
        });
      }

      if (minRating) {
        const minR = Number(minRating);
        fetchedList = fetchedList.filter((p) => Number(p.rating || 0) >= minR);
      }

      if (availability === "in-stock") {
        fetchedList = fetchedList.filter((p) => Number(p.detail?.stock ?? p.stock ?? 1) > 0);
      }

      const apiTotalPages = res.data?.meta?.totalPages || res.data?.totalPages;
      setProducts(fetchedList);
      setTotalPages(Math.max(1, apiTotalPages || Math.ceil(fetchedList.length / PRODUCTS_PER_PAGE)));
      setPage(pageNumber);
    } catch (err) {
      console.error(err);
      message.error("Failed to load products");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchConversionRate = async () => {
    try {
      const res = await fetch(
        "https://api.exchangerate.host/latest?base=INR&symbols=USD"
      );
      const data = await res.json();
      setConversionRate(data?.rates?.USD || 0.012);
    } catch {
      setConversionRate(0.012);
    }
  };

  useEffect(() => {
    const currentParams = new URLSearchParams(location.search);
    const q = currentParams.get("search") || "";
    setSearchTerm(q);
    fetchProducts(1, q);
    fetchConversionRate();
    fetchWishlist();
  }, [categoryId, location.search]);

  /* ─── Fetch user's wishlist IDs from profile ─── */
  const fetchWishlist = async () => {
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    if (!token || token === "undefined" || !userId) return;
    try {
      const res = await api.post("/users/profile", { userId });
      const wishlistRaw = res.data?.data?.wishlist || [];
      const ids = wishlistRaw.map((w) =>
        typeof w === "string" ? w : w._id || w.product?._id
      ).filter(Boolean);
      setWishlist(ids);
      localStorage.setItem("wishlistIds", JSON.stringify(ids));
      window.dispatchEvent(new Event("wishlistUpdated"));
    } catch (err) {
      console.error("Wishlist fetch error:", err);
    }
  };

  /* ─── Toggle wishlist ─── */
  const handleToggleWishlist = async (e, productId) => {
    e.stopPropagation();
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    if (!token || token === "undefined" || !userId) {
      message.warning("Please login to add to wishlist");
      navigate("/login");
      return;
    }

    const isWishlisted = wishlist.includes(productId);

    try {
      await api.post("/users/wishlist", {
        userId,
        productId,
        value: !isWishlisted,
      });

      const updated = isWishlisted
        ? wishlist.filter((id) => id !== productId)
        : [...wishlist, productId];
      setWishlist(updated);
      localStorage.setItem("wishlistIds", JSON.stringify(updated));
      window.dispatchEvent(new Event("wishlistUpdated"));
      message.success(isWishlisted ? "Removed from wishlist 💔" : "Added to wishlist ❤️");
    } catch (err) {
      console.error(err);
      message.error("Wishlist action failed");
    }
  };

  const handleSearch = () => {
    fetchProducts(1, searchTerm);
  };

  const formatPrice = (price) =>
    currency === "INR"
      ? `₹${price}`
      : `$${(price * conversionRate).toFixed(2)}`;

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      await api.post("/products/delete", { id });
      message.success("Product deleted");
      fetchProducts(page, searchTerm);
    } catch {
      message.error("Delete failed");
    }
  };

  const handleAddToCart = async (e, product) => {
    if (e && e.stopPropagation) e.stopPropagation();
    const token = localStorage.getItem("token");

    if (!token || token === "undefined" || token === "null") {
      message.warning("Please login to add items to cart");
      navigate("/login");
      return;
    }

    try {
      const res = await api.post("/users/cart", {
        productId: product._id,
        quantity: 1,
      });

      if (res.data?.success) {
        // Sync the full cart (with items) into Zustand store
        syncCart(res.data.cart);
        message.success(`${product.title} added to cart 🛒`);
      } else {
        message.error(res.data?.message || "Failed to add product");
      }

    } catch (err) {
      console.error("Add to cart error:", err);
      message.error("Unable to add product to cart");
    }
  };

  if (loading) {
    return <h2 className="loading-text">Loading Products...</h2>;
  }

  return (
    <>
      <Navbar />

      <div className="product-page-container">
        <Sidebar />

        <div className="product-content">

          {/* UPGRADED HEADER */}
          <div className="products-header-section">
            <div className="products-header-top">
              <div className="products-header-info">
                <div className="section-eyebrow">
                  <span className="eyebrow-dot" />
                  <span>OFFICIAL STORE CATALOG</span>
                </div>
                <div className="products-title-row">
                  {categoryId && (
                    <button className="back-btn" onClick={() => navigate(-1)} title="Go Back">
                      <FaArrowLeft size={11} /> <span>Back</span>
                    </button>
                  )}
                  <h1 className="page-title">
                    {(() => {
                      const matched = products.find((p) => p.category?._id === categoryId || p.category?.slug === categoryId)?.category;
                      if (matched?.name) return matched.name;
                      if (categoryId) return "Category Collection";
                      if (searchTerm) return `Search: "${searchTerm}"`;
                      return "All Products";
                    })()}
                    <span className="product-count-badge">{products.length} Products</span>
                  </h1>
                </div>
                <p className="page-subtitle">
                  Showing genuine products with verified manufacturer warranty & express 24h dispatch.
                </p>
              </div>

              <div className="header-actions">
                <button
                  type="button"
                  className="currency-toggle-btn"
                  onClick={() =>
                    setCurrency(currency === "INR" ? "USD" : "INR")
                  }
                >
                  Currency: <strong>{currency}</strong> (Switch to {currency === "INR" ? "USD" : "INR"})
                </button>

                {role === "admin" && (
                  <button
                    type="button"
                    className="add-product-btn"
                    onClick={() => navigate("/products/add")}
                  >
                    <FaPlus size={12} /> <span>Add Product</span>
                  </button>
                )}
              </div>
            </div>

            {/* SEARCH */}
            <div className="search-bar">
              <div className="search-input-wrapper">
                <FaSearch className="search-box-icon" />
                <input
                  type="text"
                  placeholder="Search by product name, category, or keyword..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="search-clear-btn"
                    onClick={() => {
                      setSearchTerm("");
                      fetchProducts(1, "");
                    }}
                    aria-label="Clear search"
                  >
                    <FaTimes size={13} />
                  </button>
                )}
              </div>
              <button type="button" className="search-submit-btn" onClick={handleSearch}>
                <FaSearch size={13} /> <span>Search</span>
              </button>
            </div>
          </div>

          <div className="product-grid">
            {products.length ? (
              products.map((p) => {
                const imageSrc = getProductImage(p);
                const isWishlisted = wishlist.includes(p._id);
                const discountPct = p.discountPrice && p.price > p.discountPrice
                  ? Math.round(((p.price - p.discountPrice) / p.price) * 100)
                  : null;

                return (
                  <div 
                    className="product-card" 
                    key={p._id}
                    onClick={() => navigate(`/products/${p._id}`)}
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === "Enter") navigate(`/products/${p._id}`); }}
                    aria-label={`View ${p.title}`}
                  >
                    <div className="card-top">
                      {discountPct ? (
                        <span className="product-badge">
                          -{discountPct}%
                        </span>
                      ) : <span className="product-badge-spacer" />}
                      <button
                        type="button"
                        className={`wishlist-icon ${isWishlisted ? "active" : ""}`}
                        onClick={(e) => handleToggleWishlist(e, p._id)}
                        title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                        aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                      >
                        <FaHeart />
                      </button>
                    </div>

                    <div className="img-container">
                      <img 
                        src={imageSrc} 
                        alt={p.title} 
                        loading="lazy"
                        className="product-card-img"
                        onError={(e) => { 
                          e.target.onerror = null;
                          e.target.src = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800"; 
                        }}
                      />
                    </div>

                    <div className="card-stars-row" aria-label="5 stars rating">
                      <FaStar /> <FaStar /> <FaStar /> <FaStar /> <FaStar />
                    </div>

                    <h3 className="product-title" title={p.title}>{p.title}</h3>

                    <div className="product-card-footer">
                      <div className="price-display-wrap">
                        <span className="current-price">
                          {formatPrice(p.discountPrice || p.price)}
                        </span>
                        {p.discountPrice && p.price > p.discountPrice && (
                          <del className="original-price">
                            {formatPrice(p.price)}
                          </del>
                        )}
                      </div>

                      {role !== "admin" && (
                        <button
                          type="button"
                          className="add-to-cart-btn"
                          onClick={(e) => handleAddToCart(e, p)}
                          aria-label={`Add ${p.title} to cart`}
                        >
                          Add to Cart
                        </button>
                      )}
                    </div>

                      {role === "admin" && (
                        <div className="product-actions" style={{ marginTop: "auto" }}>
                          <button
                            type="button"
                            className="edit-btn"
                            onClick={(e) => { e.stopPropagation(); navigate(`/products/edit/${p._id}`); }}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="delete-btn"
                            onClick={(e) => { e.stopPropagation(); handleDelete(p._id); }}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                  </div>
                );
              })
            ) : (
              <div className="empty-products" style={{ gridColumn: '1 / -1' }}>
                <h3>No products found</h3>
                <p>Try searching for another keyword or clearing your filters.</p>
              </div>
            )}
          </div>

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                disabled={page === 1}
                onClick={() => fetchProducts(page - 1, searchTerm)}
              >
                Prev
              </button>

              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  className={page === i + 1 ? "active" : ""}
                  onClick={() => fetchProducts(i + 1, searchTerm)}
                >
                  {i + 1}
                </button>
              ))}

              <button
                disabled={page === totalPages}
                onClick={() => fetchProducts(page + 1, searchTerm)}
              >
                Next
              </button>
            </div>
          )}

        </div>
      </div>
      <Footer />
    </>
  );
}