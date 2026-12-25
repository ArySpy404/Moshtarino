import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { useCrm } from "../../data/CrmContext";
import "../../styles/Dashboard/Dashboard.css";
import "../../styles/Dashboard/Shared.css";

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { loading, loadError, refresh } = useCrm();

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

        <main className="dashboard-main crm-main">
          {loading && (
            <div className="crm-page">
              <div className="crm-card crm-section">
                <div className="crm-notice crm-notice-info" role="status">
                  در حال بارگذاری اطلاعات...
                </div>
              </div>
            </div>
          )}

          {!loading && loadError && (
            <div className="crm-page">
              <div className="crm-card crm-section">
                <div className="crm-notice crm-notice-error" role="alert">
                  <span>{loadError}</span>
                </div>
                <div className="crm-modal-footer">
                  <button
                    type="button"
                    className="crm-btn crm-btn-primary"
                    onClick={refresh}
                  >
                    <RefreshCw size={16} aria-hidden="true" />
                    تلاش دوباره
                  </button>
                </div>
              </div>
            </div>
          )}

          {!loading && !loadError && children}
        </main>
      </div>
    </div>
  );
}
