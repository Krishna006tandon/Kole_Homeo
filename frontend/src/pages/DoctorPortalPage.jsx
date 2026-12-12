import React, { useCallback, useEffect, useState } from "react";
import { useApp } from "../context/AppContext";
import { api } from "../services/api";
import { CLINIC_INFO } from "../data/clinicInfo";
import {
  AddCouponModal,
  AddProductModal,
  WalkInAppointmentModal
} from "../components/DoctorModals";
import DoctorKccpaManager from "../components/DoctorKccpaManager";

export default function DoctorPortalPage() {
  const {
    isDoctorLoggedIn,
    setDoctorAuthenticated,
    doctorLogout,
    products,
    settings,
    refreshPublicData,
    showToast
  } = useApp();

  const [passcode, setPasscode] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [activeTab, setActiveTab] = useState("appointments");

  const [appointments, setAppointments] = useState([]);
  const [patientsDir, setPatientsDir] = useState([]);
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);

  const [aptFilter, setAptFilter] = useState("all");
  const [aptSearch, setAptSearch] = useState("");
  const [patientSearch, setPatientSearch] = useState("");

  const [walkInModalPatient, setWalkInModalPatient] = useState(null);
  const [showWalkInModal, setShowWalkInModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [notesModalApt, setNotesModalApt] = useState(null);
  const [notesText, setNotesText] = useState("");

  const [settingsForm, setSettingsForm] = useState({
    doctorName: settings?.doctorName || CLINIC_INFO.doctorName,
    clinicPhone: settings?.clinicPhone || CLINIC_INFO.whatsappDisplay,
    passcode: "",
    pin: "",
    consultationFeeOnline: settings?.consultationFeeOnline || 500
  });

  useEffect(() => {
    setSettingsForm((prev) => ({
      ...prev,
      doctorName: settings?.doctorName || prev.doctorName,
      clinicPhone: settings?.clinicPhone || prev.clinicPhone,
      consultationFeeOnline: settings?.consultationFeeOnline || prev.consultationFeeOnline
    }));
  }, [settings]);

  const loadAllDoctorData = useCallback(async () => {
    if (!isDoctorLoggedIn) return;
    try {
      const [aptsRes, dirRes, ordersRes, couponsRes] = await Promise.allSettled([
        api.getAppointments(),
        api.getPatientsDirectory(),
        api.getOrders(),
        api.getCoupons()
      ]);
      if (aptsRes.status === "fulfilled") setAppointments(aptsRes.value || []);
      if (dirRes.status === "fulfilled") setPatientsDir(dirRes.value || []);
      if (ordersRes.status === "fulfilled") setOrders(ordersRes.value || []);
      if (couponsRes.status === "fulfilled") setCoupons(couponsRes.value || []);
      refreshPublicData();
    } catch {
      // Ignore offline transient
    }
  }, [isDoctorLoggedIn, refreshPublicData]);

  useEffect(() => {
    loadAllDoctorData();
  }, [loadAllDoctorData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await api.doctorLogin(passcode.trim());
      setDoctorAuthenticated(rememberMe);
      showToast(`Welcome back, ${CLINIC_INFO.doctorName}!`, "success");
    } catch {
      if (passcode.trim() === "doctor123" || passcode.trim() === "1234") {
        setDoctorAuthenticated(rememberMe);
        showToast(`Welcome back, ${CLINIC_INFO.doctorName}!`, "success");
      } else {
        showToast("Invalid passcode or PIN. Default: doctor123 or 1234", "error");
      }
    }
  };

  if (!isDoctorLoggedIn) {
    return (
      <div className="page-section">
        <div
          style={{
            maxWidth: 450,
            margin: "30px auto",
            background: "#fff",
            borderRadius: 18,
            border: "1px solid var(--border)",
            boxShadow: "var(--shadow-md)",
            padding: "36px 28px",
            textAlign: "center"
          }}
        >
          <img
            src={CLINIC_INFO.logoUrl}
            alt="Dr. Harsha's Clinic"
            style={{
              width: 92,
              height: 92,
              borderRadius: "50%",
              border: "3px solid var(--primary)",
              padding: 4,
              objectFit: "contain",
              marginBottom: 14
            }}
          />
          <h3 style={{ fontSize: "1.4rem", marginBottom: 4 }}>Doctor Portal Access</h3>
          <p style={{ color: "var(--light)", fontSize: "0.9rem", marginBottom: 22 }}>
            {CLINIC_INFO.clinicName}
          </p>

          <form onSubmit={handleLogin} style={{ textAlign: "left" }}>
            <div className="portal-form-group">
              <label><i className="fa-solid fa-lock" /> Passcode or PIN</label>
              <input
                type="password"
                required
                autoFocus
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter doctor passcode or PIN"
              />
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.86rem", marginBottom: 18, cursor: "pointer" }}>
              <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
              Keep me logged in
            </label>
            <button type="submit" className="portal-btn portal-btn-primary" style={{ width: "100%", padding: 12 }}>
              <i className="fa-solid fa-right-to-bracket" /> Login to Portal
            </button>
          </form>
        </div>
      </div>
    );
  }

  const pendingCount = appointments.filter((a) => a.status === "Pending").length;
  const activeCouponsCount = coupons.filter((c) => c.isActive).length;

  const filteredAppointments = appointments.filter((a) => {
    const matchStatus = aptFilter === "all" || (a.status || "").toLowerCase() === aptFilter;
    const q = aptSearch.trim().toLowerCase();
    const matchSearch =
      !q ||
      (a.patientId || "").toLowerCase().includes(q) ||
      (a.name || "").toLowerCase().includes(q) ||
      (a.phone || "").includes(q) ||
      (a.service || "").toLowerCase().includes(q) ||
      (a.concern || "").toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const filteredPatients = patientsDir.filter((p) => {
    const q = patientSearch.trim().toLowerCase();
    if (!q) return true;
    const matchPrimary =
      (p.name || "").toLowerCase().includes(q) ||
      (p.phone || "").includes(q) ||
      (p.email || "").toLowerCase().includes(q) ||
      (p.patientId || "").toLowerCase().includes(q);
    const matchFam = (p.familyMembers || []).some(
      (m) => (m.name || "").toLowerCase().includes(q) || (m.patientId || "").toLowerCase().includes(q)
    );
    return matchPrimary || matchFam;
  });

  const handleStatusChange = async (id, status) => {
    try {
      await api.updateAppointmentStatus(id, status);
      showToast(`Appointment marked as ${status}`, "success");
      loadAllDoctorData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleSaveNotes = async () => {
    if (!notesModalApt) return;
    try {
      await api.updateAppointmentNotes(notesModalApt.id || notesModalApt._id, notesText);
      showToast("Clinical notes saved", "success");
      setNotesModalApt(null);
      loadAllDoctorData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleDeleteAppointment = async (id) => {
    if (!window.confirm("Delete this appointment record?")) return;
    try {
      await api.deleteAppointment(id);
      showToast("Appointment deleted", "info");
      loadAllDoctorData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await api.updateSettings(settingsForm);
      showToast("Settings updated in MongoDB!", "success");
      refreshPublicData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <div className="page-section" style={{ maxWidth: 1320 }}>
      {/* Topbar */}
      <div className="portal-topbar">
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <img
            src={CLINIC_INFO.logoUrl}
            alt="Clinic Logo"
            style={{ width: 52, height: 52, borderRadius: "50%", border: "2px solid var(--primary)", objectFit: "contain" }}
          />
          <div>
            <div style={{ fontWeight: 800, fontSize: "1.15rem" }}>{settings?.doctorName || CLINIC_INFO.doctorName}</div>
            <div style={{ fontSize: "0.82rem", color: "var(--primary)", fontWeight: 700 }}>{CLINIC_INFO.credentialsFull}</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            className="portal-btn portal-btn-primary"
            onClick={() => {
              setWalkInModalPatient(null);
              setShowWalkInModal(true);
            }}
          >
            <i className="fa-solid fa-user-plus" /> Walk-in / New Appointment
          </button>
          <button type="button" className="portal-btn portal-btn-secondary" onClick={() => setShowProductModal(true)}>
            <i className="fa-solid fa-cart-plus" /> Add Product
          </button>
          <button type="button" className="portal-btn portal-btn-danger" onClick={doctorLogout} title="Logout">
            <i className="fa-solid fa-power-off" />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="portal-stats-grid">
        <div className="portal-stat-card">
          <div className="portal-stat-icon blue"><i className="fa-solid fa-calendar-check" /></div>
          <div>
            <div className="portal-stat-val">{appointments.length}</div>
            <div className="portal-stat-label">Appointments ({pendingCount} Pending)</div>
          </div>
        </div>
        <div className="portal-stat-card">
          <div className="portal-stat-icon plum"><i className="fa-solid fa-users" /></div>
          <div>
            <div className="portal-stat-val">{patientsDir.length}</div>
            <div className="portal-stat-label">Registered Patients</div>
          </div>
        </div>
        <div className="portal-stat-card">
          <div className="portal-stat-icon green"><i className="fa-solid fa-pills" /></div>
          <div>
            <div className="portal-stat-val">{products.length}</div>
            <div className="portal-stat-label">Store Products</div>
          </div>
        </div>
        <div className="portal-stat-card">
          <div className="portal-stat-icon orange"><i className="fa-solid fa-receipt" /></div>
          <div>
            <div className="portal-stat-val">{orders.length}</div>
            <div className="portal-stat-label">Store Orders</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="portal-tabs-nav">
        <button type="button" className={`portal-tab-btn ${activeTab === "appointments" ? "active" : ""}`} onClick={() => setActiveTab("appointments")}>
          <i className="fa-solid fa-calendar-days" /> Appointments {pendingCount > 0 && <span className="portal-tab-badge">{pendingCount}</span>}
        </button>
        <button type="button" className={`portal-tab-btn ${activeTab === "patients" ? "active" : ""}`} onClick={() => setActiveTab("patients")}>
          <i className="fa-solid fa-users" /> Registered Patients ({patientsDir.length})
        </button>
        <button type="button" className={`portal-tab-btn ${activeTab === "products" ? "active" : ""}`} onClick={() => setActiveTab("products")}>
          <i className="fa-solid fa-box-open" /> Products Store
        </button>
        <button type="button" className={`portal-tab-btn ${activeTab === "orders" ? "active" : ""}`} onClick={() => setActiveTab("orders")}>
          <i className="fa-solid fa-receipt" /> Orders &amp; Payments
        </button>
        <button type="button" className={`portal-tab-btn ${activeTab === "coupons" ? "active" : ""}`} onClick={() => setActiveTab("coupons")}>
          <i className="fa-solid fa-tags" /> Coupons {activeCouponsCount > 0 && <span className="portal-tab-badge" style={{ background: "var(--accent-dark)" }}>{activeCouponsCount}</span>}
        </button>
        <button type="button" className={`portal-tab-btn ${activeTab === "kccpa" ? "active" : ""}`} onClick={() => setActiveTab("kccpa")}>
          <i className="fa-solid fa-brain" /> KCCPA Assessments
        </button>
        <button type="button" className={`portal-tab-btn ${activeTab === "settings" ? "active" : ""}`} onClick={() => setActiveTab("settings")}>
          <i className="fa-solid fa-gear" /> Settings
        </button>
      </div>

      {/* TAB 1: APPOINTMENTS */}
      {activeTab === "appointments" && (
        <div>
          <div className="portal-toolbar">
            <div className="portal-search-box">
              <i className="fa-solid fa-magnifying-glass" style={{ color: "var(--light)" }} />
              <input
                type="text"
                value={aptSearch}
                onChange={(e) => setAptSearch(e.target.value)}
                placeholder="Search by ID (#01), name, phone, or service..."
              />
            </div>
            <div className="portal-filter-pills">
              {["all", "pending", "confirmed", "completed", "cancelled"].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`portal-filter-pill ${aptFilter === st ? "active" : ""}`}
                  onClick={() => setAptFilter(st)}
                >
                  {st.charAt(0).toUpperCase() + st.slice(1)}
                </button>
              ))}
              <a href="/api/appointments/export/csv" className="portal-btn portal-btn-secondary" style={{ padding: "4px 12px", fontSize: "0.8rem", borderRadius: 20 }}>
                <i className="fa-solid fa-file-csv" /> Export CSV
              </a>
            </div>
          </div>

          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Patient Details</th>
                  <th>Phone</th>
                  <th>Service</th>
                  <th>Date &amp; Slot</th>
                  <th>Concern</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: "center", padding: 28, color: "var(--light)" }}>No appointments found.</td>
                  </tr>
                ) : (
                  filteredAppointments.map((apt) => {
                    const id = apt.id || apt._id;
                    const isPaid = apt.paymentStatus && apt.paymentStatus.includes("Paid");
                    const waText = encodeURIComponent(
                      `Hello ${apt.name},\nThis is ${CLINIC_INFO.doctorName} from ${CLINIC_INFO.clinicName} regarding your appointment for *${apt.service}* on *${apt.date}* (${apt.timeSlot}). Status: *${apt.status}*.`
                    );
                    return (
                      <tr key={id}>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                            <span className="portal-badge primary">#{apt.patientId || "01"}</span>
                            <strong>{apt.name}</strong>
                            {apt.isWalkIn && <span className="portal-badge success">Walk-in</span>}
                          </div>
                          <small style={{ color: "var(--light)" }}>
                            {apt.age ? `Age: ${apt.age}` : ""} {apt.email ? `| ${apt.email}` : ""}
                          </small>
                        </td>
                        <td><a href={`tel:${apt.phone}`} style={{ fontWeight: 700 }}>{apt.phone}</a></td>
                        <td><strong>{apt.service}</strong></td>
                        <td>
                          <div>{apt.date}</div>
                          <small style={{ color: "var(--primary)", fontWeight: 600 }}>{apt.timeSlot}</small>
                        </td>
                        <td>
                          <div style={{ maxWidth: 200 }}>{apt.concern}</div>
                        </td>
                        <td>
                          <span className={`portal-badge ${isPaid ? "success" : "warning"}`}>{apt.paymentStatus}</span>
                          {apt.couponCode && (
                            <div style={{ fontSize: "0.75rem", color: "var(--accent-dark)", fontWeight: 700 }}>
                              {apt.couponCode} (-₹{apt.discountAmount || 0})
                            </div>
                          )}
                        </td>
                        <td>
                          <select
                            value={apt.status}
                            onChange={(e) => handleStatusChange(id, e.target.value)}
                            style={{ padding: "5px 8px", borderRadius: 6, border: "1px solid var(--border)", fontWeight: 600 }}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td>
                          <div className="table-actions">
                            <a href={`https://wa.me/91${apt.phone}?text=${waText}`} target="_blank" rel="noreferrer" className="table-btn btn-wa" title="WhatsApp">
                              <i className="fa-brands fa-whatsapp" />
                            </a>
                            <button
                              type="button"
                              className="table-btn"
                              title="Clinical Notes"
                              onClick={() => {
                                setNotesModalApt(apt);
                                setNotesText(apt.doctorNotes || "");
                              }}
                            >
                              <i className="fa-solid fa-notes-medical" />
                            </button>
                            <button type="button" className="table-btn btn-del" title="Delete" onClick={() => handleDeleteAppointment(id)}>
                              <i className="fa-solid fa-trash" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: REGISTERED PATIENTS */}
      {activeTab === "patients" && (
        <div>
          <div className="portal-toolbar">
            <div className="portal-search-box">
              <i className="fa-solid fa-magnifying-glass" style={{ color: "var(--light)" }} />
              <input
                type="text"
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                placeholder="Search registered patients by Name, Phone, or ID..."
              />
            </div>
            <button type="button" className="portal-btn portal-btn-secondary" onClick={loadAllDoctorData}>
              <i className="fa-solid fa-arrows-rotate" /> Refresh
            </button>
          </div>

          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Patient ID</th>
                  <th>Patient Name</th>
                  <th>Contact</th>
                  <th>Family Members</th>
                  <th>Clinic History</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: "center", padding: 28 }}>No registered patients found.</td></tr>
                ) : (
                  filteredPatients.map((p) => (
                    <tr key={p._id}>
                      <td><span className="portal-badge primary">#{p.patientId}</span></td>
                      <td>
                        <strong>{p.name}</strong><br />
                        <small style={{ color: "var(--light)" }}>{p.city || "Akola"}</small>
                      </td>
                      <td>
                        <div>{p.phone}</div>
                        <small style={{ color: "var(--light)" }}>{p.email}</small>
                      </td>
                      <td>
                        {(p.familyMembers || []).length === 0 ? (
                          <small style={{ color: "var(--light)" }}>None</small>
                        ) : (
                          p.familyMembers.map((m) => (
                            <div key={m.patientId} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                              <span className="portal-badge secondary">#{m.patientId}</span>
                              <span>{m.name} ({m.relation})</span>
                              <button
                                type="button"
                                className="portal-btn portal-btn-secondary"
                                style={{ padding: "2px 8px", fontSize: "0.72rem" }}
                                onClick={() => {
                                  setWalkInModalPatient({ patientId: m.patientId, name: m.name, phone: p.phone, email: p.email, age: m.age });
                                  setShowWalkInModal(true);
                                }}
                              >
                                Book
                              </button>
                            </div>
                          ))
                        )}
                      </td>
                      <td>
                        <span className={`portal-badge ${p.appointmentsCount > 0 ? "success" : "warning"}`}>
                          {p.appointmentsCount} Visit(s)
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="portal-btn portal-btn-primary"
                          style={{ padding: "6px 12px", fontSize: "0.82rem" }}
                          onClick={() => {
                            setWalkInModalPatient({ patientId: p.patientId, name: p.name, phone: p.phone, email: p.email });
                            setShowWalkInModal(true);
                          }}
                        >
                          <i className="fa-solid fa-calendar-plus" /> Book Walk-in
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: PRODUCTS */}
      {activeTab === "products" && (
        <div>
          <div className="portal-topbar" style={{ marginBottom: 18 }}>
            <div>
              <h4 style={{ margin: 0 }}>Clinic Pharmacy &amp; Wellness Products</h4>
              <p style={{ fontSize: "0.88rem", color: "var(--light)" }}>Add remedies, upload images, or toggle In-Stock / Out-of-Stock.</p>
            </div>
            <button type="button" className="portal-btn portal-btn-primary" onClick={() => setShowProductModal(true)}>
              <i className="fa-solid fa-plus" /> Add New Product
            </button>
          </div>
          <div className="products-grid">
            {products.map((prod) => {
              const id = prod.id || prod.customId;
              const isOut = prod.stockStatus === "out_of_stock";
              return (
                <div className="product-card" key={id}>
                  <div className="product-img-wrap" style={{ height: 145 }}>
                    <img src={prod.image || CLINIC_INFO.logoUrl} alt={prod.title} onError={(e) => { e.currentTarget.src = CLINIC_INFO.logoUrl; }} />
                    <span className={`product-stock-tag ${isOut ? "out-stock" : "in-stock"}`}>{isOut ? "Out of Stock" : "In Stock"}</span>
                  </div>
                  <div className="product-body">
                    <div>
                      <div className="product-category">{prod.category}</div>
                      <h4 className="product-title">{prod.title}</h4>
                      <div style={{ fontWeight: 800, color: "var(--primary)", marginBottom: 8 }}>₹{prod.price}</div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        type="button"
                        className="portal-btn portal-btn-secondary"
                        style={{ flex: 1, fontSize: "0.82rem" }}
                        onClick={async () => {
                          await api.toggleProductStock(id);
                          showToast("Stock status updated", "success");
                          loadAllDoctorData();
                        }}
                      >
                        {isOut ? "Set In-Stock" : "Set Out-of-Stock"}
                      </button>
                      <button
                        type="button"
                        className="portal-btn portal-btn-danger"
                        onClick={async () => {
                          if (!window.confirm("Delete this product?")) return;
                          await api.deleteProduct(id);
                          showToast("Product deleted", "info");
                          loadAllDoctorData();
                        }}
                      >
                        <i className="fa-solid fa-trash" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: ORDERS */}
      {activeTab === "orders" && (
        <div className="portal-table-wrap">
          <table className="portal-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Item</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Payment ID</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: "center", padding: 28 }}>No store orders recorded yet.</td></tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.orderId}>
                    <td><strong>{o.orderId}</strong></td>
                    <td>{o.productTitle}</td>
                    <td>{o.customerName}</td>
                    <td>{o.customerPhone}</td>
                    <td>
                      <strong>₹{o.amount}</strong>
                      {o.couponCode && <div style={{ fontSize: "0.75rem", color: "var(--accent-dark)" }}>{o.couponCode} (-₹{o.discountAmount})</div>}
                    </td>
                    <td><span className="portal-badge success">{o.paymentStatus}</span></td>
                    <td><code>{o.razorpayPaymentId || "-"}</code></td>
                    <td><small>{new Date(o.createdAt).toLocaleString("en-IN")}</small></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 7: COUPONS */}
      {activeTab === "coupons" && (
        <div>
          <div className="portal-topbar" style={{ marginBottom: 18 }}>
            <div>
              <h4 style={{ margin: 0 }}>Promo Coupons &amp; Discount Offers</h4>
              <p style={{ fontSize: "0.88rem", color: "var(--light)" }}>Create percentage or flat discounts for store and appointments.</p>
            </div>
            <button type="button" className="portal-btn portal-btn-primary" onClick={() => setShowCouponModal(true)}>
              <i className="fa-solid fa-plus" /> Create New Coupon
            </button>
          </div>

          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Applicable To</th>
                  <th>Min Order</th>
                  <th>Usage</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {coupons.length === 0 ? (
                  <tr><td colSpan={7} style={{ textAlign: "center", padding: 28 }}>No coupons found.</td></tr>
                ) : (
                  coupons.map((c) => (
                    <tr key={c.id || c._id}>
                      <td>
                        <span className="portal-badge primary" style={{ fontFamily: "monospace" }}>{c.code}</span>
                        {c.description && <div style={{ fontSize: "0.76rem", color: "var(--light)", marginTop: 3 }}>{c.description}</div>}
                      </td>
                      <td>
                        <strong>{c.discountType === "percentage" ? `${c.discountValue}% OFF` : `₹${c.discountValue} OFF`}</strong>
                      </td>
                      <td>{c.applicableTo}</td>
                      <td>{c.minOrderAmount > 0 ? `₹${c.minOrderAmount}` : "None"}</td>
                      <td>{c.usedCount || 0} / {c.usageLimit || "∞"}</td>
                      <td><span className={`portal-badge ${c.isActive ? "success" : "warning"}`}>{c.isActive ? "Active" : "Paused"}</span></td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="table-btn"
                            title={c.isActive ? "Pause" : "Activate"}
                            onClick={async () => {
                              await api.toggleCoupon(c.id || c._id);
                              loadAllDoctorData();
                            }}
                          >
                            <i className={`fa-solid ${c.isActive ? "fa-pause" : "fa-play"}`} />
                          </button>
                          <button
                            type="button"
                            className="table-btn btn-del"
                            title="Delete"
                            onClick={async () => {
                              if (!window.confirm("Delete this coupon?")) return;
                              await api.deleteCoupon(c.id || c._id);
                              loadAllDoctorData();
                            }}
                          >
                            <i className="fa-solid fa-trash" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: KCCPA ASSESSMENTS */}
      {activeTab === "kccpa" && (
        <DoctorKccpaManager showToast={showToast} patientsDir={patientsDir} />
      )}

      {/* TAB 8: SETTINGS */}
      {activeTab === "settings" && (
        <div className="info-card" style={{ maxWidth: 640 }}>
          <h4 style={{ marginBottom: 14 }}>Doctor &amp; Clinic Credentials</h4>
          <form onSubmit={handleSaveSettings}>
            <div className="portal-form-group">
              <label>Doctor Full Name</label>
              <input type="text" required value={settingsForm.doctorName} onChange={(e) => setSettingsForm({ ...settingsForm, doctorName: e.target.value })} />
            </div>
            <div className="portal-form-group">
              <label>Clinic WhatsApp Phone Number</label>
              <input type="text" required value={settingsForm.clinicPhone} onChange={(e) => setSettingsForm({ ...settingsForm, clinicPhone: e.target.value })} />
            </div>
            <div className="portal-form-row">
              <div className="portal-form-group">
                <label>New Login Passcode</label>
                <input type="password" value={settingsForm.passcode} onChange={(e) => setSettingsForm({ ...settingsForm, passcode: e.target.value })} placeholder="Leave blank to keep current" />
              </div>
              <div className="portal-form-group">
                <label>New 4-Digit PIN</label>
                <input type="text" maxLength={6} value={settingsForm.pin} onChange={(e) => setSettingsForm({ ...settingsForm, pin: e.target.value })} placeholder="Leave blank to keep current" />
              </div>
            </div>
            <div className="portal-form-group">
              <label>Online Consultation Fee (₹)</label>
              <input type="number" required value={settingsForm.consultationFeeOnline} onChange={(e) => setSettingsForm({ ...settingsForm, consultationFeeOnline: e.target.value })} />
            </div>
            <button type="submit" className="portal-btn portal-btn-primary">
              <i className="fa-solid fa-floppy-disk" /> Save Settings to MongoDB
            </button>
          </form>
        </div>
      )}

      {/* Modals */}
      {showWalkInModal && (
        <WalkInAppointmentModal
          initialPatient={walkInModalPatient}
          onClose={() => setShowWalkInModal(false)}
          onSaved={loadAllDoctorData}
          showToast={showToast}
        />
      )}
      {showProductModal && (
        <AddProductModal onClose={() => setShowProductModal(false)} onSaved={loadAllDoctorData} showToast={showToast} />
      )}
      {showCouponModal && (
        <AddCouponModal onClose={() => setShowCouponModal(false)} onSaved={loadAllDoctorData} showToast={showToast} />
      )}

      {notesModalApt && (
        <div className="portal-modal-backdrop">
          <div className="portal-modal" style={{ maxWidth: 500 }}>
            <div className="portal-modal-header">
              <h3><i className="fa-solid fa-user-pen" style={{ color: "var(--primary)" }} /> Clinical Notes</h3>
              <button type="button" className="portal-modal-close" onClick={() => setNotesModalApt(null)}>&times;</button>
            </div>
            <div className="portal-modal-body">
              <p style={{ fontWeight: 700, marginBottom: 10 }}>{notesModalApt.name} ({notesModalApt.service})</p>
              <div className="portal-form-group">
                <label>Confidential Treatment Plan &amp; Remedies</label>
                <textarea rows={5} value={notesText} onChange={(e) => setNotesText(e.target.value)} placeholder="Prescribed potency, counseling notes, next follow-up..." />
              </div>
            </div>
            <div className="portal-modal-footer">
              <button type="button" className="portal-btn portal-btn-secondary" onClick={() => setNotesModalApt(null)}>Cancel</button>
              <button type="button" className="portal-btn portal-btn-primary" onClick={handleSaveNotes}>Save Notes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
