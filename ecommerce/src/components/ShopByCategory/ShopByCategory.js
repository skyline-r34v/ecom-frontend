import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import api from "../../api";
import { getCategoryImage } from "../../utils/productUtils";
import "./ShopByCategory.css";

export default function ShopByCategory({ categories: propCategories }) {
  const navigate = useNavigate();
  const [liveCategories, setLiveCategories] = useState([]);

  // Fetch live categories from backend API if not passed via props
  useEffect(() => {
    if (propCategories && propCategories.length > 0) {
      setLiveCategories(propCategories);
      return;
    }

    api.post("/categories/list", { page: 1, size: 20 })
      .then((res) => {
        const fetched = res.data?.data || [];
        setLiveCategories(Array.isArray(fetched) ? fetched : []);
      })
      .catch((err) => {
        setLiveCategories([]);
        console.log("Categories fetch error:", err?.message || err);
      });
  }, [propCategories]);

  const displayCategories = liveCategories;

  // Navigate to products filtered by category
  const handleCategoryClick = (cat) => {
    if (cat._id) {
      navigate(`/products?category=${cat._id}`);
    } else if (cat.slug) {
      navigate(`/products?category=${cat.slug}`);
    } else {
      navigate(`/products?search=${encodeURIComponent(cat.name)}`);
    }
  };

  return (
    <section className="ascent-shop-category-section" id="shop-by-category">
      <div className="ascent-shop-category-container">
        {/* ===================================================================
            SECTION HEADING
            =================================================================== */}
        <div className="ascent-cat-header">
          <div className="ascent-cat-header-left">
            {/* Small label */}
            <div className="ascent-cat-eyebrow">
              <span className="ascent-cat-eyebrow-dot" />
              <span>EXPLORE OUR COLLECTION</span>
            </div>

            {/* Main heading */}
            <h2 className="ascent-cat-title">
              Shop by <span className="ascent-cat-gradient-text">Category</span>
            </h2>

            {/* Description */}
            <p className="ascent-cat-description">
              Discover products curated for your style, needs, and everyday essentials.
            </p>
          </div>

          {/* Desktop Right Side View All Link */}
          <div className="ascent-cat-header-right">
            <button
              type="button"
              className="ascent-cat-view-all-btn"
              onClick={() => navigate("/category")}
              aria-label="View all product categories"
            >
              <span>View All Categories</span>
              <FaArrowRight className="ascent-cat-arrow" size={13} />
            </button>
          </div>
        </div>

        {/* ===================================================================
            CATEGORY CARDS GRID (4 DESKTOP / 2 TABLET / 2 MOBILE)
            =================================================================== */}
        <div className="ascent-cat-grid">
          {displayCategories.map((cat, index) => (
            <div
              key={cat._id || cat.slug || index}
              className="ascent-cat-card"
              onClick={() => handleCategoryClick(cat)}
              tabIndex={0}
              role="button"
              aria-label={`Explore ${cat.name}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleCategoryClick(cat);
                }
              }}
            >
              {/* High-Resolution Category Image */}
              <div className="ascent-cat-img-wrapper">
                <img
                  src={getCategoryImage(cat)}
                  alt={cat.name}
                  className="ascent-cat-img"
                  loading="lazy"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800";
                  }}
                />
              </div>

              {/* Scrim Overlay for Crystal-Clear Text Legibility */}
              <div className="ascent-cat-overlay" aria-hidden="true" />

              {/* Top Item Count / Badge Pill */}
              <span className="ascent-cat-badge">{cat.isFeatured ? "Featured" : "Category"}</span>

              {/* Bottom Card Content */}
              <div className="ascent-cat-content">
                <h3 className="ascent-cat-name">{cat.name}</h3>
                {cat.description && (
                  <p className="ascent-cat-desc">{cat.description}</p>
                )}
                <div className="ascent-cat-cta">
                  <span>Explore Collection</span>
                  <span className="ascent-cat-cta-circle" aria-hidden="true">
                    <FaArrowRight size={11} />
                  </span>
                </div>
              </div>

              {/* Bottom Hover Accent Gradient Line */}
              <div className="ascent-cat-accent-line" aria-hidden="true" />
            </div>
          ))}
        </div>

        {/* Mobile View All Categories Action (Shown on mobile screens below the grid) */}
        <div className="ascent-cat-mobile-action">
          <button
            type="button"
            className="ascent-cat-mobile-btn"
            onClick={() => navigate("/category")}
            aria-label="View all product categories"
          >
            <span>View All Categories</span>
            <FaArrowRight size={12} />
          </button>
        </div>
      </div>
    </section>
  );
}
