import React, { useEffect, useState, useCallback, useMemo } from "react";
import useCartStore from "../Profile/cartStore";
import { useNavigate } from "react-router-dom";
import { message } from "antd";
import api from "../../api";
import "../../styles/home.css";
import { 
  getProductImage, 
  sanitizeProduct 
} from "../../utils/productUtils";
import Footer from "../../components/Footer";
import { 
  FaHeart,
  FaFire,
  FaStar,
  FaArrowRight,
  FaShieldAlt,
  FaTag,
  FaCopy,
  FaCheck,
  FaSearch
} from "react-icons/fa";

/* ==========================================================================
   CURATED CATEGORY IMAGE FALLBACK HELPER
   ========================================================================== */

// High-resolution curated category image mapper
export const getCategoryImage = (cat) => {
  if (cat?.image && typeof cat.image === "string" && cat.image.trim() !== "" && !cat.image.includes("dfcegojrsextdaknjoj1")) {
    return cat.image;
  }
  const name = (cat?.name || "").toLowerCase();
  if (name.includes("elect") || name.includes("gadget") || name.includes("audio")) {
    return "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600";
  }
  if (name.includes("western") || name.includes("dress")) {
    return "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?q=80&w=600";
  }
  if (name.includes("ethnic") || name.includes("saree") || name.includes("kurta")) {
    return "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=600";
  }
  if (name.includes("men") || name.includes("shirt")) {
    return "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?q=80&w=600";
  }
  if (name.includes("fash") || name.includes("apparel") || name.includes("cloth")) {
    return "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=600";
  }
  if (name.includes("beauty") || name.includes("skin") || name.includes("cosmetic")) {
    return "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?q=80&w=600";
  }
  if (name.includes("shoe") || name.includes("footwear") || name.includes("sneaker")) {
    return "https://images.unsplash.com/photo-1552346154-21d32810aba3?q=80&w=600";
  }
  if (name.includes("watch")) {
    return "https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=600";
  }
  if (name.includes("home") || name.includes("decor") || name.includes("living")) {
    return "https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=600";
  }
  if (name.includes("grocer") || name.includes("food") || name.includes("gourmet")) {
    return "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=600";
  }
  if (name.includes("access") || name.includes("bag")) {
    return "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=600";
  }
  if (name.includes("sport") || name.includes("fit")) {
    return "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=600";
  }
  if (name.includes("toy") || name.includes("kid") || name.includes("baby")) {
    return "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?q=80&w=600";
  }
  return "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600";
};


// Memoized Product Card: Defined outside component to prevent re-creation and DOM image flickering/blinking
const ProductCard = React.memo(({ p, badge, isWishlisted, onToggleWishlist, onAddToCart, onBuyNow, onNavigate }) => {
  const imageSrc = getProductImage(p);
  const discountPct = p.discountPrice && p.price > p.discountPrice 
    ? Math.round(((p.price - p.discountPrice) / p.price) * 100) 
    : null;

  return (
    <div 
      className="product-card" 
      onClick={() => onNavigate(`/products/${p._id || p.id}`)}
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === "Enter") onNavigate(`/products/${p._id || p.id}`); }}
      aria-label={`View ${p.title}`}
    >
      <div className="card-top">
        {discountPct ? (
          <span className="product-badge">
            {badge || `-${discountPct}%`}
          </span>
        ) : badge ? (
          <span className="product-badge">{badge}</span>
        ) : <span className="product-badge-spacer" />}
        {onToggleWishlist && (
          <button
            type="button"
            className={`wishlist-icon ${isWishlisted ? "active" : ""}`}
            onClick={(e) => onToggleWishlist(e, p._id || p.id)}
            title={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          >
            <FaHeart />
          </button>
        )}
      </div>

      <div className="img-container">
        <img
          src={imageSrc}
          alt={p.title}
          className="product-card-img"
          loading="lazy"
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
          <span className="current-price">₹{(p.discountPrice || p.price || 999).toLocaleString()}</span>
          {p.discountPrice && p.price > p.discountPrice && (
            <del className="original-price">₹{p.price.toLocaleString()}</del>
          )}
        </div>
        <button 
          type="button" 
          className="add-to-cart-btn" 
          onClick={(e) => onAddToCart(e, p)}
          aria-label={`Add ${p.title} to cart`}
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
});

