import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  CircleCheck,
  Download,
  Eye,
  Home,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserRoundPlus,
  UsersRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import "../../../styles/Dashboard/Customers.css";
import EmptyCustomersIllustration from "../../../svg/Dashboard/customers-empty.svg";
import { PAGE_SIZE } from "../../../data/constants";
import {
  getCustomerStats,
  getLastActivity,
  isNewCustomer,
} from "../../../data/selectors";
import { formatShortDate, toDate } from "../../../utils/format";
import Pagination from "../../ui/Pagination";

const collator = new Intl.Collator("fa");

const statistics = [
  { key: "total", title: "کل مشتریان", icon: UsersRound, iconClass: "" },
  {
    key: "active",
    title: "مشتریان فعال",
    icon: CircleCheck,
    iconClass: "check",
  },
  {
    key: "new",
    title: "مشتریان جدید",
    icon: UserRoundPlus,
    iconClass: "",
  },
];

function getSortValue(customer, key) {
  if (key === "name") return collator.compare(customer.name ?? "", "");
  if (key === "status") return customer.status === "active" ? 0 : 1;
  if (key === "lastActivity") {
    return customer.lastActivityDate
      ? toDate(customer.lastActivityDate).getTime()
      : 0;
  }
  return toDate(customer.createdAt)?.getTime() ?? 0;
}

function sortCustomers(customers, sortKey, sortDir) {
  return [...customers].sort((a, b) => {
    let result;
    if (sortKey === "name") {
      result = collator.compare(a.name ?? "", b.name ?? "");
    } else {
      result = getSortValue(a, sortKey) - getSortValue(b, sortKey);
    }

    return sortDir === "asc" ? result : -result;
  });
}

function SortHeader({ label, sortKey, sort, onSort }) {
  const isActive = sort.key === sortKey;
  const Icon = !isActive
    ? ArrowUpDown
    : sort.dir === "asc"
      ? ArrowUp
      : ArrowDown;

  return (
    <th
      scope="col"
      aria-sort={
        isActive
          ? sort.dir === "asc"
            ? "ascending"
            : "descending"
          : "none"
      }
    >
      <button
        type="button"
        className={`sort-button ${isActive ? "active" : ""}`.trim()}
        onClick={() => onSort(sortKey)}
      >
        {label}
        <Icon size={14} aria-hidden="true" />
      </button>
    </th>
  );
}

