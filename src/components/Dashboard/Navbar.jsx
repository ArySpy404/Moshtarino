import { useState } from "react";
import { Search, Bell, Menu, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import "../../styles/Dashboard/Navbar.css";
import { useCrm } from "../../data/CrmContext";

export default function Navbar({ onMenuClick, sidebarOpen = false }) {
  const { unreadCount, settings } = useCrm();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const displayName = settings.ownerName || "حساب کاربری";
  const roleLabel = settings.businessName || "مدیر کسب‌وکار";

  const handleSearch = (event) => {
    event.preventDefault();
    const term = query.trim();

    navigate(
      term
        ? `/dashboard/customers?q=${encodeURIComponent(term)}`
        : "/dashboard/customers",
    );
  };

  return (
    <header className="dashboard-navbar">
      <div className="navbar-right">
        <button
          type="button"
          className="navbar-menu"
          onClick={onMenuClick}
          aria-label={sidebarOpen ? "بستن منو" : "باز کردن منو"}
          aria-expanded={sidebarOpen}
          aria-controls="dashboard-sidebar"
        >
          <Menu size={21} />
        </button>

        <Link to="/dashboard" className="navbar-brand">
          <span className="brand-icon" aria-hidden="true"></span>
          <span>مشترینو</span>
        </Link>
      </div>

      <form className="navbar-search" role="search" onSubmit={handleSearch}>
        <Search size={19} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="جست‌وجو در مشتریان..."
          aria-label="جست‌وجو در مشتریان"
        />
      </form>

      <div className="navbar-left">
        <Link
          to="/dashboard/notifications"
          className="navbar-icon-button"
          aria-label={
            unreadCount > 0
              ? `اعلان‌ها، ${unreadCount} اعلان خوانده‌نشده`
              : "اعلان‌ها"
          }
          title="اعلان‌ها"
        >
          <Bell size={20} />

          {unreadCount > 0 && (
            <span className="notification-badge">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </Link>

        <div className="navbar-divider" />

        <Link
          to="/dashboard/settings"
          className="navbar-profile"
          title="تنظیمات حساب"
        >
          <div className="profile-avatar">
            <UserRound size={20} />
          </div>

          <div className="profile-info">
            <span className="profile-name">{displayName}</span>
            <span className="profile-role">{roleLabel}</span>
          </div>
        </Link>
      </div>
    </header>
  );
}
