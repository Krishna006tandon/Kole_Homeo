# Dr. Harsha's Homoeopathic Speciality Clinic & Counselling Center

Full-stack web application built with **React (Vite)** and **Node.js / Express + MongoDB** using the clinic logo's color palette (`#0080B8` Blue, `#A54486` Plum Magenta, `#70B008` Leaf Green, `#B83227` Crimson).

## Clinic Details
- **Doctor:** Dr. Harshalata Kole (डॉ. हर्षलता कोले) — BHMS, CGO, MA (Psychology)
- **Address:** Krishnachhaya, Bhagwat Plots, Akola, Maharashtra
- **Appointments / Online Consultation:** +91 9420838593
- **WhatsApp:** +91 94056 77862

## Project Structure
- `backend/` — Node.js + Express REST API, Mongoose models (`Appointment`, `Coupon`, `DoctorSetting`, `Order`, `Patient`, `Product`, `Test`, `TestSubmission`), Multer upload, Nodemailer alerts, Razorpay checkout & verification
- `frontend/` — Normal React SPA (`react-router-dom`) styled with the logo color palette

## Running Locally

### 1. Backend (Port 5900)
```bash
cd backend
npm install
npm start
```

### 2. Frontend (Port 5173)
```bash
cd frontend
npm install
npm run dev
```

## Doctor Portal Credentials
- **URL:** `/doctor`
- **Default Passcode:** `doctor123`
- **Default PIN:** `1234`
