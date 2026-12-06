import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { api } from "../services/api";
import { CLINIC_INFO } from "../data/clinicInfo";
import CouponWidget from "../components/CouponWidget";

const CATEGORIES = [
  "all",
  "Stress & Anxiety",
  "Sleep & Mind",
  "Students & Focus",
  "Teens & Adolescents",
  "Therapy Tools",
  "General Homeopathy"
];

export default function StorePage() {
  const { products, patient, showToast } = useApp();
  const [filter, setFilter] = useState("all");
  const [checkoutProduct, setCheckoutProduct] = useState(null);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custAddress, setCustAddress] = useState("");
  const [processing, setProcessing] = useState(false);

  const filteredProducts =
    filter === "all" ? products : products.filter((p) => p.category === filter);

  const openCheckout = (prod) => {
    setCheckoutProduct(prod);
    setAppliedCoupon(null);
    setCustName(patient?.name || "");
    setCustPhone(patient?.phone || "");
    setCustAddress("");
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!checkoutProduct) return;
    if (!/^[0-9]{10}$/.test(custPhone.trim())) {
      showToast("Please enter a valid 10-digit mobile number", "error");
      return;
    }

    setProcessing(true);
    try {
      const orderData = await api.createPaymentOrder({
        amount: checkoutProduct.price,
        title: checkoutProduct.title,
        type: "product",
        productId: checkoutProduct.id || checkoutProduct.customId,
        customerName: custName.trim(),
        customerPhone: custPhone.trim(),
        couponCode: appliedCoupon?.code || ""
      });

      const finalAmount = orderData.finalAmount ?? checkoutProduct.price;
      const discountAmount = orderData.discountAmount || 0;
      const originalAmount = orderData.originalAmount || checkoutProduct.price;
      const verifiedCode = orderData.couponCode || appliedCoupon?.code || "";

      const finalizeOrder = async (rzpResponse) => {
        const verifyRes = await api.verifyPayment({
          razorpay_order_id: rzpResponse.razorpay_order_id || orderData.orderId,
          razorpay_payment_id: rzpResponse.razorpay_payment_id,
          razorpay_signature: rzpResponse.razorpay_signature,
          type: "product",
          productId: checkoutProduct.id || checkoutProduct.customId,
          productTitle: checkoutProduct.title,
          amount: finalAmount,
          originalAmount,
          discountAmount,
          couponCode: verifiedCode,
          customerName: custName.trim(),
          customerPhone: custPhone.trim(),
          customerAddress: custAddress.trim(),
          customerEmail: patient?.email || ""
        });

        if (verifyRes.success) {
          showToast("Payment Successful! Order Confirmed.", "success");
          setCheckoutProduct(null);
          const couponText = verifiedCode ? `\n*Coupon Applied:* ${verifiedCode} (Saved ₹${discountAmount})` : "";
          const waMsg = encodeURIComponent(
            `Hello ${CLINIC_INFO.doctorName},\n\nI have placed a confirmed order:\n*Product:* ${checkoutProduct.title}\n*Paid Amount:* ₹${finalAmount}${couponText}\n*Customer:* ${custName}\n*Phone:* ${custPhone}\n*Address:* ${custAddress}\n*Payment ID:* ${rzpResponse.razorpay_payment_id || "Completed"}`
          );
          window.open(`https://wa.me/${CLINIC_INFO.whatsappNumber}?text=${waMsg}`, "_blank");
        }
      };

      if (orderData.isFree && finalAmount === 0) {
        await finalizeOrder({
          razorpay_order_id: orderData.orderId,
          razorpay_payment_id: `coupon_100_${Date.now()}`,
          razorpay_signature: "free_coupon_order"
        });
        return;
      }

      if (window.Razorpay && !orderData.isSimulation) {
        const rzp = new window.Razorpay({
          key: orderData.key,
          amount: orderData.amount,
          currency: orderData.currency || "INR",
          name: CLINIC_INFO.clinicShortName,
          description: `Order: ${checkoutProduct.title}`,
          image: CLINIC_INFO.logoUrl,
          order_id: orderData.orderId,
          prefill: { name: custName, contact: custPhone },
          theme: { color: "#0080b8" },
          handler: finalizeOrder
        });
        rzp.open();
      } else {
        const ok = window.confirm(
          `Razorpay Checkout (Simulation Mode)\nAmount: ₹${finalAmount}\n\nClick OK to simulate a successful payment.`
        );
        if (ok) {
          await finalizeOrder({
            razorpay_order_id: orderData.orderId,
            razorpay_payment_id: `pay_sim_${Date.now()}`,
            razorpay_signature: "mock_signature"
          });
        }
      }
    } catch (err) {
      showToast(err.message || "Payment failed", "error");
    } finally {
      setProcessing(false);
    }
  };

  const payableAmount = appliedCoupon ? appliedCoupon.finalAmount : checkoutProduct?.price || 0;

  return (
    <div className="page-section">
      <div className="tests-header-banner">
        <span className="portal-badge" style={{ background: "rgba(255,255,255,0.2)", color: "#fff", marginBottom: 10 }}>
          AYUSH &amp; Homoeopathic Care
        </span>
        <h2>Dr. Harsha's Wellness &amp; Remedy Store</h2>
        <p>
          Doctor-curated homoeopathic remedies, calming drops, student focus tonics, and guided reflection tools.
        </p>
        <div className="tests-safe-pill">
          <i className="fa-solid fa-shield-halved" /> Curated by {CLINIC_INFO.doctorName} • Online &amp; WhatsApp Ordering
        </div>
      </div>

      <div className="store-filters">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`store-filter-btn ${filter === cat ? "active" : ""}`}
            onClick={() => setFilter(cat)}
          >
            {cat === "all" ? "All Products" : cat}
          </button>
        ))}
      </div>

      <div className="products-grid">
        {filteredProducts.length === 0 ? (
          <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: 40, color: "var(--light)" }}>
            No products found in this category.
          </div>
        ) : (
          filteredProducts.map((prod) => {
            const isOutOfStock = prod.stockStatus === "out_of_stock";
            const discountPct =
              prod.originalPrice && prod.originalPrice > prod.price
                ? Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100)
                : 0;
            const waText = encodeURIComponent(
              `Hello ${CLINIC_INFO.doctorName},\n\nI would like to order *${prod.title}* (₹${prod.price}) from Dr. Harsha's Clinic store.`
            );

            return (
              <div className="product-card" key={prod.id || prod.customId}>
                <div className="product-img-wrap">
                  <img
                    src={prod.image || CLINIC_INFO.logoUrl}
                    alt={prod.title}
                    onError={(e) => {
                      e.currentTarget.src = CLINIC_INFO.logoUrl;
                    }}
                  />
                  {prod.badge && <span className="product-tag">{prod.badge}</span>}
                  <span className={`product-stock-tag ${isOutOfStock ? "out-stock" : "in-stock"}`}>
                    {isOutOfStock ? "Out of Stock" : "In Stock"}
                  </span>
                </div>

                <div className="product-body">
                  <div>
                    <div className="product-category">{prod.category}</div>
                    <h4 className="product-title">{prod.title}</h4>
                    <p className="product-desc">{prod.description}</p>
                    {prod.usage && (
                      <p style={{ fontSize: "0.78rem", color: "var(--secondary)", marginBottom: 10 }}>
                        <strong>Usage:</strong> {prod.usage}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="product-price-row">
                      <span className="product-price">₹{prod.price}</span>
                      {prod.originalPrice && <span className="product-original-price">₹{prod.originalPrice}</span>}
                      {discountPct > 0 && <span className="product-discount">{discountPct}% OFF</span>}
                    </div>

                    {isOutOfStock ? (
                      <button type="button" className="portal-btn portal-btn-secondary" style={{ width: "100%" }} disabled>
                        Currently Unavailable
                      </button>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        <button
                          type="button"
                          className="portal-btn portal-btn-primary"
                          style={{ width: "100%" }}
                          onClick={() => openCheckout(prod)}
                        >
                          <i className="fa-solid fa-credit-card" /> Pay Online (Razorpay / UPI)
                        </button>
                        <a
                          href={`https://wa.me/${CLINIC_INFO.whatsappNumber}?text=${waText}`}
                          target="_blank"
                          rel="noreferrer"
                          className="portal-btn portal-btn-wa"
                          style={{ width: "100%", fontSize: "0.86rem" }}
                        >
                          <i className="fa-brands fa-whatsapp" /> Order on WhatsApp
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Product Checkout Modal */}
      {checkoutProduct && (
        <div className="portal-modal-backdrop">
          <div className="portal-modal" style={{ maxWidth: 540 }}>
            <div className="portal-modal-header">
              <h3>
                <i className="fa-solid fa-credit-card" style={{ color: "var(--primary)" }} /> Secure Online Checkout
              </h3>
              <button type="button" className="portal-modal-close" onClick={() => setCheckoutProduct(null)}>
                &times;
              </button>
            </div>

            <form onSubmit={handleCheckoutSubmit}>
              <div className="portal-modal-body">
                <div
                  style={{
                    background: "var(--primary-light)",
                    borderRadius: 12,
                    padding: "14px 18px",
                    marginBottom: 14,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}
                >
                  <div>
                    <strong>{checkoutProduct.title}</strong>
                    <div style={{ fontSize: "0.8rem", color: "var(--primary-dark)" }}>Dr. Harsha's Clinic Store</div>
                    {appliedCoupon && (
                      <div style={{ fontSize: "0.78rem", color: "var(--accent-dark)", fontWeight: 700 }}>
                        Coupon {appliedCoupon.code} applied • Saved ₹{appliedCoupon.discountAmount}
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: "right" }}>
                    {appliedCoupon && (
                      <div style={{ fontSize: "0.82rem", color: "#7f8c8d", textDecoration: "line-through" }}>
                        ₹{appliedCoupon.originalAmount}
                      </div>
                    )}
                    <div style={{ fontSize: "1.45rem", fontWeight: 800, color: "var(--primary)" }}>
                      ₹{payableAmount}
                    </div>
                  </div>
                </div>

                <CouponWidget
                  context="products"
                  amount={checkoutProduct.price}
                  appliedCoupon={appliedCoupon}
                  onApply={setAppliedCoupon}
                  onRemove={() => setAppliedCoupon(null)}
                  title="Apply Promo / Coupon Code"
                />

                <div className="portal-form-group">
                  <label>Full Name *</label>
                  <input type="text" required value={custName} onChange={(e) => setCustName(e.target.value)} placeholder="Enter full name" />
                </div>
                <div className="portal-form-group">
                  <label>WhatsApp / Mobile Number (10 digits) *</label>
                  <input
                    type="tel"
                    required
                    pattern="[0-9]{10}"
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                    placeholder="10-digit number"
                  />
                </div>
                <div className="portal-form-group">
                  <label>Delivery Address *</label>
                  <textarea
                    rows={3}
                    required
                    value={custAddress}
                    onChange={(e) => setCustAddress(e.target.value)}
                    placeholder="House/Flat No, Street, Landmark, City, Pincode..."
                  />
                </div>
              </div>

              <div className="portal-modal-footer">
                <button type="button" className="portal-btn portal-btn-secondary" onClick={() => setCheckoutProduct(null)}>
                  Cancel
                </button>
                <button type="submit" className="portal-btn portal-btn-primary" disabled={processing}>
                  <i className="fa-solid fa-shield-halved" />{" "}
                  {processing ? "Processing..." : payableAmount === 0 ? "Confirm Free Order (100% Off)" : `Pay ₹${payableAmount} Online`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