export default function CustomersMain({
  customers = [],
  interactions = [],
  search = "",
  onSearchChange,
  onAddCustomer,
  onViewCustomer,
  onEditCustomer,
  onDeleteCustomer,
  onExport,
}) {
  const [group, setGroup] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState({ key: "createdAt", dir: "desc" });
  const [page, setPage] = useState(1);

  const hasCustomers = customers.length > 0;
  const stats = useMemo(
    () => getCustomerStats(customers, interactions),
    [customers, interactions],
  );

  const enrichedCustomers = useMemo(
    () =>
      customers.map((customer) => ({
        ...customer,
        lastActivityDate: getLastActivity(customer, interactions),
      })),
    [customers, interactions],
  );

  const filteredCustomers = useMemo(() => {
    const term = search.trim().toLowerCase();

    const filtered = enrichedCustomers.filter((customer) => {
      const matchesSearch =
        !term ||
        customer.name?.toLowerCase().includes(term) ||
        customer.phone?.toLowerCase().includes(term) ||
        customer.email?.toLowerCase().includes(term);

      const matchesGroup =
        group === "all" || (group === "new" && isNewCustomer(customer));
      const matchesStatus = status === "all" || customer.status === status;

      return matchesSearch && matchesGroup && matchesStatus;
    });

    return sortCustomers(filtered, sort.key, sort.dir);
  }, [enrichedCustomers, search, group, status, sort]);

  useEffect(() => {
    setPage(1);
  }, [search, group, status, sort.key, sort.dir]);

  const pageCount = Math.max(1, Math.ceil(filteredCustomers.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);

  const visibleCustomers = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredCustomers.slice(start, start + PAGE_SIZE);
  }, [filteredCustomers, safePage]);

  const hasActiveFilters =
    search.trim() !== "" || group !== "all" || status !== "all";

  const clearFilters = () => {
    onSearchChange?.("");
    setGroup("all");
    setStatus("all");
  };

  const handleSort = (key) => {
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { key, dir: key === "lastActivity" ? "desc" : "asc" },
    );
  };

  const showEmptyState = visibleCustomers.length === 0;

  return (
    <div className="customers-content customers-page">
      <nav className="customers-breadcrumb" aria-label="مسیر صفحه">
        <Home size={15} aria-hidden="true" />
        <Link to="/dashboard">داشبورد</Link>
        <span className="customers-breadcrumb-separator" aria-hidden="true">
          /
        </span>
        <span className="customers-breadcrumb-current" aria-current="page">
          مشتریان
        </span>
      </nav>

      <header className="customers-header">
        <div className="customers-header-title">
          <h1>مشتریان</h1>
          <p>مدیریت و پیگیری اطلاعات مشتریان</p>
        </div>

        <div className="customers-header-actions">
          <button
            type="button"
            className="customers-btn customers-btn-primary"
            onClick={onAddCustomer}
          >
            <Plus size={19} aria-hidden="true" />
            <span>افزودن مشتری</span>
          </button>

          <button
            type="button"
            className="customers-btn customers-btn-outline"
            onClick={onExport}
          >
            <Download size={18} aria-hidden="true" />
            <span>خروجی گرفتن</span>
          </button>
        </div>
      </header>

      <section className="customers-stats" aria-label="آمار مشتریان">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <article className="customer-stat" key={stat.key}>
              <div className={`customer-stat-icon ${stat.iconClass}`.trim()}>
                <Icon size={25} strokeWidth={1.8} aria-hidden="true" />
              </div>

              <div className="customer-stat-info">
                <span>{stat.title}</span>
                <strong>{hasCustomers ? stats[stat.key] : "—"}</strong>
              </div>
            </article>
          );
        })}
      </section>

      <section className="customers-list" aria-label="لیست مشتریان">
        <div className="customers-list-header">
          <h2 className="customers-list-title">لیست مشتریان</h2>

          <div className="customers-search">
            <Search size={19} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => onSearchChange?.(event.target.value)}
              placeholder="جستجوی نام، شماره تماس یا ایمیل"
              aria-label="جستجوی مشتری"
            />
          </div>

          <div className="customers-select customers-select-group">
            <select
              value={group}
              onChange={(event) => setGroup(event.target.value)}
              aria-label="دسته مشتریان"
            >
              <option value="all">همه مشتریان</option>
              <option value="new">مشتریان جدید</option>
            </select>
            <ChevronDown size={17} aria-hidden="true" />
          </div>

          <div className="customers-select customers-select-status">
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              aria-label="وضعیت مشتری"
            >
              <option value="all">وضعیت</option>
              <option value="active">فعال</option>
              <option value="inactive">غیرفعال</option>
            </select>
            <ChevronDown size={17} aria-hidden="true" />
          </div>
        </div>

        {!showEmptyState && (
          <div className="customers-table-wrapper">
            <table className="customers-list-table">
              <colgroup>
                <col className="col-name" />
                <col className="col-phone" />
                <col className="col-email" />
                <col className="col-activity" />
                <col className="col-status" />
                <col className="col-actions" />
              </colgroup>

              <thead>
                <tr>
                  <SortHeader
                    label="نام مشتری"
                    sortKey="name"
                    sort={sort}
                    onSort={handleSort}
                  />
                  <th scope="col">شماره تماس</th>
                  <th scope="col">ایمیل</th>
                  <SortHeader
                    label="آخرین فعالیت"
                    sortKey="lastActivity"
                    sort={sort}
                    onSort={handleSort}
                  />
                  <SortHeader
                    label="وضعیت"
                    sortKey="status"
                    sort={sort}
                    onSort={handleSort}
                  />
                  <th scope="col">عملیات</th>
                </tr>
              </thead>

              <tbody>
                {visibleCustomers.map((customer) => {
                  const isActive = customer.status === "active";

                  return (
                    <tr key={customer.id}>
                      <td>
                        <div className="customer-cell">
                          <span
                            className="customer-cell-avatar"
                            aria-hidden="true"
                          >
                            {customer.name?.trim().charAt(0)}
                          </span>
                          <strong>{customer.name}</strong>
                        </div>
                      </td>

                      <td>
                        <span className="customer-ltr" dir="ltr">
                          {customer.phone || "—"}
                        </span>
                      </td>

                      <td>
                        <span className="customer-ltr" dir="ltr">
                          {customer.email || "—"}
                        </span>
                      </td>

                      <td>
                        {customer.lastActivityDate
                          ? formatShortDate(customer.lastActivityDate)
                          : "—"}
                      </td>

                      <td>
                        <span
                          className={`customer-status-badge ${
                            isActive ? "active" : "inactive"
                          }`}
                        >
                          {isActive ? "فعال" : "غیرفعال"}
                        </span>
                      </td>

                      <td>
                        <div className="customer-row-actions">
                          <button
                            type="button"
                            className="customer-row-action"
                            onClick={() => onViewCustomer?.(customer)}
                            aria-label={`مشاهده اطلاعات ${customer.name}`}
                            title="مشاهده جزئیات"
                          >
                            <Eye size={17} aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            className="customer-row-action"
                            onClick={() => onEditCustomer?.(customer)}
                            aria-label={`ویرایش ${customer.name}`}
                            title="ویرایش مشتری"
                          >
                            <Pencil size={16} aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            className="customer-row-action danger"
                            onClick={() => onDeleteCustomer?.(customer)}
                            aria-label={`حذف ${customer.name}`}
                            title="حذف مشتری"
                          >
                            <Trash2 size={16} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {showEmptyState && (
          <div className="customers-empty">
            <img
              src={EmptyCustomersIllustration}
              alt=""
              className="customers-empty-illustration"
              aria-hidden="true"
            />

            <h3>
              {hasCustomers ? "مشتری‌ای پیدا نشد" : "هنوز مشتری‌ای ثبت نشده"}
            </h3>

            <p>
              {hasCustomers
                ? "عبارت جستجو یا فیلتر انتخابی را تغییر بده."
                : "با افزودن اولین مشتری، اطلاعات و ارتباطات او را اینجا مدیریت کنید."}
            </p>

            {!hasCustomers && (
              <button
                type="button"
                className="customers-btn customers-btn-primary"
                onClick={onAddCustomer}
              >
                افزودن اولین مشتری
              </button>
            )}

            {hasCustomers && hasActiveFilters && (
              <button
                type="button"
                className="customers-btn customers-btn-outline"
                onClick={clearFilters}
              >
                پاک کردن فیلترها
              </button>
            )}
          </div>
        )}

        {filteredCustomers.length > 0 && (
          <Pagination
            page={safePage}
            pageCount={pageCount}
            onPageChange={setPage}
            total={filteredCustomers.length}
            pageSize={PAGE_SIZE}
            itemLabel="مشتری"
          />
        )}
      </section>
    </div>
  );
}
