# Frontend Security Vulnerability Report

This document summarizes security vulnerabilities and architectural risks identified in the `ecom-frontend` (`ecommerce/`) React application. Findings are grouped by severity and include exact file references, security impact, and recommended remediations.

---

## Summary of Findings

| ID | Severity | Title | Status |
| --- | --- | --- | --- |
| SEC-01 | Critical | Client-Side Price, Tax & Order Total Calculation Sent to Payment/Order APIs | Open (requires backend enforcement) |
| SEC-02 | High | JWT & Sensitive User PII Stored in `localStorage` + Duplicated Across Headers | Open |
| SEC-03 | High | Client-Side-Only Authorization & Unguarded Privileged Routes | Open |
| SEC-04 | High | Unauthenticated Payment Endpoints & Client-Supplied `userId` (IDOR Risk) | Open (API / frontend-backend contract) |
| SEC-05 | Medium | Missing Content Security Policy (CSP) & Subresource Integrity (SRI) | Open |
| SEC-06 | Medium | Arbitrary External URL Fetching & Weak File Upload Validation | Open |
| SEC-07 | Medium | Weak Password Validation & Unvalidated URL Inputs | Open |
| SEC-08 | Medium | Outdated Dependencies (`xlsx@0.18.5`, `react-scripts@5.0.1`) | Open (offline `npm audit` could not reach registry) |
| SEC-09 | Low | Verbose Console Logging & Incomplete Session Cleanup on Logout/401 | Open |
| SEC-10 | Resolved in Session | Hardcoded Live Razorpay Key, Cleartext `http://localhost:5000` Fetch, Client Promo Discount, Unguarded `JSON.parse` | Mitigated in frontend (rotation/backend checks still advised) |

---

## Detailed Findings

### SEC-01 (Critical): Client-Side Price, Tax, and Total Calculation
- **Affected Files:**
  - `ecommerce/src/pages/Profile/Checkout.js` (lines 42–60, 200–226, 291–296)
  - `ecommerce/src/pages/Profile/Cart.js` (lines 115–128)
- **Description:**
  `Checkout.js` reads `checkoutData` (which includes `product.price`, `product.discountPrice`, and `quantity`) from `localStorage` and computes `itemsTotal`, `shippingFee`, `tax` (18%), and `grandTotal` entirely in browser JavaScript. It then sends `amount: grandTotal` directly to `POST /api/payments/create-order` and sends the client-constructed `items` array to `POST /api/orders/create` and `POST /api/payments/verify-payment`.
- **Impact:**
  Any user can modify `localStorage.getItem("checkoutData")` or intercept the HTTP request to submit arbitrary prices or totals (e.g., paying `₹1` for high-value items) unless the backend ignores client prices and recalculates totals from authoritative database records.
- **Remediation:**
  1. Never trust client-supplied prices, taxes, shipping fees, or totals for payment or order creation.
  2. Pass only `productId` and `quantity` to the backend, and compute all monetary values strictly server-side from database product documents.
  3. Re-fetch current product details via `GET /api/products/:id` when rendering checkout instead of relying on `localStorage`.

---

### SEC-02 (High): JWT & User PII Stored in `localStorage` + Multi-Header Token Exposure
- **Affected Files:**
  - `ecommerce/src/pages/Login.js` (lines 41–46)
  - `ecommerce/src/api.js` (lines 25–32, 54–58)
- **Description:**
  1. On login, the JWT (`token`) and user PII (`name`, `role`, `email`, `userId`, `mobile`) are persisted in `localStorage`.
  2. `api.js` attaches the raw JWT simultaneously to **four** custom/standard headers (`Authorization`, `token`, `x-access-token`, `auth-token`) on every outbound request.
- **Impact:**
  - Any Cross-Site Scripting (XSS) vulnerability or compromised third-party script running in the page origin can read `localStorage.getItem("token")` and exfiltrate long-lived session tokens and user PII.
  - Duplicating the bearer token across non-standard headers (`token`, `x-access-token`, `auth-token`) increases the likelihood of tokens being logged by proxies, CDNs, or APM tools.
- **Remediation:**
  1. Migrate session authentication to `HttpOnly`, `Secure`, `SameSite=Lax` (or `Strict`) cookies set by the backend.
  2. Standardize on a single `Authorization: Bearer <token>` header if bearer tokens are temporarily required.
  3. Minimize PII stored in browser storage.

---

### SEC-03 (High): Client-Side-Only Authorization & Unguarded Admin/Seller Routes
- **Affected Files:**
  - `ecommerce/src/App.js` (lines 48–57, 75–86, 103–118)
  - `ecommerce/src/pages/Products/CreateProduct.js` (lines 124–135)
  - `ecommerce/src/pages/Categories/CreateCategory.js` (lines 50–60)
  - `ecommerce/src/pages/Brands/Create.js` (lines 20–37)
  - `ecommerce/src/components/Navbar.js` (line 390)
