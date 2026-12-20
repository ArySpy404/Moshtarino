import { useMemo, useState } from "react";
import {
  ChevronDown,
  CircleCheck,
  Download,
  Eye,
  Home,
  Plus,
  Search,
  UserRoundPlus,
  UsersRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import "../../../styles/Dashboard/Customers.css";
import EmptyCustomersIllustration from "../../../svg/Dashboard/customers-empty.svg";

const NEW_CUSTOMER_DAYS = 30;

function isNewCustomer(customer) {
  if (!customer.createdAt) return false;

  const createdAt = new Date(customer.createdAt);
  const since = new Date();
  since.setDate(since.getDate() - NEW_CUSTOMER_DAYS);

  return createdAt >= since;
}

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

export default function CustomersMain({
  customers = [],
  onAddCustomer,
  onViewCustomer,
  onExport,
}) {
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("all");
  const [status, setStatus] = useState("all");

  const hasCustomers = customers.length > 0;

  const stats = useMemo(
    () => ({
      total: customers.length,
      active: customers.filter((customer) => customer.status === "active")
        .length,
      new: customers.filter(isNewCustomer).length,
    }),
    [customers],
  );

  const filteredCustomers = useMemo(() => {
    const term = search.trim().toLowerCase();

    return customers.filter((customer) => {
      const matchesSearch =
        !term ||
        customer.name?.toLowerCase().includes(term) ||
        customer.phone?.toLowerCase().includes(term) ||
        customer.email?.toLowerCase().includes(term);

      const matchesGroup = group === "all" || isNewCustomer(customer);
      const matchesStatus = status === "all" || customer.status === status;

      return matchesSearch && matchesGroup && matchesStatus;
    });
  }, [customers, search, group, status]);

  const showEmptyState = filteredCustomers.length === 0;

  return (
    <div className="customers-content">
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
              onChange={(event) => setSearch(event.target.value)}
              placeholder="جستجوی نام یا شماره تماس"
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
                <th scope="col">نام مشتری</th>
                <th scope="col">شماره تماس</th>
                <th scope="col">ایمیل</th>
                <th scope="col">آخرین فعالیت</th>
                <th scope="col">وضعیت</th>
                <th scope="col">عملیات</th>
              </tr>
            </thead>

            <tbody>
              {filteredCustomers.map((customer) => {
                const isActive = customer.status === "active";

                return (
                  <tr key={customer.id}>
                    <td>
                      <div className="customer-cell">
                        <span className="customer-cell-avatar" aria-hidden="true">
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

                    <td>{customer.lastActivity || "—"}</td>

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
                      <button
                        type="button"
                        className="customer-row-action"
                        onClick={() => onViewCustomer?.(customer)}
                        aria-label={`مشاهده اطلاعات ${customer.name}`}
                        title="مشاهده جزئیات"
                      >
                        <Eye size={17} aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {showEmptyState && (
          <div className="customers-empty">
            <img
              src={EmptyCustomersIllustration}
              alt=""
              className="customers-empty-illustration"
              aria-hidden="true"
            />

            <h3>
              {hasCustomers
                ? "مشتری‌ای پیدا نشد"
                : "هنوز مشتری‌ای ثبت نشده"}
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
          </div>
        )}
      </section>
    </div>
  );
}
