import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import "../../styles/Dashboard/Dashboard.css";
import "../../styles/Dashboard/Shared.css";

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setSidebarOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const closeSidebar = useCallback(() => setSidebarOpen(false), []);
  const toggleSidebar = useCallback(() => setSidebarOpen((open) => !open), []);

  return (
    <div className="dashboard crm-shell" dir="rtl">
      <Navbar onMenuClick={toggleSidebar} sidebarOpen={sidebarOpen} />

      <div className="dashboard-layout">
        <Sidebar open={sidebarOpen} onClose={closeSidebar} />

        {sidebarOpen && (
          <button
            type="button"
            className="sidebar-overlay"
            aria-label="بستن منوی کناری"
            onClick={closeSidebar}
          />
        )}

        <main className="dashboard-main crm-main">{children}</main>
      </div>
    </div>
  );
}
