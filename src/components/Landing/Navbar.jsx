import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import "../../styles/Landing/Navbar.css";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="landing-navbar">
      <div className="name-logo">
        <span className="logo"></span>
        <h2 className="name">مشترینو</h2>
      </div>

      <div
        className={`landing-nav-links ${open ? "open" : ""}`}
        onClick={() => setOpen(false)}
      >
        <NavLink to="/" className="landing-nav-link" end>
          خانه
        </NavLink>
        <NavLink to="/options" className="landing-nav-link">
          امکانات
        </NavLink>
        <NavLink to="/about" className="landing-nav-link">
          درباره‌ما
        </NavLink>
        <NavLink to="/contact-us" className="landing-nav-link">
          تماس با ما
        </NavLink>

        <div className="landing-menu-auth">
          <Link to="/auth" className="landing-auth-link outline">
            ثبت نام
          </Link>
          <Link to="/login" className="landing-auth-link filled">
            ورود به پنل
          </Link>
        </div>
      </div>

      <div className="landing-auth-links">
        <Link to="/auth" className="landing-auth-link outline">
          ثبت نام
        </Link>
        <Link to="/dashboard" className="landing-auth-link filled">
          ورود به پنل
        </Link>
      </div>

      <button
        className="landing-menu-toggle"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "بستن منو" : "باز کردن منو"}
        aria-expanded={open}
      >
        {open ? <X /> : <Menu />}
      </button>
    </nav>
  );
}
