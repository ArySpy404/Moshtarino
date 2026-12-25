import { useState } from "react";
import {
  LayoutDashboard,
  UsersRound,
  ChartNoAxesCombined,
  MessageSquareText,
  Bell,
  Settings,
  LogOut,
  Headset,
  Plus,
  ChevronLeft,
  X,
} from "lucide-react";
import "../../styles/Dashboard/Sidebar.css";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../data/AuthContext";
import { useToast } from "../ui/Toast";
import { getApiErrorMessage } from "../../api/errors";

const menuItems = [
  {
    title: "داشبورد",
    path: "/dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    title: "مشتریان",
    path: "/dashboard/customers",
    icon: UsersRound,
  },
  {
    title: "گزارش‌ها",
    path: "/dashboard/reports",
    icon: ChartNoAxesCombined,
  },
  {
    title: "تعاملات",
    path: "/dashboard/interactions",
    icon: MessageSquareText,
  },
  {
    title: "اعلان‌ها",
    path: "/dashboard/notifications",
    icon: Bell,
  },
];

export default function Sidebar({ open = false, onClose }) {
  const { logout } = useAuth();
  const showToast = useToast();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();
      onClose?.();
      navigate("/", { replace: true });
    } catch (err) {
      setLoggingOut(false);
      showToast(
        getApiErrorMessage(err, "خروج از حساب کاربری ممکن نشد."),
        "error",
      );
    }
  };

  return (
    <aside
      id="dashboard-sidebar"
      className={`dashboard-sidebar ${open ? "is-open" : ""}`.trim()}
    >
      <div className="sidebar-mobile-head">
        <span>منوی اصلی</span>
        <button
          type="button"
          className="sidebar-close"
          onClick={onClose}
          aria-label="بستن منو"
        >
          <X size={19} aria-hidden="true" />
        </button>
      </div>

      <div className="sidebar-heading">
        <span>منوی اصلی</span>
      </div>

      <nav className="sidebar-navigation">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={20} strokeWidth={1.8} />
              <span>{item.title}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-section-divider" />

      <div className="sidebar-heading">
        <span>مدیریت</span>
      </div>

      <nav className="sidebar-navigation">
        <NavLink
          to="/dashboard/settings"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <Settings size={20} strokeWidth={1.8} />
          <span>تنظیمات</span>
        </NavLink>
      </nav>

      <div className="sidebar-spacer" />

      <Link to="/support" className="sidebar-help">
        <div className="sidebar-help-icon">
          <Headset size={21} />
        </div>

        <div className="sidebar-help-content">
          <strong>نیاز به راهنمایی داری؟</strong>
          <span>ما اینجاییم تا کمکت کنیم.</span>
        </div>

        <ChevronLeft size={17} />
      </Link>

      <Link to="/dashboard/customers?add=1" className="sidebar-add-button">
        <Plus size={19} />
        <span>افزودن مشتری جدید</span>
      </Link>

      <button
        type="button"
        className="sidebar-logout"
        onClick={handleLogout}
        disabled={loggingOut}
      >
        <LogOut size={19} />
        <span>{loggingOut ? "در حال خروج..." : "خروج از حساب"}</span>
      </button>

      <div className="sidebar-footer">
        <span>مشترینو</span>
        <span>نسخه ۱.۰.۰</span>
      </div>
    </aside>
  );
}
