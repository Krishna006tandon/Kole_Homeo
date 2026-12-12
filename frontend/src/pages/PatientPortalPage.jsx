import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { api } from "../services/api";
import { CLINIC_INFO } from "../data/clinicInfo";
import KccpaReportModal from "../components/KccpaReportModal";

export default function PatientPortalPage() {
  const { patient, updatePatientSession, showToast, setBookingPrefill } = useApp();
  const navigate = useNavigate();

  const [authTab, setAuthTab] = useState("signin");
  const [loginInput, setLoginInput] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [regForm, setRegForm] = useState({ name: "", phone: "", email: "", password: "", city: "Akola" });

  const [dashTab, setDashTab] = useState("apts");
  const [dashData, setDashData] = useState({
    appointments: [],
    orders: [],
    familyMembers: [],
    kccpaSubmissions: [],
    kccpaAssignments: []
  });
  const [loadingDash, setLoadingDash] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);

  const [showFamilyModal, setShowFamilyModal] = useState(false);
  const [familyForm, setFamilyForm] = useState({ name: "", relation: "", age: "", gender: "Female", medicalHistory: "" });

  const loadDashboard = useCallback(
    async (p) => {
      if (!p) return;
      setLoadingDash(true);
      try {
        const [res, subsRes, asgRes] = await Promise.all([
          api.getPatientDashboard(p.email, p.phone || ""),
          api.getKccpaSubmissions({ email: p.email, phone: p.phone || "", patientId: p.patientId || "" }).catch(() => []),
          api.getKccpaAssignments({ email: p.email, phone: p.phone || "", patientId: p.patientId || "" }).catch(() => [])
        ]);
        setDashData({
          appointments: res.appointments || [],
          orders: res.orders || [],
          familyMembers: res.familyMembers || [],
          kccpaSubmissions: subsRes || [],
          kccpaAssignments: asgRes || []
        });
        if (res.patient?.patientId || res.familyMembers) {
          updatePatientSession({
            ...p,
            patientId: res.patient?.patientId || p.patientId,
            familyMembers: res.familyMembers || []
          });
        }
      } catch {
        // Ignore transient offline error
      } finally {
        setLoadingDash(false);
      }
    },
    [updatePatientSession]
  );

  useEffect(() => {
    if (patient) {
      loadDashboard(patient);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patient?.email]);

  const handleSignIn = async (e) => {
    e.preventDefault();
    try {
      const res = await api.patientLogin({ email: loginInput.trim(), password: loginPassword.trim() });
      updatePatientSession(res.patient);
      showToast(`Welcome back, ${res.patient.name}!`, "success");
      loadDashboard(res.patient);
    } catch (err) {
      showToast(err.message || "Login failed", "error");
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    try {
      const res = await api.patientRegister(regForm);
      updatePatientSession(res.patient);
      showToast("Account created successfully!", "success");
      loadDashboard(res.patient);
    } catch (err) {
      showToast(err.message || "Registration failed", "error");
    }
  };

  const handleAddFamily = async (e) => {
    e.preventDefault();
    if (!patient) return;
    try {
      const res = await api.addFamilyMember({ email: patient.email, ...familyForm });
      showToast(res.message || "Family member added!", "success");
      setShowFamilyModal(false);
      setFamilyForm({ name: "", relation: "", age: "", gender: "Female", medicalHistory: "" });
      loadDashboard(patient);
    } catch (err) {
      showToast(err.message || "Could not add family member", "error");
    }
  };

  const handleRemoveFamily = async (memberId) => {
    if (!patient || !window.confirm("Remove this family member?")) return;
    try {
      await api.removeFamilyMember({ email: patient.email, memberId });
      showToast("Family member removed", "info");
      loadDashboard(patient);
    } catch (err) {
      showToast(err.message || "Failed to remove member", "error");
    }
  };

  const handleBookForMember = (member) => {
    setBookingPrefill({
      memberId: member._id,
      memberName: member.name,
      memberAge: member.age || "",
      memberPatientId: member.patientId || ""
    });
    navigate("/appointment");
  };

  if (!patient) {
    return (
      <div className="page-section" style={{ maxWidth: 960 }}>
        <div className="tests-header-banner" style={{ marginBottom: 26 }}>
          <h2><i className="fa-solid fa-hospital-user" /> Patient Self-Service Portal</h2>
          <p>Track appointments, manage family member profiles, and inspect your wellness store orders.</p>
        </div>

        <div style={{ maxWidth: 520, margin: "0 auto", background: "#fff", borderRadius: 18, border: "1px solid var(--border)", boxShadow: "var(--shadow-md)", overflow: "hidden" }}>
          <div style={{ display: "flex", background: "var(--primary-light)", borderBottom: "1px solid var(--border)" }}>
            <button
              type="button"
              onClick={() => setAuthTab("signin")}
              style={{
                flex: 1,
                padding: 15,
                border: "none",
                cursor: "pointer",
                fontWeight: 700,
                background: authTab === "signin" ? "#fff" : "transparent",
                color: authTab === "signin" ? "var(--primary)" : "var(--light)",
                borderBottom: authTab === "signin" ? "3px solid var(--primary)" : "none"
              }}
            >
              <i className="fa-solid fa-right-to-bracket" /> Patient Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthTab("signup")}
              style={{
                flex: 1,
                padding: 15,
                border: "none",
                cursor: "pointer",
                fontWeight: 700,
                background: authTab === "signup" ? "#fff" : "transparent",
                color: authTab === "signup" ? "var(--secondary)" : "var(--light)",
                borderBottom: authTab === "signup" ? "3px solid var(--secondary)" : "none"
              }}
            >
              <i className="fa-solid fa-user-plus" /> Create Free Account
            </button>
          </div>

          <div style={{ padding: 28 }}>
            {authTab === "signin" ? (
              <form onSubmit={handleSignIn}>
                <div className="portal-form-group">
                  <label>Email, Patient ID (e.g. #01), or 10-digit Phone *</label>
                  <input
                    type="text"
                    required
                    value={loginInput}
                    onChange={(e) => setLoginInput(e.target.value)}
                    placeholder="name@example.com or #01 or Phone"
                  />
                </div>
                <div className="portal-form-group">
                  <label>Password *</label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter password"
                  />
                </div>
                <button type="submit" className="portal-btn portal-btn-primary" style={{ width: "100%", padding: 12 }}>
                  <i className="fa-solid fa-lock-open" /> Sign In to My Health Portal
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignUp}>
                <div className="portal-form-group">
                  <label>Full Name *</label>
                  <input type="text" required value={regForm.name} onChange={(e) => setRegForm({ ...regForm, name: e.target.value })} placeholder="e.g. Anjali Deshmukh" />
                </div>
                <div className="portal-form-row">
                  <div className="portal-form-group">
                    <label>Mobile / WhatsApp (10 digits) *</label>
                    <input type="tel" required pattern="[0-9]{10}" value={regForm.phone} onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })} placeholder="94XXXXXXXX" />
                  </div>
                  <div className="portal-form-group">
                    <label>Email Address *</label>
                    <input type="email" required value={regForm.email} onChange={(e) => setRegForm({ ...regForm, email: e.target.value })} placeholder="name@example.com" />
                  </div>
                </div>
                <div className="portal-form-row">
                  <div className="portal-form-group">
                    <label>Set Password *</label>
                    <input type="password" required minLength={4} value={regForm.password} onChange={(e) => setRegForm({ ...regForm, password: e.target.value })} placeholder="Min 4 chars" />
                  </div>
                  <div className="portal-form-group">
                    <label>City</label>
                    <input type="text" value={regForm.city} onChange={(e) => setRegForm({ ...regForm, city: e.target.value })} />
                  </div>
                </div>
                <button type="submit" className="portal-btn portal-btn-plum" style={{ width: "100%", padding: 12 }}>
                  <i className="fa-solid fa-user-check" /> Register Patient Account
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-section" style={{ maxWidth: 1080 }}>
      <div
        style={{
          background: "linear-gradient(135deg, var(--primary), var(--secondary))",
          color: "#fff",
          borderRadius: 18,
          padding: "24px 28px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
          marginBottom: 24
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 62,
              height: 62,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.22)",
              border: "3px solid #fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.5rem",
              fontWeight: 800
            }}
          >
            {patient.name?.charAt(0).toUpperCase() || "P"}
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <h3 style={{ margin: 0 }}>{patient.name}</h3>
              <span style={{ background: "rgba(255,255,255,0.25)", padding: "2px 10px", borderRadius: 12, fontSize: "0.8rem", fontWeight: 800 }}>
                Patient ID: #{patient.patientId || "01"}
              </span>
            </div>
            <div style={{ fontSize: "0.9rem", opacity: 0.92 }}>
              {patient.email} {patient.phone ? `• +91 ${patient.phone}` : ""}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link to="/appointment" className="portal-btn" style={{ background: "rgba(255,255,255,0.2)", color: "#fff", border: "1px solid rgba(255,255,255,0.4)" }}>
            <i className="fa-solid fa-calendar-plus" /> Book Consultation
          </Link>
          <button
            type="button"
            className="portal-btn"
            style={{ background: "#fff", color: "var(--primary-dark)" }}
            onClick={() => {
              updatePatientSession(null);
              showToast("You have been logged out.", "info");
            }}
          >
            <i className="fa-solid fa-power-off" /> Logout
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="portal-stats-grid">
        <div className="portal-stat-card">
          <div className="portal-stat-icon blue"><i className="fa-solid fa-calendar-check" /></div>
          <div>
            <div className="portal-stat-val">{dashData.appointments.length}</div>
            <div className="portal-stat-label">Appointments</div>
          </div>
        </div>
        <div className="portal-stat-card">
          <div className="portal-stat-icon plum"><i className="fa-solid fa-users" /></div>
          <div>
            <div className="portal-stat-val">{dashData.familyMembers.length}</div>
            <div className="portal-stat-label">Family Members</div>
          </div>
        </div>
        <div className="portal-stat-card">
          <div className="portal-stat-icon orange"><i className="fa-solid fa-box-open" /></div>
          <div>
            <div className="portal-stat-val">{dashData.orders.length}</div>
            <div className="portal-stat-label">Remedy Orders</div>
          </div>
        </div>
        <div className="portal-stat-card">
          <div className="portal-stat-icon green"><i className="fa-solid fa-brain" /></div>
          <div>
            <div className="portal-stat-val">{dashData.kccpaSubmissions.length}</div>
            <div className="portal-stat-label">KCCPA Assessments</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="portal-tabs-nav">
        <button type="button" className={`portal-tab-btn ${dashTab === "apts" ? "active" : ""}`} onClick={() => setDashTab("apts")}>
          <i className="fa-regular fa-calendar-check" /> My Appointments ({dashData.appointments.length})
        </button>
        <button type="button" className={`portal-tab-btn ${dashTab === "kccpa" ? "active" : ""}`} onClick={() => setDashTab("kccpa")}>
          <i className="fa-solid fa-brain" /> My KCCPA Tests ({dashData.kccpaSubmissions.length})
        </button>
        <button type="button" className={`portal-tab-btn ${dashTab === "family" ? "active" : ""}`} onClick={() => setDashTab("family")}>
          <i className="fa-solid fa-users" /> Family Members ({dashData.familyMembers.length})
        </button>
        <button type="button" className={`portal-tab-btn ${dashTab === "orders" ? "active" : ""}`} onClick={() => setDashTab("orders")}>
          <i className="fa-solid fa-box-open" /> My Orders ({dashData.orders.length})
        </button>
      </div>

      {loadingDash && <p style={{ color: "var(--light)", marginBottom: 14 }}>Syncing latest records...</p>}

      {dashTab === "apts" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {dashData.appointments.length === 0 ? (
            <div className="info-card" style={{ textAlign: "center", padding: 36 }}>
              <strong>No appointments scheduled yet.</strong>
              <p style={{ margin: "8px 0 16px" }}>Schedule a homeopathic or psychological counseling session today.</p>
              <Link to="/appointment" className="portal-btn portal-btn-primary">Book Consultation Now</Link>
            </div>
          ) : (
            dashData.appointments.map((a) => (
              <div className="info-card" key={a.id || a._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
                    <strong>{a.service}</strong>
                    <span className={`portal-badge ${a.status === "Confirmed" ? "success" : a.status === "Cancelled" ? "danger" : "warning"}`}>
                      {a.status}
                    </span>
                    {a.bookingFor && a.bookingFor !== "Self" && (
                      <span className="portal-badge secondary">For: {a.name} ({a.bookingFor})</span>
                    )}
                  </div>
                  <div style={{ fontSize: "0.88rem", color: "var(--light)" }}>
                    <span><i className="fa-regular fa-calendar" /> {a.date}</span> •{" "}
                    <span><i className="fa-regular fa-clock" /> {a.timeSlot}</span> •{" "}
                    <span><i className="fa-solid fa-wallet" /> {a.paymentStatus}</span>
                  </div>
                  {a.doctorNotes && (
                    <div style={{ background: "var(--primary-light)", borderLeft: "3px solid var(--primary)", padding: "8px 12px", borderRadius: 6, marginTop: 8, fontSize: "0.86rem" }}>
                      <strong>Doctor's Clinical Note:</strong> {a.doctorNotes}
                    </div>
                  )}
                </div>
                <a
                  href={`https://wa.me/${CLINIC_INFO.whatsappNumber}?text=${encodeURIComponent(
                    `Hello ${CLINIC_INFO.doctorName}, query regarding my appointment on ${a.date}.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="portal-btn portal-btn-secondary"
                >
                  <i className="fa-brands fa-whatsapp" style={{ color: "#25d366" }} /> WhatsApp Clinic
                </a>
              </div>
            ))
          )}
        </div>
      )}

      {dashTab === "family" && (
        <div>
          <div className="portal-topbar" style={{ marginBottom: 18 }}>
            <div>
              <h4 style={{ margin: 0 }}>Family Members Healthcare Hub</h4>
              <p style={{ fontSize: "0.88rem", color: "var(--light)" }}>
                Add children, spouse, or parents to quickly book consultations with unique sub-IDs.
              </p>
            </div>
            <button type="button" className="portal-btn portal-btn-primary" onClick={() => setShowFamilyModal(true)}>
              <i className="fa-solid fa-user-plus" /> Add Family Member
            </button>
          </div>

          <div className="cards-grid-3">
            {dashData.familyMembers.length === 0 ? (
              <div className="info-card" style={{ gridColumn: "1 / -1", textAlign: "center" }}>
                No family members added yet.
              </div>
            ) : (
              dashData.familyMembers.map((m) => (
                <div className="info-card" key={m._id} style={{ borderLeft: "4px solid var(--secondary)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                    <div>
                      <span className="portal-badge primary" style={{ marginBottom: 6 }}>#{m.patientId}</span>
                      <h4 style={{ margin: 0 }}>{m.name}</h4>
                      <small style={{ color: "var(--light)" }}>
                        {m.relation} {m.age ? `• ${m.age} yrs` : ""} • {m.gender}
                      </small>
                    </div>
                    <button type="button" className="table-btn btn-del" onClick={() => handleRemoveFamily(m._id)} title="Remove">
                      <i className="fa-solid fa-trash-can" />
                    </button>
                  </div>
                  {m.medicalHistory && (
                    <p style={{ fontSize: "0.84rem", background: "var(--bg)", padding: 8, borderRadius: 6, marginBottom: 12 }}>
                      <strong>Notes:</strong> {m.medicalHistory}
                    </p>
                  )}
                  <button type="button" className="portal-btn portal-btn-primary" style={{ width: "100%" }} onClick={() => handleBookForMember(m)}>
                    <i className="fa-solid fa-calendar-plus" /> Book for {m.name.split(" ")[0]}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {dashTab === "orders" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {dashData.orders.length === 0 ? (
            <div className="info-card" style={{ textAlign: "center", padding: 36 }}>
              <strong>No remedy orders placed yet.</strong>
              <div style={{ marginTop: 14 }}>
                <Link to="/store" className="portal-btn portal-btn-primary">Visit Wellness Store</Link>
              </div>
            </div>
          ) : (
            dashData.orders.map((o) => (
              <div className="info-card" key={o.orderId}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                  <strong>{o.productTitle}</strong>
                  <span className="portal-badge success">{o.paymentStatus}</span>
                </div>
                <div style={{ fontSize: "0.88rem", color: "var(--light)", marginTop: 6 }}>
                  Order: <code>{o.orderId}</code> • Amount: <strong>₹{o.amount}</strong>
                  {o.couponCode ? ` (${o.couponCode} -₹${o.discountAmount})` : ""}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Add Family Modal */}
      {dashTab === "kccpa" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {dashData.kccpaAssignments.filter((a) => a.status !== "completed").length > 0 && (
            <div className="info-card" style={{ borderLeft: "4px solid var(--secondary)" }}>
              <h4 style={{ marginBottom: 10 }}>
                <i className="fa-solid fa-clipboard-list" style={{ color: "var(--secondary)" }} /> Assigned by Dr. Harshalata Kole
              </h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {dashData.kccpaAssignments
                  .filter((a) => a.status !== "completed")
                  .map((asg) => (
                    <div
                      key={asg.id || asg._id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 10,
                        padding: 12,
                        borderRadius: 10,
                        background: "#fdf8fc",
                        border: "1px solid var(--border)"
                      }}
                    >
                      <div>
                        <strong>Edition: {asg.edition.toUpperCase()}</strong> •{" "}
                        <span>{asg.moduleIds?.length ? `${asg.moduleIds.length} Module(s)` : "Full 8-Module Battery"}</span>
                        {asg.doctorNote && (
                          <div style={{ fontSize: "0.84rem", color: "var(--light)", marginTop: 2 }}>
                            Note: {asg.doctorNote}
                          </div>
                        )}
                      </div>
                      <Link
                        to={`/assessments?edition=${encodeURIComponent(asg.edition)}&lang=${encodeURIComponent(
                          asg.language || "both"
                        )}&assignmentId=${encodeURIComponent(asg.id || asg._id)}${
                          asg.moduleIds?.length ? `&modules=${encodeURIComponent(asg.moduleIds.join(","))}` : ""
                        }`}
                        className="portal-btn portal-btn-plum"
                      >
                        <i className="fa-solid fa-play" /> Start Assigned Assessment
                      </Link>
                    </div>
                  ))}
              </div>
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <h4 style={{ margin: 0 }}>Completed KCCPA Assessment Reports</h4>
            <Link to="/assessments" className="portal-btn portal-btn-primary">
              <i className="fa-solid fa-brain" /> Open KCCPA Assessment Portal
            </Link>
          </div>

          {dashData.kccpaSubmissions.length === 0 ? (
            <div className="info-card" style={{ textAlign: "center", padding: 32 }}>
              <strong>No KCCPA assessments completed yet.</strong>
              <p style={{ margin: "8px 0 14px", color: "var(--light)" }}>
                Take our 8-module bilingual Career, Aptitude &amp; Personality assessment to view your Individual &amp; Parent Reports.
              </p>
              <Link to="/assessments" className="portal-btn portal-btn-primary">Start KCCPA Assessment</Link>
            </div>
          ) : (
            dashData.kccpaSubmissions.map((sub) => (
              <div
                key={sub.id || sub._id}
                className="info-card"
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <strong>{sub.submissionId}</strong>
                    <span className="portal-badge primary">{sub.edition?.toUpperCase()}</span>
                    {sub.riasecCode && <span className="portal-badge secondary">RIASEC: {sub.riasecCode}</span>}
                    <span className="portal-badge success">Score: {sub.overallPercentage}%</span>
                  </div>
                  <div style={{ fontSize: "0.84rem", color: "var(--light)", marginTop: 4 }}>
                    Participant: {sub.patientName} • Modules: {(sub.modulesCompleted || []).length}/8 •{" "}
                    {new Date(sub.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <button
                  type="button"
                  className="portal-btn portal-btn-primary"
                  onClick={() => setSelectedReport(sub)}
                >
                  <i className="fa-solid fa-file-medical" /> View Full Report
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {selectedReport && (
        <KccpaReportModal
          submission={selectedReport}
          onClose={() => setSelectedReport(null)}
          isDoctor={false}
          showToast={showToast}
        />
      )}

      {/* Add Family Modal */}
      {showFamilyModal && (
        <div className="portal-modal-backdrop">
          <div className="portal-modal" style={{ maxWidth: 500 }}>
            <div className="portal-modal-header">
              <h3><i className="fa-solid fa-users" style={{ color: "var(--primary)" }} /> Add Family Member</h3>
              <button type="button" className="portal-modal-close" onClick={() => setShowFamilyModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleAddFamily}>
              <div className="portal-modal-body">
                <div className="portal-form-group">
                  <label>Full Name *</label>
                  <input type="text" required value={familyForm.name} onChange={(e) => setFamilyForm({ ...familyForm, name: e.target.value })} placeholder="e.g. Aarav Kole" />
                </div>
                <div className="portal-form-row">
                  <div className="portal-form-group">
                    <label>Relationship *</label>
                    <select required value={familyForm.relation} onChange={(e) => setFamilyForm({ ...familyForm, relation: e.target.value })}>
                      <option value="">Select Relation</option>
                      <option value="Spouse">Spouse</option>
                      <option value="Child">Child</option>
                      <option value="Mother">Mother</option>
                      <option value="Father">Father</option>
                      <option value="Sibling">Sibling</option>
                      <option value="Grandparent">Grandparent</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="portal-form-group">
                    <label>Age (Years)</label>
                    <input type="number" min="0" max="120" value={familyForm.age} onChange={(e) => setFamilyForm({ ...familyForm, age: e.target.value })} />
                  </div>
                </div>
                <div className="portal-form-group">
                  <label>Gender</label>
                  <select value={familyForm.gender} onChange={(e) => setFamilyForm({ ...familyForm, gender: e.target.value })}>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="portal-form-group">
                  <label>Medical History / Notes (Optional)</label>
                  <textarea rows={2} value={familyForm.medicalHistory} onChange={(e) => setFamilyForm({ ...familyForm, medicalHistory: e.target.value })} />
                </div>
              </div>
              <div className="portal-modal-footer">
                <button type="button" className="portal-btn portal-btn-secondary" onClick={() => setShowFamilyModal(false)}>Cancel</button>
                <button type="submit" className="portal-btn portal-btn-primary">Save Family Member</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