- **Description:**
  - `App.js` reads `role` from `localStorage.getItem("role")` and listens for a custom browser `roleChanged` event to conditionally mount `/admin/orders`, `/transporter-dashboard`, and `/driver-dashboard`.
  - Several privileged routes are mounted **unconditionally** without any role or authentication guard:
    - `/products/add` (`CreateProduct`)
    - `/products/edit/:id` (`EditProduct`)
    - `/create-category` (`CreateCategory`)
    - `/edit-category/:id` (`EditCategory`)
    - `/users` (`User`) and `/users/:id` (`UserDetails`)
    - `/brands/create` (`BrandCreate`) and `/brands/edit/:slug` (`BrandEdit`)
  - Management components rely on `localStorage.getItem("role")` for access checks.
- **Impact:**
  Any unauthenticated visitor or regular customer can navigate directly to admin/seller pages (exposing admin UI, internal endpoints, and workflows) or bypass client-side role checks by editing `localStorage.setItem("role", "admin")` in DevTools.
- **Remediation:**
  1. Wrap protected routes in a `<ProtectedRoute allowedRoles={[...]} />` component backed by verified user session state from `POST /api/users/profile` (not mutable `localStorage.role`).
  2. Enforce strict server-side RBAC on every API endpoint regardless of frontend route guards.

---

### SEC-04 (High): Public Payment Endpoints & Client-Supplied `userId` (IDOR Risk)
- **Affected Files:**
  - `ecommerce/src/API-DOC.md` (lines 46, 48, 123–128, 144)
  - `ecommerce/src/pages/Profile/Checkout.js` (lines 84, 217–226)
  - `ecommerce/src/pages/Profile/Profile.js` (lines 41, 84, 130, 157, 185)
  - `ecommerce/src/pages/Products/Products.js` (line 127)
  - `ecommerce/src/pages/UserDetails.js` (line 32)
- **Description:**
  - Per `API-DOC.md`, `POST /api/payments/create-order` and `POST /api/payments/verify-payment` are public (no authentication required), and `verify-payment` accepts a client-supplied `orderData.userId`.
  - `POST /api/users/profile` and `POST /api/users/wishlist` accept a client-supplied `userId` in the JSON body.
  - Additionally, `API-DOC.md` notes a backend auth discrepancy on `/api/ratings/*` (`req.user.id` vs `req.user.userId`).
- **Impact:**
  If the backend trusts the request body's `userId` instead of the authenticated JWT subject (`req.user.userId`), an authenticated user can read/modify another user's profile, addresses, or wishlist, or create orders attributed to another `userId` (Insecure Direct Object Reference).
- **Remediation:**
  1. Require authentication on `/api/payments/*` and derive `userId` strictly from the verified JWT on the backend.
  2. Only allow an explicit `userId` parameter on `/api/users/profile` when the caller has `admin` role; otherwise default strictly to `req.user.userId`.

---

### SEC-05 (Medium): Missing Content Security Policy (CSP) & Subresource Integrity (SRI)
- **Affected Files:**
  - `ecommerce/public/index.html` (lines 15–25)
- **Description:**
  - `index.html` loads `https://checkout.razorpay.com/v1/checkout.js` without an `integrity` or `crossorigin` attribute, and does not define a `Content-Security-Policy` meta tag or HTTP header configuration.
