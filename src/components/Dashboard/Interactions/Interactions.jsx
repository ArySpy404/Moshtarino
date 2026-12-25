import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  MessageSquareText,
  Plus,
  Search,
  Trash2,
  UsersRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import "../../../styles/Dashboard/Pages.css";
import DashboardLayout from "../DashboardLayout";
import PageHeader from "../../ui/PageHeader";
import EmptyState from "../../ui/EmptyState";
import Pagination from "../../ui/Pagination";
import ConfirmDialog from "../../ui/ConfirmDialog";
import { useToast } from "../../ui/Toast";
import { useCrm } from "../../../data/CrmContext";
import {
  INTERACTION_TYPES,
  PAGE_SIZE,
  getInteractionType,
} from "../../../data/constants";
import { filterByDays } from "../../../data/selectors";
import {
  formatDate,
  formatNumber,
  formatPercent,
  toDate,
} from "../../../utils/format";
import InteractionModal from "./InteractionModal";

function sortByDate(items, dir) {
  return [...items].sort((a, b) => {
    const diff =
      (toDate(a.date)?.getTime() ?? 0) - (toDate(b.date)?.getTime() ?? 0);
    return dir === "asc" ? diff : -diff;
  });
}

export default function Interactions() {
  const {
    customers,
    interactions,
    addInteraction,
    deleteInteraction,
  } = useCrm();
  const showToast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [customerFilter, setCustomerFilter] = useState("all");
  const [sortDir, setSortDir] = useState("desc");
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const hasCustomers = customers.length > 0;
  const hasInteractions = interactions.length > 0;

  const customerById = useMemo(
    () => new Map(customers.map((customer) => [customer.id, customer])),
    [customers],
  );

  useEffect(() => {
    if (searchParams.get("add") !== "1") return;

    if (hasCustomers) {
      setIsModalOpen(true);
    } else {
      showToast("برای ثبت تعامل، ابتدا یک مشتری اضافه کنید.", "error");
    }

    const next = new URLSearchParams(searchParams);
    next.delete("add");
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams, hasCustomers, showToast]);

  const openAddModal = () => {
    if (!hasCustomers) {
      showToast("برای ثبت تعامل، ابتدا یک مشتری اضافه کنید.", "error");
      return;
    }

    setIsModalOpen(true);
  };

  const stats = useMemo(() => {
    const last30 = filterByDays(interactions, 30, "date").length;
    const uniqueCustomers = new Set(
      interactions.map((interaction) => interaction.customerId),
    ).size;

    return { total: interactions.length, last30, uniqueCustomers };
  }, [interactions]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    const result = interactions.filter((interaction) => {
      const customer = customerById.get(interaction.customerId);
      const matchesSearch =
        !term ||
        (customer?.name?.toLowerCase().includes(term) ?? false) ||
        (interaction.note?.toLowerCase().includes(term) ?? false);
      const matchesType =
        typeFilter === "all" || interaction.type === typeFilter;
      const matchesCustomer =
        customerFilter === "all" ||
        interaction.customerId === customerFilter;

      return matchesSearch && matchesType && matchesCustomer;
    });

    return sortByDate(result, sortDir);
  }, [interactions, customerById, search, typeFilter, customerFilter, sortDir]);

  useEffect(() => {
    setPage(1);
  }, [search, typeFilter, customerFilter, sortDir]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visibleInteractions = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const hasActiveFilters =
    search.trim() !== "" ||
    typeFilter !== "all" ||
    customerFilter !== "all";

  const clearFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setCustomerFilter("all");
  };

  const handleAdd = useCallback(
    async (input) => {
      const result = await addInteraction(input);
      if (result.ok) showToast("تعامل با موفقیت ثبت شد.");
      return result;
    },
    [addInteraction, showToast],
  );

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget || deleting) return;

    const target = deleteTarget;
    setDeleting(true);
    const result = await deleteInteraction(target.id);
    setDeleting(false);

    if (result.ok) {
      showToast("تعامل موردنظر حذف شد.");
    } else {
      showToast(result.error || "حذف تعامل ممکن نشد.", "error");
    }

    setDeleteTarget(null);
  }, [deleteTarget, deleting, deleteInteraction, showToast]);

  const deleteCustomer = deleteTarget
    ? customerById.get(deleteTarget.customerId)
    : null;
  const deleteType = deleteTarget
    ? getInteractionType(deleteTarget.type)
    : null;

  const renderContent = () => {
    if (!hasCustomers) {
      return (
        <EmptyState
          icon={UsersRound}
          title="هنوز مشتری‌ای ثبت نشده است"
          description="تعاملات همیشه به یک مشتری متصل هستند. ابتدا اولین مشتری را اضافه کنید تا بتوانید تماس‌ها، جلسات و پیام‌ها را ثبت کنید."
          action={
            <Link
              to="/dashboard/customers?add=1"
              className="crm-btn crm-btn-primary"
            >
              <Plus size={17} aria-hidden="true" />
              افزودن اولین مشتری
            </Link>
          }
        />
      );
    }

    if (!hasInteractions) {
      return (
        <EmptyState
          icon={MessageSquareText}
          title="هنوز تعاملی ثبت نشده است"
          description="اولین تماس، جلسه یا پیام خود با مشتریان را ثبت کنید تا تاریخچه ارتباطات اینجا نمایش داده شود."
          action={
            <button
              type="button"
              className="crm-btn crm-btn-primary"
              onClick={openAddModal}
            >
              <Plus size={17} aria-hidden="true" />
              ثبت اولین تعامل
            </button>
          }
        />
      );
    }

    if (filtered.length === 0) {
      return (
        <EmptyState
          icon={Search}
          title="تعاملی پیدا نشد"
          description="عبارت جستجو یا فیلترهای انتخابی را تغییر بده تا نتایج بیشتری ببینی."
          action={
            <button
              type="button"
              className="crm-btn crm-btn-outline"
              onClick={clearFilters}
            >
              پاک کردن فیلترها
            </button>
          }
        />
      );
    }

    return (
      <>
        <div className="crm-table-wrap">
          <table className="crm-table">
            <thead>
              <tr>
                <th scope="col">مشتری</th>
                <th scope="col">نوع تعامل</th>
                <th scope="col">توضیحات</th>
                <th scope="col">
                  <button
                    type="button"
                    className="crm-sort-btn active"
                    onClick={() =>
                      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"))
                    }
                  >
                    تاریخ تعامل
                    {sortDir === "asc" ? (
                      <ArrowUp size={14} aria-hidden="true" />
                    ) : (
                      <ArrowDown size={14} aria-hidden="true" />
                    )}
                  </button>
                </th>
                <th scope="col" className="crm-col-actions">
                  عملیات
                </th>
              </tr>
            </thead>

            <tbody>
              {visibleInteractions.map((interaction) => {
                const customer = customerById.get(interaction.customerId);
                const type = getInteractionType(interaction.type);
                const Icon = type.icon;

                return (
                  <tr key={interaction.id}>
                    <td>
                      <div className="crm-cell-main">
                        <span className="crm-avatar" aria-hidden="true">
                          {customer?.name?.trim().charAt(0) || "؟"}
                        </span>
                        <strong>{customer?.name || "مشتری حذف‌شده"}</strong>
                      </div>
                    </td>

                    <td>
                      <span className={`crm-badge type-${type.value}`}>
                        <Icon size={13} aria-hidden="true" />
                        {type.label}
                      </span>
                    </td>

                    <td className="interaction-note-cell">
                      {interaction.note || "—"}
                    </td>

                    <td className="crm-nowrap">
                      {formatDate(interaction.date)}
                    </td>

                    <td className="crm-col-actions">
                      <button
                        type="button"
                        className="crm-icon-btn danger"
                        onClick={() => setDeleteTarget(interaction)}
                        aria-label={`حذف ${
                          type.label
                        } ${customer ? `مشتری ${customer.name}` : ""}`}
                        title="حذف تعامل"
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <Pagination
          page={safePage}
          pageCount={pageCount}
          onPageChange={setPage}
          total={filtered.length}
          pageSize={PAGE_SIZE}
          itemLabel="تعامل"
        />
      </>
    );
  };

  return (
    <DashboardLayout>
      <div className="crm-page">
        <PageHeader
          title="تعاملات"
          description="تماس‌ها، جلسات، پیام‌ها و ایمیل‌های ثبت‌شده با مشتریان"
          breadcrumb={[{ label: "تعاملات" }]}
          actions={
            <button
              type="button"
              className="crm-btn crm-btn-primary"
              onClick={openAddModal}
            >
              <Plus size={18} aria-hidden="true" />
              ثبت تعامل
            </button>
          }
        />

        <section className="crm-stats-grid" aria-label="آمار تعاملات">
          <article className="crm-stat-card">
            <div className="crm-stat-icon">
              <MessageSquareText size={22} strokeWidth={1.8} aria-hidden="true" />
            </div>
            <div className="crm-stat-info">
              <span>کل تعاملات</span>
              <strong>
                {hasInteractions ? formatNumber(stats.total) : "—"}
              </strong>
              <small>
                {hasInteractions
                  ? "همه تعاملات ثبت‌شده"
                  : "هنوز تعاملی ثبت نشده"}
              </small>
            </div>
          </article>

          <article className="crm-stat-card">
            <div className="crm-stat-icon tone-orange">
              <ArrowDown size={22} strokeWidth={1.8} aria-hidden="true" />
            </div>
            <div className="crm-stat-info">
              <span>۳۰ روز اخیر</span>
              <strong>
                {hasInteractions ? formatNumber(stats.last30) : "—"}
              </strong>
              <small>
                {hasInteractions
                  ? `${formatPercent(stats.last30, stats.total)} از کل تعاملات`
                  : "هنوز تعاملی ثبت نشده"}
              </small>
            </div>
          </article>

          <article className="crm-stat-card">
            <div className="crm-stat-icon tone-green">
              <UsersRound size={22} strokeWidth={1.8} aria-hidden="true" />
            </div>
            <div className="crm-stat-info">
              <span>مشتریان دارای تعامل</span>
              <strong>
                {hasInteractions ? formatNumber(stats.uniqueCustomers) : "—"}
              </strong>
              <small>
                {hasInteractions
                  ? `از ${formatNumber(customers.length)} مشتری ثبت‌شده`
                  : "هنوز تعاملی ثبت نشده"}
              </small>
            </div>
          </article>
        </section>

        <section className="crm-card crm-section">
          <div className="crm-card-header">
            <div>
              <h2>تاریخچه تعاملات</h2>
              <p>
                {hasInteractions
                  ? `${formatNumber(filtered.length)} تعامل مطابق فیلترها`
                  : "لیست تعاملات ثبت‌شده"}
              </p>
            </div>
          </div>

          {hasInteractions && (
            <div className="crm-toolbar interactions-toolbar">
              <div className="crm-search">
                <Search size={18} aria-hidden="true" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="جستجوی نام مشتری یا توضیحات"
                  aria-label="جستجوی تعاملات"
                />
              </div>

              <div className="crm-select">
                <select
                  value={typeFilter}
                  onChange={(event) => setTypeFilter(event.target.value)}
                  aria-label="فیلتر نوع تعامل"
                >
                  <option value="all">همه انواع</option>
                  {INTERACTION_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </div>

              <div className="crm-select">
                <select
                  value={customerFilter}
                  onChange={(event) => setCustomerFilter(event.target.value)}
                  aria-label="فیلتر مشتری"
                >
                  <option value="all">همه مشتریان</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  className="crm-btn crm-btn-ghost crm-btn-sm"
                  onClick={clearFilters}
                >
                  پاک کردن فیلترها
                </button>
              )}
            </div>
          )}

          {renderContent()}
        </section>
      </div>

      {isModalOpen && (
        <InteractionModal
          customers={customers}
          initialCustomerId={
            customerFilter !== "all" ? customerFilter : ""
          }
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleAdd}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="حذف تعامل"
          confirmLabel="حذف تعامل"
          message={
            <>
              آیا از حذف این {deleteType?.label} با{" "}
              <strong>{deleteCustomer?.name || "مشتری"}</strong> در تاریخ{" "}
              <strong>{formatDate(deleteTarget.date)}</strong> مطمئن هستید؟ این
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
