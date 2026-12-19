import React, { useState, useEffect, useRef } from "react";
import {
  FaBars,
  FaShoppingCart,
  FaUser,
  FaSignOutAlt,
  FaSearch,
  FaMapMarkerAlt,
  FaHeart,
  FaTimes,
  FaTrash,
  FaChevronDown,
  FaHome,
  FaList,
  FaShoppingBag,
  FaUtensils,
  FaBoxOpen,
  FaFire,
  FaSignInAlt,
  FaPlusCircle
} from "react-icons/fa";
import useCartStore from "../pages/Profile/cartStore";
import { useNavigate } from "react-router-dom";
import api from "../api";
import useAppStore from "../store/appStore";
import "../styles/navbar.css";

export default function Navbar() {
  const appMode = useAppStore((state) => state.appMode);
  const setAppMode = useAppStore((state) => state.setAppMode);
  const navigate = useNavigate();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState(() => localStorage.getItem("name") || "");
  const [userRole, setUserRole] = useState(() => localStorage.getItem("role") || "");
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem("email") || "");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSticky, setIsSticky] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [locationSearch, setLocationSearch] = useState("");
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const accountCloseTimeoutRef = useRef(null);

  // Zustand
  const fetchCartStore = useCartStore((state) => state.fetchCart);
  const syncCart = useCartStore((state) => state.syncCart);
  const products = useCartStore((state) => state.products);

  const cartCount = products.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const cartTotal = products.reduce((sum, item) => sum + (item.discountPrice ?? item.price ?? 0) * (item.quantity || 0), 0);

  const [wishlistCount, setWishlistCount] = useState(0);

  const fetchUserProfileData = async () => {
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    if (!token || token === "undefined" || token === "null" || !userId) {
      setSavedAddresses([]);
      setSelectedLocation(null);
      setWishlistCount(0);
      return;
    }

    try {
      const res = await api.post("/users/profile", { userId });
      const userData = res.data?.data;
      if (userData) {
        const addrs = Array.isArray(userData.addresses) ? userData.addresses : [];
        setSavedAddresses(addrs);
        const defAddr = addrs.find((a) => a.isDefault) || addrs[0] || null;
        setSelectedLocation(defAddr);

        const wl = Array.isArray(userData.wishlist) ? userData.wishlist : [];
        setWishlistCount(wl.length);
        const ids = wl.map((w) => (typeof w === "string" ? w : w._id || w.product?._id)).filter(Boolean);
        localStorage.setItem("wishlistIds", JSON.stringify(ids));
      }
    } catch (err) {
      console.error("Navbar profile fetch error:", err);
    }
  };

  useEffect(() => {
    const syncWishlistFromStorage = () => {
      try {
        const ids = JSON.parse(localStorage.getItem("wishlistIds") || "[]");
        setWishlistCount(Array.isArray(ids) ? ids.length : 0);
      } catch {
        setWishlistCount(0);
      }
    };
    window.addEventListener("storage", syncWishlistFromStorage);
    window.addEventListener("wishlistUpdated", syncWishlistFromStorage);
    return () => {
      window.removeEventListener("storage", syncWishlistFromStorage);
      window.removeEventListener("wishlistUpdated", syncWishlistFromStorage);
    };
  }, []);

  /* ─── Cart actions from sidebar ─── */
  const handleCartQty = async (productId, change) => {
    try {
      const res = await api.post("/users/cart", { productId, quantity: change });
      if (res.data?.success) syncCart(res.data.cart);
    } catch (err) { console.error(err); }
  };

  const handleCartRemove = async (productId) => {
    try {
      const res = await api.post("/users/cart", { productId, quantity: -999 });
      if (res.data?.success) {
        syncCart(res.data.cart);
      } else {
        // fallback: remove locally
        syncCart({ items: useCartStore.getState().cartItems.filter(i => i.product?._id !== productId) });
      }
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 150) {
        setIsSticky(true);
      } else if (window.scrollY < 50) {
        setIsSticky(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Sync authentication state across tabs & custom events
  const syncAuthState = () => {
    const token = localStorage.getItem("token");
    if (token && token !== "undefined" && token !== "null") {
      setIsLoggedIn(true);
      setUserName(localStorage.getItem("name") || "");
      setUserRole(localStorage.getItem("role") || "");
      setUserEmail(localStorage.getItem("email") || "");
      fetchCartStore();
      fetchUserProfileData();
    } else {
      setIsLoggedIn(false);
      setUserName("");
      setUserRole("");
      setUserEmail("");
      setSavedAddresses([]);
      setSelectedLocation(null);
      setWishlistCount(0);
    }
  };

  const fetchCategories = () => {
    api.post("/categories/list", { page: 1, size: 50 })
      .then((res) => {
        const fetched = res.data?.data || [];
        if (Array.isArray(fetched) && fetched.length > 0) {
          localStorage.setItem("cachedNavCategories", JSON.stringify(fetched));
        }
      })
      .catch((err) => {
        console.log("Category fetch error:", err);
      });
  };

  useEffect(() => {
    syncAuthState();
    window.addEventListener("roleChanged", syncAuthState);
    window.addEventListener("storage", syncAuthState);
    window.addEventListener("categoriesUpdated", fetchCategories);

    // Fetch categories to keep cachedNavCategories fresh
    fetchCategories();

    return () => {
      window.removeEventListener("roleChanged", syncAuthState);
      window.removeEventListener("storage", syncAuthState);
      window.removeEventListener("categoriesUpdated", fetchCategories);
      if (accountCloseTimeoutRef.current) clearTimeout(accountCloseTimeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Account & Lists Hover Handlers
  const handleAccountMouseEnter = () => {
    if (accountCloseTimeoutRef.current) {
      clearTimeout(accountCloseTimeoutRef.current);
    }
    setIsAccountDropdownOpen(true);
  };

  const handleAccountMouseLeave = () => {
    if (accountCloseTimeoutRef.current) {
      clearTimeout(accountCloseTimeoutRef.current);
    }
    accountCloseTimeoutRef.current = setTimeout(() => {
      setIsAccountDropdownOpen(false);
    }, 220);
  };


  const handleLogout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
    navigate("/login");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <>
      {/* 1. ANNOUNCEMENT TOP STRIP */}
      <div className="announcement-bar">
        <div className="announcement-content">
          <span className="announcement-tag">OneKart 2026</span>
          <span className="announcement-text">
            Complimentary express air shipping on orders above ₹499 • Use code <strong>ONEKART500</strong> for ₹500 off
          </span>
          <span className="announcement-sparkle">✦</span>
        </div>
      </div>

      <div className={`navbar-wrapper ${isSticky ? "sticky" : ""}`}>
        <div className="navbar-capsule">
          {/* ==============================================================
              2. MAIN DESKTOP HEADER 
              ============================================================== */}
          <header className="main-header desktop-only">
            <div className="header-left">
              <div className="navbar-brand-logo" onClick={() => navigate("/")} tabIndex={0} role="button" aria-label="Go to Home">
                <div className="brand-monogram-badge">O</div>
                <div className="brand-logo-text-group">
                  <span className="brand-logo-text">
                    ONE<span className="brand-highlight">CART</span>
                    <span className="brand-dot-accent" />
                  </span>
                  
                </div>
              </div>

              {/* SEGMENTED SWITCHER (SHOP / FOOD) */}
              <div className="segmented-switcher-small" role="group" aria-label="Store Mode">
                <button
                  type="button"
                  className={`switch-btn-small ${appMode === "SHOP" ? "active" : ""}`}
                  onClick={() => {
                    setAppMode("SHOP");
                    navigate("/");
                  }}
                >
                  Shop
                </button>
                <button
                  type="button"
                  className={`switch-btn-small ${appMode === "FOOD" ? "active" : ""}`}
                  onClick={() => {
                    setAppMode("FOOD");
                    navigate("/");
                  }}
                >
                  Food
                </button>
              </div>

              {/* LOCATION PILL */}
              <div className="nav-location-pill" onClick={() => setIsLocationModalOpen(true)} tabIndex={0} role="button" aria-label="Select delivery location">
                <FaMapMarkerAlt className="location-pin-icon" size={13} />
                <div className="nav-location-meta">
                  <small>Deliver to</small>
                  <strong>
                    {selectedLocation
                      ? `${selectedLocation.city || selectedLocation.label || "Saved"} ${selectedLocation.postalCode || ""}`.trim()
                      : "Select Location"}
                  </strong>
                </div>
                <FaChevronDown size={8} className="chevron-mini" />
              </div>
            </div>

            <div className="header-center">
              <form className="luxury-search-bar" onSubmit={handleSearch}>
                <FaSearch className="search-lead-icon" size={14} />
                <input
                  type="text"
                  className="search-input-field navbar-search-input"
                  placeholder={appMode === "FOOD" ? "Search gourmet cuisines, restaurants, dishes..." : "Search curated essentials, designer apparel, ceramics..."}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search catalog"
                />
                {searchQuery && (
                  <button type="button" className="search-clear-btn" onClick={() => setSearchQuery("")} aria-label="Clear search">
                    <FaTimes size={10} />
                  </button>
                )}
                <button type="submit" className="search-action-pill" aria-label="Submit search">
                  <span>Search</span>
                </button>
              </form>
            </div>

            <div className="header-right">
              {/* Direct Catalog Link */}
              <button
                type="button"
                className="nav-catalog-btn"
                onClick={() => navigate("/products")}
                aria-label="Explore Catalog"
              >
                Catalog
              </button>

              {/* UNIFIED ACCOUNT & LISTS WITH SEAMLESS MEGA-DROPDOWN */}
              <div
                className="nav-action-item account-trigger"
                onMouseEnter={handleAccountMouseEnter}
                onMouseLeave={handleAccountMouseLeave}
              >
                <div
                  className="nav-account-pill"
                  onClick={() => {
                    if (!isLoggedIn) navigate("/login");
                    else navigate("/profile");
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label="Account Menu"
                >
                  <div className="nav-user-avatar-mini">
                    {isLoggedIn ? (userName || userEmail || "U").charAt(0).toUpperCase() : <FaUser size={12} />}
                  </div>
                  <div className="nav-account-meta">
                    <small>{isLoggedIn ? "Account" : "Sign in"}</small>
                    <strong>{isLoggedIn ? (userName || "User").split(" ")[0] : "Join / Log in"}</strong>
                  </div>
                  <FaChevronDown size={8} className="chevron-mini" />
                </div>

                {isAccountDropdownOpen && (
                  <div
                    className="account-dropdown"
                    onMouseEnter={handleAccountMouseEnter}
                    onMouseLeave={handleAccountMouseLeave}
                  >
                    {isLoggedIn ? (
                      <>
                        {/* LOGGED IN USER PROFILE HEADER */}
                        <div className="account-dropdown-user-header">
                          <div className="account-user-avatar">
                            {(userName || userEmail || "U").charAt(0).toUpperCase()}
                          </div>
                          <div className="account-user-meta">
                            <div className="account-user-name">
                              {userName || "Valued Customer"}
                              {userRole && (
                                <span className="account-role-badge">
                                  {userRole.toUpperCase()}
                                </span>
                              )}
                            </div>
                            <div className="account-user-email">
                              {userEmail || "Signed in"}
                            </div>
                          </div>
                        </div>

                        <div className="account-dropdown-divider" />

                        <div className="account-dropdown-section-title">Your Account</div>

                        <div className="account-dropdown-list">
                          <div className="account-dropdown-item" onClick={() => { setIsAccountDropdownOpen(false); navigate("/profile"); }}>
                            <FaUser className="dropdown-item-icon" />
                            <div className="dropdown-item-content">
                              <span className="dropdown-item-title">Your Profile</span>
                              <small className="dropdown-item-sub">Personal details & preferences</small>
                            </div>
                          </div>

                          <div className="account-dropdown-item" onClick={() => { setIsAccountDropdownOpen(false); navigate("/orders"); }}>
                            <FaBoxOpen className="dropdown-item-icon" />
                            <div className="dropdown-item-content">
                              <span className="dropdown-item-title">Shopping Orders</span>
                              <small className="dropdown-item-sub">Track deliveries & view history</small>
                            </div>
                          </div>

                          <div className="account-dropdown-item" onClick={() => { setIsAccountDropdownOpen(false); navigate("/food-orders"); }}>
                            <FaUtensils className="dropdown-item-icon" />
                            <div className="dropdown-item-content">
                              <span className="dropdown-item-title">Food Orders</span>
                              <small className="dropdown-item-sub">Restaurant meals & delivery status</small>
                            </div>
                          </div>

                          <div className="account-dropdown-item" onClick={() => { setIsAccountDropdownOpen(false); navigate("/wishlist"); }}>
                            <FaHeart className="dropdown-item-icon" />
                            <div className="dropdown-item-content">
                              <span className="dropdown-item-title">Your Wishlist</span>
                              <small className="dropdown-item-sub">
                                {wishlistCount > 0 ? `${wishlistCount} saved products` : "Saved favorites"}
                              </small>
                            </div>
                            {wishlistCount > 0 && <span className="dropdown-badge-counter">{wishlistCount}</span>}
                          </div>

                          <div className="account-dropdown-item" onClick={() => { setIsAccountDropdownOpen(false); setIsLocationModalOpen(true); }}>
                            <FaMapMarkerAlt className="dropdown-item-icon" />
                            <div className="dropdown-item-content">
                              <span className="dropdown-item-title">Saved Addresses</span>
                              <small className="dropdown-item-sub">Manage delivery addresses</small>
                            </div>
                          </div>

                          {/* Admin / Seller Quick Management */}
                          {(userRole === "admin" || userRole === "seller" || userRole === "vendor") && (
                            <>
                              <div className="account-dropdown-divider" />
                              <div className="account-dropdown-section-title admin-title">Store Management</div>
                              <div className="account-dropdown-item" onClick={() => { setIsAccountDropdownOpen(false); navigate("/create-category"); }}>
                                <FaPlusCircle className="dropdown-item-icon" style={{ color: "#2563eb" }} />
                                <div className="dropdown-item-content">
                                  <span className="dropdown-item-title">Add Category</span>
                                  <small className="dropdown-item-sub">Create new catalogue category</small>
                                </div>
                              </div>
                              <div className="account-dropdown-item" onClick={() => { setIsAccountDropdownOpen(false); navigate("/category"); }}>
                                <FaList className="dropdown-item-icon" style={{ color: "#2563eb" }} />
                                <div className="dropdown-item-content">
                                  <span className="dropdown-item-title">All Categories</span>
                                  <small className="dropdown-item-sub">View & manage categories</small>
                                </div>
                              </div>
                              <div className="account-dropdown-item" onClick={() => { setIsAccountDropdownOpen(false); navigate("/products/add"); }}>
                                <FaShoppingBag className="dropdown-item-icon" style={{ color: "#2563eb" }} />
                                <div className="dropdown-item-content">
                                  <span className="dropdown-item-title">Add Product</span>
                                  <small className="dropdown-item-sub">List new products to store</small>
                                </div>
                              </div>
                            </>
                          )}
                        </div>

                        <div className="account-dropdown-divider" />

                        <div
                          className="account-dropdown-item logout-item"
                          onClick={() => {
                            setIsAccountDropdownOpen(false);
                            handleLogout();
                          }}
                        >
                          <FaSignOutAlt className="dropdown-item-icon" />
                          <span className="dropdown-item-title">Sign Out</span>
                        </div>
                      </>
                    ) : (
                      <>
                        {/* GUEST SIGN IN CTA */}
                        <div className="account-dropdown-guest-header">
                          <button
                            className="account-dropdown-signin-btn"
                            onClick={() => {
                              setIsAccountDropdownOpen(false);
                              navigate("/login");
                            }}
                          >
                            <FaSignInAlt style={{ marginRight: "6px" }} /> Sign In
                          </button>
                          <div className="account-dropdown-signup-prompt">
                            <span>New customer?</span>{" "}
                            <span
                              className="account-dropdown-link"
                              onClick={() => {
                                setIsAccountDropdownOpen(false);
                                navigate("/register");
                              }}
                            >
                              Start here.
                            </span>
                          </div>
                        </div>

                        <div className="account-dropdown-divider" />

                        <div className="account-dropdown-section-title">Your Lists & Account</div>

                        <div className="account-dropdown-list">
                          <div className="account-dropdown-item" onClick={() => { setIsAccountDropdownOpen(false); navigate("/login"); }}>
                            <FaBoxOpen className="dropdown-item-icon" />
                            <div className="dropdown-item-content">
                              <span className="dropdown-item-title">Your Orders</span>
                              <small className="dropdown-item-sub">Track, return or buy again</small>
                            </div>
                          </div>

                          <div className="account-dropdown-item" onClick={() => { setIsAccountDropdownOpen(false); navigate("/wishlist"); }}>
                            <FaHeart className="dropdown-item-icon" />
                            <div className="dropdown-item-content">
                              <span className="dropdown-item-title">Your Wishlist</span>
                              <small className="dropdown-item-sub">Saved products & alerts</small>
                            </div>
                            {wishlistCount > 0 && <span className="dropdown-badge-counter">{wishlistCount}</span>}
                          </div>

                          <div className="account-dropdown-item" onClick={() => {
                            setIsAccountDropdownOpen(false);
                            const dealsEl = document.getElementById("flash-sale-section");
                            if (dealsEl) dealsEl.scrollIntoView({ behavior: "smooth" });
                            else navigate("/products");
                          }}>
                            <FaFire className="dropdown-item-icon deals-icon" />
                            <div className="dropdown-item-content">
                              <span className="dropdown-item-title">Deals & Offers</span>
                              <small className="dropdown-item-sub">Daily discounts & coupons</small>
                            </div>
                          </div>

                          <div className="account-dropdown-item" onClick={() => { setIsAccountDropdownOpen(false); setIsLocationModalOpen(true); }}>
                            <FaMapMarkerAlt className="dropdown-item-icon" />
                            <div className="dropdown-item-content">
                              <span className="dropdown-item-title">Delivery Location</span>
                              <small className="dropdown-item-sub">Select or change pincode</small>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* WISHLIST BUTTON */}
              <div
                className="nav-icon-circle-btn"
                onClick={() => navigate("/wishlist")}
                title="Your Wishlist"
                role="button"
                tabIndex={0}
                aria-label="View Wishlist"
              >
                <FaHeart size={16} />
                {wishlistCount > 0 && <span className="nav-pill-badge">{wishlistCount}</span>}
              </div>

              {/* LUXURY CART BUTTON */}
              <div
                className="nav-cart-luxury-btn"
                onClick={() => setIsCartOpen(true)}
                title="Shopping Cart"
                role="button"
                tabIndex={0}
                aria-label="Open Shopping Cart"
              >
                <FaShoppingCart size={15} />
                <span className="nav-cart-label">Cart</span>
                <span className="nav-cart-badge">{cartCount}</span>
              </div>
            </div>
          </header>
        </div> {/* end .navbar-capsule */}

        {/* ==============================================================
            3. MOBILE NAVIGATION (3 ROWS)
            ============================================================== */}
        <header className="mobile-header mobile-only">
          <div className="mobile-row-1">
            <FaBars className="menu-icon" />
            <div className="navbar-brand-logo" onClick={() => navigate("/")}>
              <div className="brand-icon-pill" style={{ width: 28, height: 28, fontSize: 14 }}>🛍️</div>
              <span className="brand-logo-text" style={{ fontSize: 20 }}>
                One<span className="brand-highlight">Cart</span>
              </span>
            </div>
            <div className="cart-trigger" onClick={() => setIsCartOpen(true)}>
              <FaShoppingCart className="nav-icon" />
              {cartCount > 0 && <span className="icon-badge">{cartCount}</span>}
            </div>
          </div>

          <div className="mobile-row-2">
            <form className="search-bar-container" onSubmit={handleSearch}>
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder={appMode === "FOOD" ? "Search food or restaurants..." : "Search products..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>
          </div>

          <div className="mobile-row-3">
            <div className="segmented-switcher full-width">
              <div className={`switch-bg ${appMode === "FOOD" ? "food-active" : "shop-active"}`} />
              <button className={`switch-btn ${appMode === "SHOP" ? "active" : ""}`} onClick={() => { setAppMode("SHOP"); navigate("/"); }}>
                🛍 SHOP
              </button>
              <button className={`switch-btn ${appMode === "FOOD" ? "active" : ""}`} onClick={() => { setAppMode("FOOD"); navigate("/"); }}>
                🍔 FOOD
              </button>
            </div>
          </div>
        </header>

        {/* MOBILE BOTTOM STICKY NAV */}
        <nav className="mobile-bottom-nav mobile-only">
          <div className="bottom-nav-item active" onClick={() => navigate("/")}>
            <FaHome />
            <span>Home</span>
          </div>
          <div className="bottom-nav-item" onClick={() => navigate("/products")}>
            {appMode === "SHOP" ? <FaList /> : <FaSearch />}
            <span>{appMode === "SHOP" ? "Categories" : "Search"}</span>
          </div>
          <div className="bottom-nav-item" onClick={() => navigate(appMode === "SHOP" ? "/wishlist" : "/food-orders")} style={{ position: 'relative' }}>
            {appMode === "SHOP" ? <FaHeart style={{ color: wishlistCount > 0 ? '#ef4444' : undefined }} /> : <FaShoppingBag />}
            <span>{appMode === "SHOP" ? "Wishlist" : "Orders"}</span>
            {appMode === "SHOP" && wishlistCount > 0 && (
              <span className="bottom-badge" style={{ background: '#ef4444' }}>{wishlistCount}</span>
            )}
          </div>
          <div className="bottom-nav-item" onClick={() => setIsCartOpen(true)}>
            <FaShoppingCart />
            <span>Cart</span>
            {cartCount > 0 && <span className="bottom-badge">{cartCount}</span>}
          </div>
          <div className="bottom-nav-item" onClick={() => navigate("/profile")}>
            <FaUser />
            <span>Account</span>
          </div>
        </nav>
      </div>

      {/* ==============================================================
          4. CART DRAWER OVERLAY
          ============================================================== */}
      {isCartOpen && (
        <div className="cart-drawer-overlay" onClick={() => setIsCartOpen(false)}>
          <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="cart-drawer-header">
              <h2>Your Cart ({cartCount})</h2>
              <button className="close-btn" onClick={() => setIsCartOpen(false)}>
                <FaTimes />
              </button>
            </div>

            <div className="cart-drawer-body">
              {products.length === 0 ? (
                <div className="empty-cart-msg">
                  <FaShoppingCart size={48} color="#cbd5e1" />
                  <p>Your cart is empty.</p>
                  <button className="continue-shopping-btn" onClick={() => { setIsCartOpen(false); navigate("/products"); }}>
                    Start {appMode === "SHOP" ? "Shopping" : "Ordering"}
                  </button>
                </div>
              ) : (
                <div className="cart-items-list">
                  {products.map((item, idx) => (
                    <div key={item._id || idx} className={`drawer-cart-item ${appMode === "FOOD" ? "food-layout" : ""}`}>
                      <img
                        src={item.thumbnail || item.images?.[0]}
                        alt={item.title || "Product"}
                        onError={(e) => { e.target.src = "https://via.placeholder.com/60x60?text=?"; }}
                      />
                      <div className="item-details">
                        {appMode === "FOOD" && item.restaurant && <small className="restaurant-name">{item.restaurant}</small>}
                        <h4>{item.title}</h4>
                        <p className="item-price">₹{(item.discountPrice ?? item.price ?? 0).toLocaleString()}</p>

                        {/* Qty + Remove controls */}
                        <div className="qty-controls">
                          <button
                            className="qty-btn"
                            onClick={() => handleCartQty(item._id, -1)}
                            disabled={item.quantity <= 1}
                          >−</button>
                          <span className="qty-value">{item.quantity}</span>
                          <button
                            className="qty-btn"
                            onClick={() => handleCartQty(item._id, 1)}
                          >+</button>
                          <button
                            className="remove-cart-btn"
                            onClick={() => handleCartRemove(item._id)}
                            title="Remove item"
                          >
                            <FaTrash size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {products.length > 0 && (
              <div className="cart-drawer-footer">
                {appMode === "SHOP" ? (
                  <>
                    <div className="delivery-progress">
                      <p>You're ₹{Math.max(0, 999 - cartTotal)} away from <strong>FREE DELIVERY</strong></p>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${Math.min(100, (cartTotal / 999) * 100)}%` }}></div>
                      </div>
                    </div>
                    <div className="drawer-totals">
                      <span>Subtotal</span>
                      <strong>₹{cartTotal.toLocaleString()}</strong>
                    </div>
                    <div className="drawer-totals">
                      <span>Delivery</span>
                      <strong>{cartTotal > 999 ? "FREE" : "₹40"}</strong>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="drawer-totals">
                      <span>Subtotal</span>
                      <strong>₹{cartTotal.toLocaleString()}</strong>
                    </div>
                    <div className="drawer-totals">
                      <span>Taxes & Charges</span>
                      <strong>₹45</strong>
                    </div>
                    <div className="drawer-totals">
                      <span>Delivery Fee</span>
                      <strong>₹30</strong>
                    </div>
                  </>
                )}

                <div className="drawer-totals grand-total">
                  <span>Total</span>
                  <strong>₹{(cartTotal + (appMode === "FOOD" ? 75 : (cartTotal > 999 ? 0 : 40))).toLocaleString()}</strong>
                </div>

                <button className={`checkout-btn ${appMode === "FOOD" ? "food-btn" : ""}`} onClick={() => { setIsCartOpen(false); navigate("/checkout"); }}>
                  {appMode === "SHOP" ? "Proceed to Checkout" : "Place Order"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==============================================================
          5. LOCATION MODAL
          ============================================================== */}
      {isLocationModalOpen && (
        <div className="modal-overlay" onClick={() => setIsLocationModalOpen(false)}>
          <div className="location-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Select Delivery Location</h3>
              <button onClick={() => setIsLocationModalOpen(false)}><FaTimes /></button>
            </div>
            <div className="modal-body">
              <div className="location-search">
                <FaSearch />
                <input
                  type="text"
                  placeholder="Filter saved addresses..."
                  value={locationSearch}
                  onChange={(e) => setLocationSearch(e.target.value)}
                />
              </div>

              <h4>Saved Addresses</h4>
              {!isLoggedIn ? (
                <div className="saved-address" onClick={() => { setIsLocationModalOpen(false); navigate("/login"); }} style={{ cursor: "pointer" }}>
                  <FaSignInAlt className="addr-icon" />
                  <div>
                    <strong>Sign in required</strong>
                    <p>Sign in to view and select your saved delivery addresses.</p>
                  </div>
                </div>
              ) : savedAddresses.length === 0 ? (
                <div className="saved-address" onClick={() => { setIsLocationModalOpen(false); navigate("/profile"); }} style={{ cursor: "pointer" }}>
                  <FaMapMarkerAlt className="addr-icon" />
                  <div>
                    <strong>No saved addresses</strong>
                    <p>Click here to add a delivery address in your profile.</p>
                  </div>
                </div>
              ) : (
                savedAddresses
                  .filter((addr) => {
                    if (!locationSearch.trim()) return true;
                    const q = locationSearch.toLowerCase();
                    return (
                      (addr.label || "").toLowerCase().includes(q) ||
                      (addr.street || "").toLowerCase().includes(q) ||
                      (addr.city || "").toLowerCase().includes(q) ||
                      (addr.postalCode || "").toLowerCase().includes(q)
                    );
                  })
                  .map((addr, idx) => (
                    <div
                      key={addr._id || idx}
                      className="saved-address"
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        setSelectedLocation(addr);
                        setIsLocationModalOpen(false);
                      }}
                    >
                      <FaHome className="addr-icon" />
                      <div>
                        <strong>{addr.label || "Address"}</strong>
                        <p>{[addr.street, addr.city, addr.state, addr.postalCode].filter(Boolean).join(", ")}</p>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}