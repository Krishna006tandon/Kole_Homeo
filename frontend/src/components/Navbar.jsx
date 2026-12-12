import React, { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { CLINIC_INFO } from "../data/clinicInfo";
import { useApp } from "../context/AppContext";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { patient } = useApp();

  const closeMenu = () => setMenuOpen(false);
  const firstName = patient?.name ? patient.name.split(" ")[0] : null;

  return (
    <header className="site-header">
      <nav className="site-nav">
        <Link to="/" className="clinic-brand" onClick={closeMenu}>
          <img src={CLINIC_INFO.logoUrl} alt="Dr. Harsha's Clinic Logo" />
          <div className="clinic-brand-text">
            <span className="clinic-brand-title">DR. HARSHA'S</span>
            <span className="clinic-brand-sub">Homoeopathic Clinic & Counselling</span>
          </div>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>

        <ul className={`nav-links ${menuOpen ? "open" : ""}`}>
          <li><NavLink to="/" end className="nav-link" onClick={closeMenu}>Home</NavLink></li>
          <li><NavLink to="/about" className="nav-link" onClick={closeMenu}>About</NavLink></li>
          <li><NavLink to="/services" className="nav-link" onClick={closeMenu}>Services</NavLink></li>
          <li><NavLink to="/testimonials" className="nav-link" onClick={closeMenu}>Testimonials</NavLink></li>
          <li><NavLink to="/gallery" className="nav-link" onClick={closeMenu}>Gallery</NavLink></li>
          <li><NavLink to="/events" className="nav-link" onClick={closeMenu}>Events</NavLink></li>
          <li><NavLink to="/fees" className="nav-link" onClick={closeMenu}>Fees</NavLink></li>
          <li>
            <NavLink to="/store" className="nav-link" onClick={closeMenu}>
              <i className="fa-solid fa-pills" /> Store
            </NavLink>
          </li>
          <li>
            <NavLink to="/assessments" className="nav-link" onClick={closeMenu}>
              <i className="fa-solid fa-brain" /> Assessments
            </NavLink>
          </li>
          <li><NavLink to="/faqs" className="nav-link" onClick={closeMenu}>FAQs</NavLink></li>
          <li><NavLink to="/contact" className="nav-link" onClick={closeMenu}>Contact</NavLink></li>
          <li>
            <NavLink to="/patient-portal" className="nav-link patient-nav-btn" onClick={closeMenu}>
              <i className="fa-solid fa-hospital-user" /> {firstName ? `Hi, ${firstName}` : "Patient Login"}
            </NavLink>
          </li>
          <li>
            <NavLink to="/appointment" className="nav-link book-btn" onClick={closeMenu}>
              Book Appointment
            </NavLink>
          </li>
        </ul>
      </nav>
    </header>
  );
}