- **Impact:**
  Without CSP, any XSS injection has unrestricted script execution and data exfiltration capabilities. Loading external scripts without SRI increases exposure to CDN/supply-chain tampering (though Razorpay's dynamic checkout script frequently updates, CSP `script-src` allowlisting should still restrict allowed origins).
- **Remediation:**
  1. Configure strict `Content-Security-Policy` headers at the hosting/CDN layer (restricting `script-src`, `connect-src`, `img-src`, `frame-ancestors 'none'`).
  2. Add `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy` response headers.

---

### SEC-06 (Medium): Arbitrary External URL Fetching & Weak File Upload Validation
- **Affected Files:**
  - `ecommerce/src/utils/excelUtils.js` (lines 16–37, 530–581)
  - `ecommerce/src/pages/Products/CreateProduct.js` (lines 9, 97–118, 393, 421)
  - `ecommerce/src/pages/Categories/CreateCategory.js` (lines 226–230)
- **Description:**
  - `urlToFile()` in `excelUtils.js` performs `fetch(clean, { mode: "cors" })` and loads `<img src={clean}>` for any `http://` or `https://` URL found in uploaded Excel spreadsheets, without restricting to HTTPS, blocking private/loopback IPs, or verifying file magic bytes.
  - `CreateProduct.js` and `CreateCategory.js` permit up to 15 MB or unvalidated image uploads relying only on client-side file size and `accept="image/*"` attributes.
- **Impact:**
  Untrusted Excel workbooks can trigger unwanted outbound client requests (`http://` cleartext, internal network probing from the admin's browser, or tracking pixels) and upload oversized or non-image files if backend validation is absent.
- **Remediation:**
  1. Enforce `https://` only and validate against an explicit domain allowlist in `urlToFile()`.
  2. Enforce MIME type, extension, and magic-byte inspection on the backend for all multipart uploads (`products`, `categories`, `brands`).

---

### SEC-07 (Medium): Weak Password Policy & Unvalidated URL Inputs
- **Affected Files:**
  - `ecommerce/src/pages/Register.js` (lines 88–92)
  - `ecommerce/src/pages/ForgotPassword.js` (lines 103–108)
  - `ecommerce/src/pages/Brands/Create.js` (lines 107–112)
  - `ecommerce/src/pages/Brands/Update.js` (lines 91–97)
- **Description:**
  - Registration and password reset forms only validate `required: true` on password inputs without minimum length or strength checks.
  - Brand `website` inputs accept arbitrary text (`type="text"`) without validating `http://` or `https://` schemes.
- **Impact:**
  - Weak passwords increase credential stuffing and brute-force risk.
  - Unvalidated website strings stored in the database could introduce `javascript:` URI XSS vulnerabilities if rendered directly in `<a href={brand.website}>`.
- **Remediation:**
  1. Enforce minimum password length (e.g., 8+ characters) and complexity feedback on Register and Reset Password forms (alongside backend enforcement and rate-limiting on `/users/login` and `/users/reset-password`).
  2. Validate URL inputs to allow only `https://` or `http://` schemes before submission and before rendering as links.

---

### SEC-08 (Medium): Dependency Hygiene (`xlsx@0.18.5`, `react-scripts@5.0.1`)
- **Affected Files:**
  - `ecommerce/package.json` (lines 17, 19)
  - `ecommerce/package-lock.json`
- **Description:**
  - The project depends on `xlsx@^0.18.5` (SheetJS community edition on npm) and `react-scripts@5.0.1`.
  - Note: Running `npm audit` in this sandboxed environment failed because network access to `registry.npmjs.org` is disabled (`ENOTFOUND registry.npmjs.org`).
- **Impact:**
  Unmaintained or older versions of `xlsx` (`0.18.5`) and `react-scripts@5.0.1` transitive dependencies have known CVEs (such as prototype pollution / ReDoS in `xlsx` and build-time dependency vulnerabilities in `react-scripts`). Parsing untrusted `.xlsx` files client-side increases exposure to parser-level bugs.
- **Remediation:**
  1. Run `npm audit` in a networked environment and review all high/critical advisories.
  2. Upgrade or migrate from `xlsx@0.18.5` (e.g., to SheetJS's current maintained distribution or `exceljs` with strict cell/size limits) and plan migration off `react-scripts` (e.g., to Vite).

---

### SEC-09 (Low): Verbose Console Logging & Incomplete Session Cleanup
- **Affected Files:**
  - `ecommerce/src/pages/Profile/Cart.js` (line 38)
  - `ecommerce/src/pages/Categories/Editcategory.js` (line 27)
  - `ecommerce/src/api.js` (lines 53–59)
  - `ecommerce/src/pages/Categories/CreateCategory.js` (line 116)
- **Description:**
  - `Cart.js` logs the full backend cart payload (`console.log("Cart fetch response:", res.data)`), and `Editcategory.js` logs raw API responses.
  - On 401/expired tokens, `api.js` removes `token`, `role`, `userId`, `name`, and `email`, but leaves `mobile`, `checkoutData`, `wishlistIds`, and `cachedNavCategories` in `localStorage`. `CreateCategory.js` only removes `token` on 401/403.
- **Impact:**
  Stale PII (`mobile`) or checkout state can persist across user sessions on shared devices, and verbose logging exposes internal API structures in browser DevTools.
- **Remediation:**
  1. Strip debug `console.log` statements in production builds.
  2. Centralize session cleanup into one helper that clears all auth/user keys (`token`, `role`, `userId`, `name`, `email`, `mobile`, `checkoutData`, `wishlistIds`) on logout and 401 responses.

---

### SEC-10 (Mitigated in This Update): Previously Hardcoded Credentials, Cleartext HTTP, and Unsafe Parsing
During the API integration update, the following issues present in the original frontend were remediated:
1. **Hardcoded Live Razorpay Key (`Checkout.js`):** Removed hardcoded live key `rzp_live_SUNPDgjWZkSH6V` and replaced it with `process.env.REACT_APP_RAZORPAY_KEY_ID || data.key || ""`. *(Recommendation: rotate the exposed live key in Razorpay Dashboard if it was committed to a public or shared repository.)*
2. **Cleartext Localhost API Call (`Admin/User-Management/User.js`):** Replaced unauthenticated `fetch("http://localhost:5000/api/users")` with `api.post("/users/list", { page: 1, size: 10 })`.
3. **Client-Side Hardcoded Promo Discount (`Cart.js`):** Removed hardcoded `ONEKART10` 10% client-side discount logic that bypassed server validation.
4. **Unguarded `JSON.parse` (`Checkout.js`):** Wrapped `JSON.parse(localStorage.getItem("checkoutData"))` in `try/catch` to prevent uncaught crashes from corrupted storage values.
