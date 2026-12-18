import { Search, Bell, ChevronDown, Menu, UserRound } from "lucide-react";
import "../../styles/Dashboard/Navbar.css";
import { Link } from "react-router-dom";

export default function Navbar({ unreadCount = 0 }) {
  return (
    <header className="dashboard-navbar">
      <div className="navbar-right">
        <button className="navbar-menu">
          <Menu size={21} />
        </button>

        <div className="navbar-brand">
          <span className="brand-icon"></span>
          <span>مشترینو</span>
        </div>
      </div>

      <div className="navbar-search">
        <Search size={19} />
        <input type="text" placeholder="جست‌وجو در مشتریان، تعاملات و..." />
      </div>

      <div className="navbar-left">
        <Link
          to="/notofications"
          className="navbar-icon-button"
          aria-label={`اعلان‌ها، ${unreadCount} اعلان خوانده‌نشده`}
        >
          <Bell size={20} />

          {unreadCount > 0 && (
            <span className="notification-badge">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </Link>

        <div className="navbar-divider" />

        <button className="navbar-profile">
          <div className="profile-avatar">
            <UserRound size={20} />
          </div>

          <div className="profile-info">
            <span className="profile-name">{}</span>
            <span className="profile-role">مدیر کسب‌وکار</span>
          </div>
        </button>
      </div>
    </header>
  );
}
