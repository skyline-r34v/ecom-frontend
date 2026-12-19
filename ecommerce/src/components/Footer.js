import React from "react";
import { useNavigate } from "react-router-dom";
import { 
  FaShieldAlt, 
  FaShippingFast, 
  FaUndoAlt, 
  FaCreditCard, 
  FaLock, 
  FaInstagram, 
  FaTwitter, 
  FaLinkedin, 
  FaYoutube 
} from "react-icons/fa";

export default function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="mega-footer" role="contentinfo">
      {/* Top Value Propositions / Trust Strip */}
      <div style={{
        maxWidth: "var(--container-max, 1440px)",
        margin: "0 auto 48px auto",
        paddingBottom: "36px",
        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "24px"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{
            width: "44px",
            height: "44px",
            borderRadius: "12px",
            background: "rgba(79, 70, 229, 0.15)",
            border: "1px solid rgba(79, 70, 229, 0.3)",
            color: "var(--primary, #4f46e5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "18px",
            flexShrink: 0
          }}>
            <FaShippingFast />
          </div>
          <div>
            <strong style={{ display: "block", color: "#ffffff", fontSize: "14px", fontWeight: "700" }}>Express Courier Dispatch</strong>
            <small style={{ color: "#94a3b8", fontSize: "12px" }}>Priority air shipping on orders above ₹499</small>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{
            width: "44px",
            height: "44px",
            borderRadius: "12px",
            background: "rgba(16, 185, 129, 0.15)",
            border: "1px solid rgba(16, 185, 129, 0.3)",
            color: "var(--success, #10b981)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "18px",
            flexShrink: 0
          }}>
            <FaShieldAlt />
          </div>
          <div>
            <strong style={{ display: "block", color: "#ffffff", fontSize: "14px", fontWeight: "700" }}>100% Genuine Certified</strong>
            <small style={{ color: "#94a3b8", fontSize: "12px" }}>Direct brand warranty & original seals</small>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{
            width: "44px",
            height: "44px",
            borderRadius: "12px",
            background: "rgba(244, 63, 94, 0.15)",
            border: "1px solid rgba(244, 63, 94, 0.3)",
            color: "var(--danger, #f43f5e)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "18px",
            flexShrink: 0
          }}>
            <FaUndoAlt />
          </div>
          <div>
            <strong style={{ display: "block", color: "#ffffff", fontSize: "14px", fontWeight: "700" }}>7-Day Frictionless Return</strong>
            <small style={{ color: "#94a3b8", fontSize: "12px" }}>Instant replacements & doorstep pickup</small>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{
            width: "44px",
            height: "44px",
            borderRadius: "12px",
            background: "rgba(245, 158, 11, 0.15)",
            border: "1px solid rgba(245, 158, 11, 0.3)",
            color: "var(--accent-gold, #f59e0b)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "18px",
            flexShrink: 0
          }}>
            <FaLock />
          </div>
          <div>
            <strong style={{ display: "block", color: "#ffffff", fontSize: "14px", fontWeight: "700" }}>256-Bit SSL Protection</strong>
            <small style={{ color: "#94a3b8", fontSize: "12px" }}>Encrypted UPI, Cards & Net Banking</small>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="footer-grid">
        <div className="footer-col">
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
            <span style={{
              width: "32px",
              height: "32px",
              borderRadius: "8px",
              background: "var(--grad-primary, linear-gradient(135deg, #4f46e5, #4338ca))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ffffff",
              fontWeight: "900",
              fontSize: "16px"
            }}>O</span>
            <h3 style={{ fontSize: "22px", letterSpacing: "-0.5px", margin: 0, color: "#ffffff" }}>OneKart</h3>
          </div>
          <p style={{ maxWidth: "340px", lineHeight: "1.7", color: "#94a3b8" }}>
            OneKart is the next-generation multi-category platform for curated electronics, designer apparel, botanical apothecary, and refined living essentials.
          </p>
          <div style={{ display: "flex", gap: "12px", marginTop: "18px" }}>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" style={{ color: "#94a3b8", fontSize: "16px" }} aria-label="Instagram"><FaInstagram /></a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" style={{ color: "#94a3b8", fontSize: "16px" }} aria-label="Twitter"><FaTwitter /></a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" style={{ color: "#94a3b8", fontSize: "16px" }} aria-label="LinkedIn"><FaLinkedin /></a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" style={{ color: "#94a3b8", fontSize: "16px" }} aria-label="YouTube"><FaYoutube /></a>
          </div>
        </div>

        <div className="footer-col">
          <h3>CUSTOMER CARE</h3>
          <p onClick={() => navigate("/profile")}>Help Center & FAQ</p>
          <p onClick={() => navigate("/my-orders")}>Track Your Order</p>
          <p onClick={() => navigate("/profile")}>Shipping Policy</p>
          <p onClick={() => navigate("/profile")}>Returns & Refunds</p>
          <p onClick={() => navigate("/profile")}>Contact Concierge</p>
        </div>

        <div className="footer-col">
          <h3>COLLECTIONS</h3>
          <p onClick={() => navigate("/products")}>All Products</p>
          <p onClick={() => navigate("/category")}>Shop by Category</p>
          <p onClick={() => navigate("/brands")}>Official Brand Partners</p>
          <p onClick={() => navigate("/wishlist")}>Your Wishlist</p>
          <p onClick={() => navigate("/cart")}>Shopping Bag</p>
        </div>

        <div className="footer-col">
          <h3>POLICIES</h3>
          <p>Privacy & Data Security</p>
          <p>Terms of Service</p>
          <p>Authenticity Guarantee</p>
          <p>Compliance & Ethics</p>
          <p>Cookie Preferences</p>
        </div>

        <div className="footer-col">
          <h3>DISPATCH HUB</h3>
          <p>📍 Bandra Kurla Complex, Mumbai</p>
          <p>⚡ Air Cargo Express Network</p>
          <p>🕒 Mon – Sat, 8:00 AM – 11:00 PM</p>
          <p style={{ color: "var(--primary-light, #eef2ff)", fontWeight: "700", marginTop: "8px" }}>
            📞 1800-ONEKART-VIP
          </p>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="footer-bottom">
        <p>© 2026 OneKart Commerce Inc. All rights reserved.</p>
        <div className="payment-methods">
          <span><FaCreditCard style={{ marginRight: "4px" }} /> UPI Instant</span>
          <span>Visa Platinum</span>
          <span>Mastercard World</span>
          <span>RuPay Premium</span>
          <span>Net Banking</span>
          <span className="secure-badge"><FaLock style={{ marginRight: "4px" }} /> 256-Bit SSL Encrypted</span>
        </div>
      </div>
    </footer>
  );
}