// Isolated Flash Sale Countdown: Confines 1-second ticks strictly to the timer so the main page never re-renders
const FlashSaleCountdown = React.memo(() => {
  const [timeLeft, setTimeLeft] = useState(14500);

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft((p) => (p > 0 ? p - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = String(Math.floor(timeLeft / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((timeLeft % 3600) / 60)).padStart(2, '0');
  const seconds = String(timeLeft % 60).padStart(2, '0');

  return (
    <div className="timer-wrapper">
      <span className="timer-label">Ends In:</span>
      <div className="timer-box" role="timer" aria-live="polite">
        <span className="time-unit">{hours}</span>
        <span className="colon">:</span>
        <span className="time-unit">{minutes}</span>
        <span className="colon">:</span>
        <span className="time-unit">{seconds}</span>
      </div>
    </div>
  );
});

export default function ShopHome() {
  const navigate = useNavigate();
  const syncCart = useCartStore((state) => state.syncCart);

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [wishlist, setWishlist] = useState([]);

  const [isSubscribed, setIsSubscribed] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [copiedCode, setCopiedCode] = useState(null);

  // Dynamically map real backend categories into the Bento tiles (up to 5)
  const bentoCategories = useMemo(() => {
    const valid = Array.isArray(categories) ? categories.slice(0, 5) : [];
    return valid.map((real) => ({
      _id: real._id || real.id,
      name: (real.name || "").toUpperCase(),
      image: getCategoryImage(real),
      fallbackImg: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800",
      isReal: true
    }));
  }, [categories]);

  // Top 5 real backend products for Best Sellers showcase
  const bestSellerProducts = useMemo(() => {
    return Array.isArray(products) ? products.slice(0, 5) : [];
  }, [products]);

  const handleCopyCode = (code) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code);
    }
    setCopiedCode(code);
    message.success(`Coupon code "${code}" copied! Apply at checkout 🎁`);
    setTimeout(() => setCopiedCode(null), 3000);
  };

  const handleBentoCategoryClick = useCallback((catItem) => {
    if (catItem._id) {
      navigate(`/products?category=${catItem._id}`);
    } else {
      navigate(`/products?search=${encodeURIComponent(catItem.name)}`);
    }
  }, [navigate]);

  // Fetch categories, products, brands, and user wishlist dynamically from backend API
  useEffect(() => {
    api.post("/categories/list", { page: 1, size: 50 })
      .then((res) => {
        const fetched = res.data?.data || [];
        setCategories(Array.isArray(fetched) ? fetched : []);
        if (Array.isArray(fetched) && fetched.length > 0) {
          localStorage.setItem("cachedNavCategories", JSON.stringify(fetched));
          window.dispatchEvent(new Event("categoriesUpdated"));
        }
      })
      .catch(() => setCategories([]));

    api.post("/products/list", { page: 1, size: 50 })
      .then((res) => {
        const fetched = (res.data?.data || []).map(sanitizeProduct);
        setProducts(Array.isArray(fetched) ? fetched : []);
      })
      .catch(() => setProducts([]));

    api.post("/brands/list", { page: 1, size: 50 })
      .then((res) => {
        const fetched = res.data?.data || [];
        setBrands(Array.isArray(fetched) ? fetched : []);
      })
      .catch(() => setBrands([]));

    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    if (token && token !== "undefined" && token !== "null" && userId) {
      api.post("/users/profile", { userId })
        .then((res) => {
          const wishlistRaw = res.data?.data?.wishlist || [];
          const ids = wishlistRaw
            .map((w) => (typeof w === "string" ? w : w._id || w.product?._id))
            .filter(Boolean);
          setWishlist(ids);
          localStorage.setItem("wishlistIds", JSON.stringify(ids));
          window.dispatchEvent(new Event("wishlistUpdated"));
        })
        .catch(() => setWishlist([]));
    }
  }, []);

  const toggleWishlist = useCallback(async (e, id) => {
    e.stopPropagation();
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    if (!token || token === "undefined" || !userId) {
      message.warning("Please sign in to manage your wishlist");
      navigate("/login");
      return;
    }

    const currentlyWishlisted = wishlist.includes(id);
    try {
      await api.post("/users/wishlist", {
        userId,
        productId: id,
        value: !currentlyWishlisted,
      });

      const updated = currentlyWishlisted
        ? wishlist.filter((x) => x !== id)
        : [...wishlist, id];
      setWishlist(updated);
      localStorage.setItem("wishlistIds", JSON.stringify(updated));
      window.dispatchEvent(new Event("wishlistUpdated"));
      message.success(currentlyWishlisted ? "Removed from wishlist" : "Added to wishlist ❤️");
    } catch (err) {
      console.error(err);
      message.error("Unable to update wishlist");
    }
  }, [wishlist, navigate]);

  const handleAddToCart = useCallback(async (e, p) => {
    e.stopPropagation();
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        message.warning("Please sign in to add items to your cart 🛒");
        navigate("/login");
        return;
      }
      const res = await api.post("/users/cart", {
        productId: p._id,
        quantity: 1
      });
      if (res.data?.success) {
        syncCart(res.data.cart);
        message.success(`"${p.title}" added to your cart! 🎉`);
      } else {
        message.error(res.data?.message || "Failed to add to cart");
      }
    } catch (err) {
      console.error(err);
      message.error("Unable to add product to cart");
    }
  }, [navigate, syncCart]);

  const handleBuyNow = useCallback((e, p) => {
    e.stopPropagation();
    const token = localStorage.getItem("token");
    if (!token) {
      message.warning("Please sign in to proceed to checkout");
      navigate("/login");
      return;
    }
    const data = {
      buyNow: true,
      product: p,
      quantity: 1
    };
    localStorage.setItem("checkoutData", JSON.stringify(data));
    navigate("/checkout", { state: data });
  }, [navigate]);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (newsletterEmail) {
      setIsSubscribed(true);
      setTimeout(() => setIsSubscribed(false), 4000);
      setNewsletterEmail("");
    }
  };

  return (
    <>
      {/* 1. HERO SHOWCASE - BESPOKE BENTO CATEGORY GRID */}
      <section className="bento-hero-section" id="hero-showcase">
        <div className="bento-hero-grid">
          {/* Left Split Card (Midnight Navy + Editorial Model) */}
          <div className="bento-hero-main-card">
            <div className="bento-hero-dark-pane">
              <h1 className="bento-hero-headline">
                ELEVATE YOUR<br />EVERYDAY.
              </h1>
              <p className="bento-hero-subtext">
                Curated essentials designed for modern living. Timeless style, uncompromising quality.
              </p>
              <button
                type="button"
                className="bento-hero-btn"
                onClick={() => navigate("/products")}
                id="hero-explore-collection-btn"
              >
                EXPLORE COLLECTION
              </button>
            </div>
            <div className="bento-hero-model-pane">
              <img
                src="https://images.unsplash.com/photo-1581044777550-4cfa60707c03?q=80&w=1200"
                alt="Curated Editorial Essentials"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1200";
                }}
              />
            </div>
          </div>

          {/* Right Bento Category Grid (3 Columns x 2 Rows) */}
          <div className="bento-category-grid">
            {bentoCategories.map((catItem, idx) => {
              const gridPositions = [
                { gridColumn: "1", gridRow: "1 / 3", tall: true },
                { gridColumn: "2", gridRow: "1", tall: false },
                { gridColumn: "3", gridRow: "1", tall: false },
                { gridColumn: "2", gridRow: "2", tall: false },
                { gridColumn: "3", gridRow: "2", tall: false },
              ];
              const pos = gridPositions[idx] || {};
              return (
                <div
                  key={catItem._id || idx}
                  className={`bento-cat-tile ${pos.tall ? "tall" : ""}`}
                  style={{ gridColumn: pos.gridColumn, gridRow: pos.gridRow }}
                  onClick={() => handleBentoCategoryClick(catItem)}
                  role="button"
                  tabIndex={0}
                  aria-label={`Shop ${catItem.name}`}
                >
                  <img
                    src={catItem.image}
                    alt={catItem.name}
                    loading="lazy"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = catItem.fallbackImg;
                    }}
                  />
                  <div className="bento-cat-overlay">
                    <span className="bento-cat-title">{catItem.name}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. BEST SELLERS SECTION (FROM BACKEND PRODUCTS) */}
      <section className="bestsellers-section" id="bestsellers-showcase">
        <div className="bestsellers-header">
          <h2 className="bestsellers-heading">BEST SELLERS</h2>
        </div>

        <div className="bestsellers-grid">
          {bestSellerProducts.length === 0 ? (
            <p style={{ color: "#64748b", padding: "16px 0" }}>Loading products from catalog...</p>
          ) : (
            bestSellerProducts.map((item) => {
              const itemPrice = item.discountPrice ?? item.price ?? 0;
              return (
                <div
                  className="bestseller-card"
                  key={item._id}
                  onClick={() => navigate(`/products/${item._id}`)}
                  tabIndex={0}
                  role="button"
                  aria-label={`View ${item.title}`}
                >
                  <div className="bestseller-img-wrap">
                    <img
                      src={getProductImage(item)}
                      alt={item.title}
                      loading="lazy"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600";
                      }}
                    />
                  </div>

                  <div className="bestseller-stars" aria-label="Product rating">
                    <FaStar /> <FaStar /> <FaStar /> <FaStar /> <FaStar />
                  </div>

                  <h3 className="bestseller-title" title={item.title}>
                    {item.title}
                  </h3>

                  <div className="bestseller-footer">
                    <span className="bestseller-price">₹{itemPrice.toLocaleString()}</span>
                    <button
                      type="button"
                      className="bestseller-add-btn"
                      onClick={(e) => handleAddToCart(e, item)}
                      aria-label={`Add ${item.title} to cart`}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* 3. FLASH DEALS / LIVE COUNTDOWN (DIRECTLY AFTER CATEGORIES) */}
      <section className="section-container" id="flash-sale-section">
        <div className="flash-sale-container">
          <div className="flash-header">
            <div className="flash-title-group">
              <div className="flash-icon-box" aria-hidden="true"><FaFire /></div>
              <div>
                <div className="section-eyebrow" style={{ background: "rgba(217, 119, 6, 0.1)", borderColor: "rgba(217, 119, 6, 0.2)", color: "#b45309" }}>
                  <span className="eyebrow-dot" style={{ background: "#d97706", boxShadow: "0 0 8px rgba(217, 119, 6, 0.6)" }} />
                  <span>LIMITED TIME DROP</span>
                </div>
                <h2 className="section-title">⚡ Flash Deals of the <span className="highlight-text">Day</span></h2>
                <p className="flash-subtitle">
                  Unbeatable limited-time prices. Deals expire once timer hits zero!
                </p>
              </div>
            </div>

            <div className="flash-header-actions">
              <FlashSaleCountdown />

              <button 
                type="button" 
                className="flash-view-all-btn"
                onClick={() => navigate("/products")}
                aria-label="View all flash deals in catalog"
              >
                View All Deals →
              </button>
            </div>
          </div>

          {/* Subtle real countdown progress bar */}
          <div className="flash-progress-track" title="Flash Sale Time Remaining">
            <div className="flash-progress-fill" style={{ width: "75%" }} />
          </div>

          <div className="product-scroll-row" tabIndex={0} aria-label="Flash sale product carousel">
            {products
              .filter((p) => p.discountPrice && p.price > p.discountPrice)
              .slice(0, 8)
              .map((p) => {
                const discountPct = Math.round(((p.price - p.discountPrice) / p.price) * 100);
                return (
                  <ProductCard 
                    key={p._id || p.id} 
                    p={p} 
                    badge={`-${discountPct}% FLASH`} 
                    isWishlisted={wishlist.includes(p._id || p.id)}
                    onToggleWishlist={toggleWishlist}
                    onAddToCart={handleAddToCart}
                    onBuyNow={handleBuyNow}
                    onNavigate={navigate}
                  />
                );
              })}
          </div>
        </div>
      </section>

      {/* 4. EXCLUSIVE MEMBER VOUCHERS & PROMOS */}
      <section className="shop-vouchers-section">
        <div className="shop-vouchers-container">
          <div className="section-header" style={{ marginBottom: "20px" }}>
            <div>
              <div className="section-eyebrow" style={{ background: "rgba(36, 91, 219, 0.08)", borderColor: "rgba(36, 91, 219, 0.2)", color: "var(--brand-primary)" }}>
                <span className="eyebrow-dot" style={{ background: "var(--brand-primary)", boxShadow: "0 0 8px rgba(36, 91, 219, 0.6)" }} />
                <span>EXCLUSIVE MEMBER SAVINGS</span>
              </div>
              <h2 className="section-title major-showcase-title">🔥 Daily <span className="highlight-text">Vouchers</span> & Deals</h2>
              <p className="section-subtitle major-showcase-subtitle">Tap any coupon below to copy code and claim your instant discount at checkout</p>
            </div>
          </div>

          <div className="shop-vouchers-grid">
            <div
              className="shop-voucher-card voucher-card-royal"
              onClick={() => handleCopyCode("ONEKART500")}
              tabIndex={0}
              role="button"
              aria-label="Copy coupon code ONEKART500"
            >
              <div className="voucher-decor-shape" />
              <div className="voucher-chip">TECH & AUDIO</div>
              <div className="voucher-content">
                <h3 className="voucher-discount">₹500 OFF</h3>
                <p className="voucher-detail">Instant flat discount on flagship electronics & audio above ₹4,999</p>
              </div>
              <div className="voucher-footer">
                <span className="voucher-code-pill">CODE: ONEKART500</span>
                <span className="voucher-action-btn">
                  {copiedCode === "ONEKART500" ? <><FaCheck /> Copied! ✓</> : <><FaCopy /> Copy Code</>}
                </span>
              </div>
            </div>

            <div
              className="shop-voucher-card voucher-card-amber"
              onClick={() => handleCopyCode("FREEDEL")}
              tabIndex={0}
              role="button"
              aria-label="Copy coupon code FREEDEL"
            >
              <div className="voucher-decor-shape" />
              <div className="voucher-chip">ZERO DELIVERY FEE</div>
              <div className="voucher-content">
                <h3 className="voucher-discount">FREE DELIVERY</h3>
                <p className="voucher-detail">Priority express air shipping on all orders above ₹499 across India</p>
              </div>
              <div className="voucher-footer">
                <span className="voucher-code-pill">CODE: FREEDEL</span>
                <span className="voucher-action-btn">
                  {copiedCode === "FREEDEL" ? <><FaCheck /> Copied! ✓</> : <><FaCopy /> Copy Code</>}
                </span>
              </div>
            </div>

            <div
              className="shop-voucher-card voucher-card-emerald"
              onClick={() => handleCopyCode("FLAT20")}
              tabIndex={0}
              role="button"
              aria-label="Copy coupon code FLAT20"
            >
              <div className="voucher-decor-shape" />
              <div className="voucher-chip">TRENDING FASHION</div>
              <div className="voucher-content">
                <h3 className="voucher-discount">EXTRA 20% OFF</h3>
                <p className="voucher-detail">Valid on designer apparel, running shoes & luxury watches</p>
              </div>
              <div className="voucher-footer">
                <span className="voucher-code-pill">CODE: FLAT20</span>
                <span className="voucher-action-btn">
                  {copiedCode === "FLAT20" ? <><FaCheck /> Copied! ✓</> : <><FaCopy /> Copy Code</>}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. POPULAR PRODUCTS WITH INTERACTIVE FILTER TABS */}
      <section className="section-container bg-light trending-showcase-section" id="trending-collections">
        {/* Ambient background lighting */}
        <div className="trending-ambient-orb orb-1" aria-hidden="true" />
        <div className="trending-ambient-orb orb-2" aria-hidden="true" />
        <div className="trending-ambient-orb orb-3" aria-hidden="true" />

        <div className="section-header">
          <div>
            <div className="section-eyebrow trending-eyebrow">
              <span className="eyebrow-dot" />
              <span>POPULAR PICKS</span>
            </div>
            <h2 className="section-title major-showcase-title">Trending <span className="highlight-text trending-gradient-text">Collections</span></h2>
            <p className="section-subtitle major-showcase-subtitle">Explore top-rated products loved by thousands of verified shoppers</p>
          </div>
          <button className="view-all-btn trending-view-all" onClick={() => navigate("/products")}>
            <span>View All Products</span>
            <FaArrowRight size={12} />
          </button>
        </div>

        <div className="product-grid">
          {products.slice(0, 10).map((p) => (
            <ProductCard 
              key={p._id || p.id} 
              p={p} 
              isWishlisted={wishlist.includes(p._id || p.id)}
              onToggleWishlist={toggleWishlist}
              onAddToCart={handleAddToCart}
              onBuyNow={handleBuyNow}
              onNavigate={navigate}
            />
          ))}
        </div>
      </section>

      {/* 8. FEATURED BRANDS (UPGRADED SHOWCASE & TRUST BANNER) */}
      <section className="section-container brands-showcase-section" id="official-brands">
        <div className="section-header">
          <div>
            <div className="section-eyebrow brand-eyebrow-pill">
              <FaTag size={10} style={{ marginRight: 6 }} />
              <span>TOP BRANDS</span>
            </div>
            <h2 className="section-title major-showcase-title">Shop Official <span className="highlight-text">Brands</span></h2>
            <p className="section-subtitle major-showcase-subtitle">Your favorite brands, all in one place. Find genuine products from the world's most trusted names.</p>
          </div>
          <button className="view-all-btn" onClick={() => navigate("/brands")}>
            <span>View All Brands</span>
            <FaArrowRight size={12} />
          </button>
        </div>

        {/* 8 Brand Showcase Cards (4 cols x 2 rows on desktop) */}
        {/* Brand Showcase Cards */}
        <div className="brand-cards-grid">
          {brands.length === 0 ? (
            <p style={{ color: "#64748b", padding: "12px 0" }}>No brands available.</p>
          ) : (
            brands.map((brand, i) => (
              <div
                className="brand-showcase-card"
                key={brand._id || i}
                onClick={() => navigate(`/products?brand=${brand._id}`)}
                title={`Explore ${brand.name} collection`}
              >
                <div className="brand-card-info">
                  <div className="brand-logo-slot">
                    {brand.logo ? (
                      <img src={brand.logo} alt={`${brand.name} logo`} className="brand-logo-img" />
                    ) : (
                      <span style={{ fontWeight: 800, fontSize: "16px", color: "#245bdb" }}>
                        {brand.name?.slice(0, 2)?.toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="brand-text-block">
                    <h3 className="brand-name-title">{brand.name}</h3>
                    <p className="brand-category-tag" title={brand.description || brand.website || "Official Brand"}>
                      {brand.description || brand.website || "Official Brand"}
                    </p>
                    <span className="brand-item-count">Verified Partner</span>
                  </div>
                </div>

                <div className="brand-card-visual">
                  <div
                    className="brand-backdrop-circle"
                    style={{ background: "rgba(239, 246, 255, 0.85)" }}
                  />
                  {brand.logo ? (
                    <img
                      src={brand.logo}
                      alt={`${brand.name} showcase`}
                      className="brand-product-img"
                      loading="lazy"
                    />
                  ) : (
                    <div style={{ width: 60, height: 60, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px" }}>
                      🏷️
                    </div>
                  )}
                  <div className="brand-arrow-circle" aria-hidden="true">
                    <FaArrowRight size={11} />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Brand Authenticity & Trust Banner */}
        <div className="brand-guarantee-banner">
          <div className="brand-guarantee-content">
            <div className="brand-guarantee-badge-wrap">
              <div className="brand-guarantee-shield-icon">
                <FaShieldAlt size={24} />
              </div>
              <div className="brand-guarantee-text">
                <h3 className="brand-guarantee-title">Trusted Brands. Genuine Products.</h3>
                <p className="brand-guarantee-subtitle">
                  Shop with confidence. 100% original products sourced directly from authorized brand partners with official brand warranty & instant dispatch.
                </p>
              </div>
            </div>
            <button 
              className="brand-guarantee-cta-btn" 
              onClick={() => navigate("/products")}
            >
              <span>Shop Now</span>
              <FaArrowRight size={12} />
            </button>
          </div>
          <div className="brand-guarantee-visual">
            <img 
              src="/images/brand_showcase_banner.jpg" 
              alt="Official Flagship Devices and Apparel" 
              className="brand-guarantee-img"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "https://images.unsplash.com/photo-1550009158-9ebf69173e03?q=80&w=1200";
              }}
            />
          </div>
        </div>
      </section>

      {/* 9. PROMOTIONAL FULL BANNER */}
      <section className="promo-banner-full">
        <img
          src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2000"
          alt="Promotional Showcase"
          className="promo-banner-backdrop-img"
        />
        <div className="promo-banner-content">
          <h2>Elevate Your Lifestyle Today.</h2>
          <p>Join over 500,000 smart shoppers discovering top-tier essentials with verified fast delivery.</p>
          <button onClick={() => navigate("/products")}>Start Shopping Now →</button>
        </div>
      </section>


      {/* 12. NEWSLETTER */}
      <section className="newsletter-section">
        <div className="newsletter-box">
          <h2>Get Secret Offers & Updates First</h2>
          <p>Subscribe to our weekly curated catalog to receive exclusive promo codes and flash notifications.</p>
          <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
            <input
              type="email"
              placeholder="Enter your email address..."
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              required
            />
            <button type="submit">
              {isSubscribed ? "Subscribed! ✓" : "Subscribe"}
            </button>
          </form>
        </div>
      </section>

      {/* FLOATING SEARCH BUTTON */}
      <button
        type="button"
        className="floating-search-btn"
        onClick={() => {
          const searchInput = document.querySelector(".navbar-search-input") || document.querySelector("input[type='search']") || document.querySelector("input[placeholder*='search' i]");
          if (searchInput) {
            searchInput.scrollIntoView({ behavior: "smooth" });
            searchInput.focus();
          } else {
            navigate("/products");
          }
        }}
        aria-label="Search catalog"
        title="Quick search catalog"
      >
        <FaSearch size={16} />
      </button>

      {/* 13. MEGA FOOTER */}
      <Footer />
    </>
  );
}
