import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import Overview from "./overview";
import "../../styles/Dashboard/Dashboard.css";

export default function Dashboard() {
  return (
    <div className="dashboard" dir="rtl">
      <Navbar />

      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-main">
          <Overview />
        </main>
      </div>
    </div>
  );
}
