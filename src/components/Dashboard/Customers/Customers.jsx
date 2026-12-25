import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import DashboardLayout from "../DashboardLayout";
import CustomersMain from "./Customers.main";
import AddCustomerModal from "./AddCustomerModal";
import CustomerDetailsModal from "./CustomerDetailsModal";
import ConfirmDialog from "../../ui/ConfirmDialog";
import { useToast } from "../../ui/Toast";
import { useCrm } from "../../../data/CrmContext";
import { getLastActivity } from "../../../data/selectors";
import { formatDate } from "../../../utils/format";

const EXPORT_HEADERS = [
  "نام مشتری",
  "شماره تماس",
  "ایمیل",
  "آخرین فعالیت",
  "وضعیت",
  "تاریخ ثبت",
];

function escapeCsvCell(value) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

function buildCustomersCsv(customers, interactions) {
  const rows = customers.map((customer) => {
    const lastActivity = getLastActivity(customer, interactions);

    return [
      customer.name,
      customer.phone,
      customer.email,
      lastActivity ? formatDate(lastActivity) : "",
      customer.status === "active" ? "فعال" : "غیرفعال",
      formatDate(customer.createdAt),
    ];
  });

  return (
    "\uFEFF" +
    [EXPORT_HEADERS, ...rows]
      .map((row) => row.map(escapeCsvCell).join(","))
      .join("\r\n")
  );
}

export default function Customers() {
  const {
    customers,
    interactions,
    addCustomer,
    updateCustomer,
    deleteCustomer,
  } = useCrm();
  const showToast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(() => searchParams.get("q") ?? "");
  const [modal, setModal] = useState(null);
  const [detailsId, setDetailsId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null) setSearch(q);
  }, [searchParams]);

  useEffect(() => {
    if (searchParams.get("add") !== "1") return;

    setModal({ mode: "add" });

    const next = new URLSearchParams(searchParams);
    next.delete("add");
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const selectedCustomer = detailsId
    ? customers.find((customer) => customer.id === detailsId) ?? null
    : null;

  const editingCustomer =
    modal?.mode === "edit"
      ? customers.find((customer) => customer.id === modal.customerId) ?? null
      : null;

  const handleSave = useCallback(
    async (input) => {
      if (modal?.mode === "edit") {
        const result = await updateCustomer(modal.customerId, input);
        if (result.ok) showToast("اطلاعات مشتری با موفقیت ویرایش شد.");
        return result;
      }

      const result = await addCustomer(input);
      if (result.ok) showToast("مشتری جدید با موفقیت ثبت شد.");
      return result;
    },
    [modal, addCustomer, updateCustomer, showToast],
  );

  const handleEdit = useCallback((customer) => {
    setDetailsId(null);
    setModal({ mode: "edit", customerId: customer.id });
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget || deleting) return;

    const target = deleteTarget;
    setDeleting(true);
    const result = await deleteCustomer(target.id);
    setDeleting(false);

    if (result.ok) {
      showToast("مشتری و تعاملات مرتبط با او حذف شد.");
      setDetailsId((current) => (current === target.id ? null : current));
    } else {
      showToast(result.error || "حذف مشتری ممکن نشد.", "error");
    }

    setDeleteTarget(null);
  }, [deleteTarget, deleting, deleteCustomer, showToast]);

  const handleExport = useCallback(() => {
    if (customers.length === 0) {
      showToast("هنوز مشتری‌ای برای خروجی گرفتن ثبت نشده است.", "error");
      return;
    }

    const blob = new Blob([buildCustomersCsv(customers, interactions)], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "customers.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("فایل خروجی مشتریان دانلود شد.");
  }, [customers, interactions, showToast]);

  return (
    <DashboardLayout>
      <CustomersMain
        customers={customers}
        interactions={interactions}
        search={search}
        onSearchChange={setSearch}
        onAddCustomer={() => setModal({ mode: "add" })}
        onViewCustomer={(customer) => setDetailsId(customer.id)}
        onEditCustomer={handleEdit}
        onDeleteCustomer={setDeleteTarget}
        onExport={handleExport}
      />

      {modal && (
        <AddCustomerModal
          customer={editingCustomer}
          onClose={() => setModal(null)}
          onSubmit={handleSave}
        />
      )}

      {selectedCustomer && (
        <CustomerDetailsModal
          customer={selectedCustomer}
          interactions={interactions}
          onClose={() => setDetailsId(null)}
          onEdit={handleEdit}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="حذف مشتری"
          confirmLabel="حذف مشتری"
          message={
            <>
              آیا از حذف مشتری «<strong>{deleteTarget.name}</strong>» مطمئن
              هستید؟ تمام تعاملات ثبت‌شده برای این مشتری نیز حذف می‌شود و این
              عملیات قابل بازگشت نیست.
            </>
          }
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </DashboardLayout>
  );
}
