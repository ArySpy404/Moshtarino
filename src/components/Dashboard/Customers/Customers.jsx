import { useCallback, useEffect, useState } from "react";
import Navbar from "../Navbar";
import Sidebar from "../Sidebar";
import CustomersMain from "./Customers.main";
import AddCustomerModal from "./AddCustomerModal";
import CustomerDetailsModal from "./CustomerDetailsModal";

const EXPORT_HEADERS = [
  "نام مشتری",
  "شماره تماس",
  "ایمیل",
  "آخرین فعالیت",
  "وضعیت",
];

function escapeCsvCell(value) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

function buildCustomersCsv(customers) {
  const rows = customers.map((customer) => [
    customer.name,
    customer.phone,
    customer.email,
    customer.lastActivity,
    customer.status === "active" ? "فعال" : "غیرفعال",
  ]);

  return (
    "\uFEFF" +
    [EXPORT_HEADERS, ...rows]
      .map((row) => row.map(escapeCsvCell).join(","))
      .join("\r\n")
  );
}

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return undefined;

    const timeoutId = setTimeout(() => setNotice(""), 3200);
    return () => clearTimeout(timeoutId);
  }, [notice]);

  const handleAddCustomer = useCallback((customer) => {
    setCustomers((prev) => [customer, ...prev]);
    setIsAddModalOpen(false);
    setNotice("مشتری جدید با موفقیت ثبت شد.");
  }, []);

  const handleExport = useCallback(() => {
    if (customers.length === 0) {
      setNotice("هنوز مشتری‌ای برای خروجی گرفتن ثبت نشده است.");
      return;
    }

    const blob = new Blob([buildCustomersCsv(customers)], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "customers.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice("فایل خروجی مشتریان دانلود شد.");
  }, [customers]);

  const closeAddModal = useCallback(() => setIsAddModalOpen(false), []);
  const closeDetailsModal = useCallback(() => setSelectedCustomer(null), []);

  return (
    <div className="dashboard customers-page" dir="rtl">
      <Navbar />

      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-main customers-main">
          <CustomersMain
            customers={customers}
            onAddCustomer={() => setIsAddModalOpen(true)}
            onViewCustomer={setSelectedCustomer}
            onExport={handleExport}
          />
        </main>
      </div>

      {isAddModalOpen && (
        <AddCustomerModal
          onClose={closeAddModal}
          onSubmit={handleAddCustomer}
        />
      )}

      {selectedCustomer && (
        <CustomerDetailsModal
          customer={selectedCustomer}
          onClose={closeDetailsModal}
        />
      )}

      {notice && (
        <div className="customers-toast" role="status">
          {notice}
        </div>
      )}
    </div>
  );
}
