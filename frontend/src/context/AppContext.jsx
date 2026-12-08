import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "../services/api";
import { DEFAULT_PRODUCTS } from "../data/clinicInfo";

const AppContext = createContext(null);

const PATIENT_SESSION_KEY = "harsha_clinic_patient_session_v1";
const DOCTOR_AUTH_KEY = "harsha_clinic_doctor_auth_v1";

export function AppProvider({ children }) {
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [settings, setSettings] = useState({
    doctorName: "Dr. Harshalata Kole",
    clinicPhone: "+91 94056 77862",
    consultationFeeOnline: 500
  });
  const [patient, setPatient] = useState(() => {
    try {
      const saved = localStorage.getItem(PATIENT_SESSION_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isDoctorLoggedIn, setIsDoctorLoggedIn] = useState(() => {
    return (
      sessionStorage.getItem(DOCTOR_AUTH_KEY) === "authenticated" ||
      localStorage.getItem(DOCTOR_AUTH_KEY) === "authenticated"
    );
  });
  const [toast, setToast] = useState(null);
  const [bookingPrefill, setBookingPrefill] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(t);
  }, [toast]);

  const refreshPublicData = useCallback(async () => {
    try {
      const [productsRes, settingsRes] = await Promise.allSettled([
        api.getProducts(),
        api.getSettings()
      ]);
      if (productsRes.status === "fulfilled" && Array.isArray(productsRes.value) && productsRes.value.length > 0) {
        setProducts(productsRes.value);
      }
      if (settingsRes.status === "fulfilled" && settingsRes.value) {
        setSettings((prev) => ({ ...prev, ...settingsRes.value }));
      }
    } catch {
      // Fallback to defaults if offline
    }
  }, []);

  useEffect(() => {
    refreshPublicData();
  }, [refreshPublicData]);

  const updatePatientSession = useCallback((patientData) => {
    setPatient(patientData);
    if (patientData) {
      localStorage.setItem(PATIENT_SESSION_KEY, JSON.stringify(patientData));
    } else {
      localStorage.removeItem(PATIENT_SESSION_KEY);
    }
  }, []);

  const setDoctorAuthenticated = useCallback((remember = true) => {
    sessionStorage.setItem(DOCTOR_AUTH_KEY, "authenticated");
    if (remember) {
      localStorage.setItem(DOCTOR_AUTH_KEY, "authenticated");
    }
    setIsDoctorLoggedIn(true);
  }, []);

  const doctorLogout = useCallback(() => {
    sessionStorage.removeItem(DOCTOR_AUTH_KEY);
    localStorage.removeItem(DOCTOR_AUTH_KEY);
    setIsDoctorLoggedIn(false);
    showToast("Logged out of Doctor Portal", "info");
  }, [showToast]);

  return (
    <AppContext.Provider
      value={{
        products,
        setProducts,
        settings,
        setSettings,
        patient,
        updatePatientSession,
        isDoctorLoggedIn,
        setDoctorAuthenticated,
        doctorLogout,
        showToast,
        refreshPublicData,
        bookingPrefill,
        setBookingPrefill
      }}
    >
      {children}
      {toast && (
        <div className={`portal-toast ${toast.type}`} role="status">
          <i
            className={`fa-solid ${
              toast.type === "success"
                ? "fa-circle-check"
                : toast.type === "error"
                ? "fa-circle-exclamation"
                : "fa-circle-info"
            }`}
          />
          <span>{toast.message}</span>
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
