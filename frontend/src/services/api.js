const API_BASE = "";

async function request(url, options = {}) {
  const res = await fetch(`${API_BASE}${url}`, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getHealth: () => request("/api/health"),
  getSettings: () => request("/api/settings"),
  updateSettings: (payload) =>
    request("/api/settings/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),

  // Products
  getProducts: () => request("/api/products"),
  addProduct: (payload) =>
    request("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),
  toggleProductStock: (id) => request(`/api/products/${id}/toggle-stock`, { method: "PATCH" }),
  deleteProduct: (id) => request(`/api/products/${id}`, { method: "DELETE" }),
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append("image", file);
    return request("/api/upload", { method: "POST", body: formData });
  },

  // Appointments
  getAppointments: () => request("/api/appointments"),
  createAppointment: (payload) =>
    request("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),
  updateAppointmentStatus: (id, status, statusNote = "") =>
    request(`/api/appointments/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, statusNote })
    }),
  updateAppointmentNotes: (id, doctorNotes) =>
    request(`/api/appointments/${id}/notes`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ doctorNotes })
    }),
  deleteAppointment: (id) => request(`/api/appointments/${id}`, { method: "DELETE" }),

  // Patients
  patientLogin: (payload) =>
    request("/api/patient/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),
  patientRegister: (payload) =>
    request("/api/patient/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),
  getPatientDashboard: (email, phone = "") =>
    request(`/api/patient/dashboard?email=${encodeURIComponent(email)}&phone=${encodeURIComponent(phone)}`),
  addFamilyMember: (payload) =>
    request("/api/patient/family/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),
  removeFamilyMember: (payload) =>
    request("/api/patient/family/remove", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),
  getPatientsList: () => request(`/api/patients/list?_t=${Date.now()}`),
  getPatientsDirectory: () => request(`/api/patients/directory?_t=${Date.now()}`),
  searchPatients: (q) => request(`/api/patients/search?q=${encodeURIComponent(q)}&_t=${Date.now()}`),

  // Coupons
  getCoupons: () => request(`/api/coupons?_t=${Date.now()}`),
  getActiveCoupons: (context = "all") => request(`/api/coupons/active?context=${encodeURIComponent(context)}&_t=${Date.now()}`),
  validateCoupon: (payload) =>
    request("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),
  createCoupon: (payload) =>
    request("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),
  toggleCoupon: (id) => request(`/api/coupons/${id}/toggle`, { method: "PATCH" }),
  deleteCoupon: (id) => request(`/api/coupons/${id}`, { method: "DELETE" }),

  // Payments & Orders
  createPaymentOrder: (payload) =>
    request("/api/payment/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),
  verifyPayment: (payload) =>
    request("/api/payment/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),
  getOrders: () => request("/api/orders"),

  // Doctor Auth
  doctorLogin: (passcode) =>
    request("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode })
    }),

  // KCCPA Assessments
  getKccpaConfig: (includeInactive = false) =>
    request(`/api/kccpa/config?includeInactive=${includeInactive}&_t=${Date.now()}`),
  updateKccpaModule: (moduleId, payload) =>
    request(`/api/kccpa/modules/${encodeURIComponent(moduleId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),
  getKccpaQuestions: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") qs.set(k, v);
    });
    qs.set("_t", Date.now());
    return request(`/api/kccpa/questions?${qs.toString()}`);
  },
  addKccpaQuestion: (payload) =>
    request("/api/kccpa/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),
  updateKccpaQuestion: (id, payload) =>
    request(`/api/kccpa/questions/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),
  toggleKccpaQuestion: (id) => request(`/api/kccpa/questions/${id}/toggle`, { method: "PATCH" }),
  deleteKccpaQuestion: (id) => request(`/api/kccpa/questions/${id}`, { method: "DELETE" }),
  bulkUploadKccpaQuestions: (questions) =>
    request("/api/kccpa/questions/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questions })
    }),
  restoreKccpaSamples: () => request("/api/kccpa/questions/restore-samples", { method: "POST" }),
  deduplicateKccpaQuestions: () => request("/api/kccpa/questions/deduplicate", { method: "POST" }),
  submitKccpaAssessment: (payload) =>
    request("/api/kccpa/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),
  getKccpaSubmissions: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, v);
    });
    qs.set("_t", Date.now());
    return request(`/api/kccpa/submissions?${qs.toString()}`);
  },
  saveKccpaSubmissionNotes: (id, payload) => {
    const body = typeof payload === "string" ? { doctorNotes: payload } : payload;
    return request(`/api/kccpa/submissions/${id}/notes`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
  },
  deleteKccpaSubmission: (id) => request(`/api/kccpa/submissions/${id}`, { method: "DELETE" }),
  getKccpaAssignments: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) qs.set(k, v);
    });
    qs.set("_t", Date.now());
    return request(`/api/kccpa/assignments?${qs.toString()}`);
  },
  createKccpaAssignment: (payload) =>
    request("/api/kccpa/assignments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }),
  deleteKccpaAssignment: (id) => request(`/api/kccpa/assignments/${id}`, { method: "DELETE" })
};
