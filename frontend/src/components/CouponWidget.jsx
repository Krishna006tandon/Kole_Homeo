import React, { useEffect, useState } from "react";
import { api } from "../services/api";

export default function CouponWidget({ context, amount, appliedCoupon, onApply, onRemove, title = "Have a Promo / Coupon Code?" }) {
  const [code, setCode] = useState("");
  const [chips, setChips] = useState([]);
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .getActiveCoupons(context)
      .then((data) => {
        if (active && Array.isArray(data)) setChips(data.slice(0, 5));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [context]);

  const applyCode = async (targetCode) => {
    const clean = (targetCode || code).trim().toUpperCase();
    if (!clean) {
      setFeedback({ type: "error", text: "Please enter a coupon code." });
      return;
    }
    setLoading(true);
    try {
      const res = await api.validateCoupon({ code: clean, amount, context });
      setCode(res.coupon.code);
      setFeedback({
        type: "success",
        text: `Coupon ${res.coupon.code} applied! You save ₹${res.discountAmount}.`
      });
      onApply({
        code: res.coupon.code,
        originalAmount: res.originalAmount,
        discountAmount: res.discountAmount,
        finalAmount: res.finalAmount
      });
    } catch (err) {
      onRemove();
      setFeedback({ type: "error", text: err.message || "Invalid coupon code" });
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = () => {
    setCode("");
    setFeedback({ type: "", text: "" });
    onRemove();
  };

  return (
    <div className="coupon-box">
      <div className="coupon-box-header">
        <span>
          <i className="fa-solid fa-tags" style={{ color: "var(--primary)" }} /> {title}
        </span>
        {context === "appointments" && (
          <span style={{ fontSize: "0.8rem", color: "var(--primary-dark)" }}>Consultation Fee: ₹{amount}</span>
        )}
      </div>

      <div className="coupon-input-row">
        <input
          type="text"
          value={appliedCoupon ? appliedCoupon.code : code}
          disabled={Boolean(appliedCoupon)}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Enter coupon code (e.g. WELCOME10)"
        />
        {!appliedCoupon ? (
          <button
            type="button"
            className="portal-btn portal-btn-primary"
            disabled={loading}
            onClick={() => applyCode()}
            style={{ whiteSpace: "nowrap" }}
          >
            {loading ? "Checking..." : "Apply"}
          </button>
        ) : (
          <button
            type="button"
            className="portal-btn portal-btn-danger"
            onClick={handleRemove}
            style={{ whiteSpace: "nowrap" }}
          >
            <i className="fa-solid fa-xmark" /> Remove
          </button>
        )}
      </div>

      {feedback.text && (
        <div
          style={{
            marginTop: 8,
            fontSize: "0.84rem",
            fontWeight: 700,
            color: feedback.type === "success" ? "var(--accent-dark)" : "var(--crimson)"
          }}
        >
          <i className={`fa-solid ${feedback.type === "success" ? "fa-circle-check" : "fa-circle-exclamation"}`} />{" "}
          {feedback.text}
        </div>
      )}

      {chips.length > 0 && (
        <div className="coupon-chips-wrap">
          {chips.map((c) => {
            const label =
              c.discountType === "percentage"
                ? `${c.discountValue}% OFF${c.maxDiscount ? ` (up to ₹${c.maxDiscount})` : ""}`
                : `₹${c.discountValue} OFF`;
            const isApplied = appliedCoupon?.code === c.code;
            return (
              <button
                key={c.id || c.code}
                type="button"
                className={`coupon-chip ${isApplied ? "applied" : ""}`}
                onClick={() => applyCode(c.code)}
                title={c.description || label}
              >
                <i className="fa-solid fa-ticket" /> {c.code} • {label}
              </button>
            );
          })}
        </div>
      )}

      {appliedCoupon && context === "appointments" && (
        <div className="coupon-price-breakdown">
          <div className="coupon-price-row">
            <span>Consultation Fee</span>
            <span>₹{appliedCoupon.originalAmount}</span>
          </div>
          <div className="coupon-price-row discount">
            <span>Coupon Discount ({appliedCoupon.code})</span>
            <span>-₹{appliedCoupon.discountAmount}</span>
          </div>
          <div className="coupon-price-row total">
            <span>Final Payable Amount</span>
            <span>₹{appliedCoupon.finalAmount}</span>
          </div>
        </div>
      )}
    </div>
  );
}
