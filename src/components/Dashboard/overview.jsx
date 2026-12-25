import { useEffect, useState } from "react";
import {
  UsersRound,
  UserPlus,
  UserCheck,
  MessageSquareText,
  CalendarDays,
  ArrowLeft,
  ChartNoAxesCombined,
  Plus,
} from "lucide-react";
import { Link } from "react-router-dom";
import "../../styles/Dashboard/Overview.css";
import WelcomeBanner from "../../svg/Dashboard/welcome-banner.svg";
import { useCrm } from "../../data/CrmContext";
import { getInteractionType } from "../../data/constants";
import { getLastActivity } from "../../data/selectors";
import {
  formatMonth,
  formatNumber,
  formatPercent,
  formatShortDate,
} from "../../utils/format";
import { getDashboard } from "../../api/dashboard";
import { getApiErrorMessage } from "../../api/errors";
import EmptyState from "../ui/EmptyState";

export default function Overview() {
  const { customers, interactions, settings, dataVersion } = useCrm();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError("");

    getDashboard()
      .then((data) => {
        if (cancelled) return;
        setDashboard(data);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoading(false);

        if (err?.status === 401) return;

        setError(getApiErrorMessage(err, "بارگذاری داشبورد ممکن نشد."));
      });

    return () => {
      cancelled = true;
    };
  }, [dataVersion, reloadToken]);

  if (loading && !dashboard) {
    return (
      <div className="dashboard-overview">
        <section className="dashboard-section">
          <div className="crm-notice crm-notice-info" role="status">
            در حال بارگذاری داشبورد...
          </div>
        </section>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="dashboard-overview">
        <section className="dashboard-section">
          <div className="crm-notice crm-notice-error" role="alert">
            <span>{error}</span>
          </div>
          <button
            type="button"
            className="crm-btn crm-btn-primary crm-btn-sm"
            onClick={() => setReloadToken((value) => value + 1)}
            style={{ marginTop: "12px" }}
          >
            تلاش دوباره
          </button>
        </section>
      </div>
    );
  }

  if (!dashboard) return null;

  const stats = {
    total: dashboard.stats.totalCustomers,
    active: dashboard.stats.activeCustomers,
    inactive: dashboard.stats.inactiveCustomers,
    new: dashboard.stats.newCustomersLast30Days,
    interactions: dashboard.stats.totalInteractions,
  };

  const hasCustomers = stats.total > 0;
  const hasInteractions = stats.interactions > 0;

  const growthSeries = dashboard.customerGrowth.map((item) => ({
    key: item.key,
    label: formatMonth(new Date(item.year, item.month - 1, 1)),
    count: item.count,
  }));
  const growthMax = Math.max(...growthSeries.map((item) => item.count), 1);
  const growthTotal = growthSeries.reduce(
    (total, item) => total + item.count,
    0,
  );

  const activeShare = stats.total ? stats.active / stats.total : 0;
  const activeDegrees = Math.round(activeShare * 360);

  const recentCustomers = dashboard.recentCustomers;
  const recentInteractions = dashboard.recentInteractions;

  const customerById = new Map(
    customers.map((customer) => [customer.id, customer]),
  );

  const statCards = [
    {
      key: "total",
      title: "کل مشتریان",
      icon: UsersRound,
      color: "brown",
      value: hasCustomers ? formatNumber(stats.total) : "—",
      description: hasCustomers
        ? `${formatNumber(stats.active)} فعال، ${formatNumber(stats.inactive)} غیرفعال`
        : "هنوز اطلاعاتی ثبت نشده است",
    },
    {
      key: "new",
      title: "مشتریان جدید",
      icon: UserPlus,
      color: "orange",
      value: hasCustomers ? formatNumber(stats.new) : "—",
      description: hasCustomers
        ? "ثبت‌شده در ۳۰ روز گذشته"
        : "هنوز اطلاعاتی ثبت نشده است",
    },
    {
      key: "active",
      title: "مشتریان فعال",
      icon: UserCheck,
      color: "green",
      value: hasCustomers ? formatNumber(stats.active) : "—",
      description: hasCustomers
        ? `${formatPercent(stats.active, stats.total)} از کل مشتریان`
        : "هنوز اطلاعاتی ثبت نشده است",
    },
    {
      key: "interactions",
      title: "تعاملات ثبت‌شده",
      icon: MessageSquareText,
      color: "blue",
      value: hasInteractions ? formatNumber(stats.interactions) : "—",
      description: hasInteractions
        ? "تماس، پیام، جلسه و ایمیل"
        : "هنوز تعاملی ثبت نشده است",
    },
  ];

  return (
    <div className="dashboard-overview">
      {/* Welcome */}

      <section className="dashboard-welcome">
        <div className="welcome-content">
          <span className="welcome-eyebrow">
            <CalendarDays size={15} aria-hidden="true" />
            پنل مدیریت مشترینو
          </span>

          <h1>
            {settings.ownerName
              ? `خوش‌اومدی ${settings.ownerName}!`
              : "خوش‌اومدی!"}
            <span>وقتشه کسب‌وکارت رو بهتر مدیریت کنی.</span>
          </h1>

          <p>
            تمام مشتریان، ارتباطات و فعالیت‌های کسب‌وکارت رو از یک جا مدیریت کن
            و همیشه یک قدم جلوتر باش.
          </p>
        </div>

        <img
          src={WelcomeBanner}
          alt=""
          aria-hidden="true"
          className="welcome-banner"
        />
      </section>

      {/* Statistics */}

      <section className="dashboard-section">
        <div className="section-header">
          <div>
            <h2>نمای کلی</h2>
            <p>خلاصه وضعیت کسب‌وکار</p>
          </div>

          <Link to="/dashboard/reports" className="view-all">
            مشاهده گزارش‌ها
            <ArrowLeft size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="statistics-grid">
          {statCards.map((item) => {
            const Icon = item.icon;

            return (
              <article className="stat-card" key={item.key}>
                <div className="stat-card-top">
                  <div className={`stat-icon ${item.color}`}>
                    <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                  </div>
                </div>

                <span className="stat-title">{item.title}</span>

                <strong className="stat-value">{item.value}</strong>

                <div className="stat-card-bottom">
                  <span className="stat-description">{item.description}</span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Charts */}

      <section className="dashboard-charts-grid">
        <article className="dashboard-panel chart-panel">
          <div className="panel-header">
            <div>
              <h2>روند رشد مشتریان</h2>
              <p>مشتریان ثبت‌شده در ۶ ماه گذشته</p>
            </div>

            {hasCustomers && (
              <span className="chart-total">
                مجموع: {formatNumber(growthTotal)}
              </span>
            )}
          </div>

          {hasCustomers ? (
            <div className="crm-chart">
              <div className="crm-bars" role="img" aria-label="نمودار رشد مشتریان">
                {growthSeries.map((item) => (
                  <div className="crm-bar-col" key={item.key}>
                    <span className="crm-bar-value">
                      {formatNumber(item.count)}
                    </span>
                    <div className="crm-bar-track">
                      <div
                        className={`crm-bar ${item.count === 0 ? "is-zero" : ""}`.trim()}
                        style={{
                          height: `${Math.max(
                            (item.count / growthMax) * 100,
                            item.count === 0 ? 2 : 8,
                          )}%`,
                        }}
                      />
                    </div>
                    <span className="crm-bar-label">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <EmptyState
              icon={ChartNoAxesCombined}
              title="اطلاعاتی برای نمایش وجود ندارد"
              description="با ثبت اولین مشتری، نمودار رشد این بخش نمایش داده می‌شود."
              compact
            />
          )}
        </article>

        <article className="dashboard-panel conversion-panel">
          <div className="panel-header">
            <div>
              <h2>وضعیت مشتریان</h2>
              <p>دسته‌بندی بر اساس وضعیت</p>
            </div>
          </div>

          {hasCustomers ? (
            <div className="crm-donut-wrap">
              <div
                className="crm-donut"
                role="img"
                aria-label={`${formatNumber(stats.active)} مشتری فعال از ${formatNumber(stats.total)} مشتری`}
                style={{
                  background: `conic-gradient(var(--dash-green, #63846c) 0deg ${activeDegrees}deg, #e9dbd1 ${activeDegrees}deg 360deg)`,
                }}
              >
                <div className="crm-donut-center">
                  <strong>{formatNumber(stats.total)}</strong>
                  <span>کل مشتریان</span>
                </div>
              </div>

              <ul className="crm-legend">
                <li>
                  <span className="crm-legend-label">
                    <span
                      className="crm-legend-dot"
                      style={{ background: "var(--dash-green, #63846c)" }}
                    />
                    فعال
                  </span>
                  <strong>
                    {formatNumber(stats.active)} ·{" "}
                    {formatPercent(stats.active, stats.total)}
                  </strong>
                </li>
                <li>
                  <span className="crm-legend-label">
                    <span
                      className="crm-legend-dot"
                      style={{ background: "#e9dbd1" }}
                    />
                    غیرفعال
                  </span>
                  <strong>
                    {formatNumber(stats.inactive)} ·{" "}
                    {formatPercent(stats.inactive, stats.total)}
                  </strong>
                </li>
              </ul>
            </div>
          ) : (
            <EmptyState
              icon={UsersRound}
              title="هنوز مشتری‌ای ثبت نشده"
              description="پس از ثبت مشتریان، وضعیت آن‌ها اینجا نمایش داده می‌شود."
              compact
              action={
                <Link
                  to="/dashboard/customers?add=1"
                  className="crm-btn crm-btn-primary crm-btn-sm"
                >
                  <Plus size={16} aria-hidden="true" />
                  افزودن مشتری
                </Link>
              }
            />
          )}
        </article>
      </section>

      {/* Recent Data */}

      <section className="dashboard-bottom-grid">
        <article className="dashboard-panel customers-panel">
          <div className="panel-header">
            <div>
              <h2>مشتریان اخیر</h2>
              <p>آخرین مشتریان ثبت‌شده</p>
            </div>

            <Link to="/dashboard/customers" className="view-all">
              مشاهده همه
              <ArrowLeft size={16} aria-hidden="true" />
            </Link>
          </div>

          {recentCustomers.length > 0 ? (
            <div className="customers-table-wrapper">
              <table className="customers-table">
                <thead>
                  <tr>
                    <th scope="col">مشتری</th>
                    <th scope="col">شماره تماس</th>
                    <th scope="col">آخرین فعالیت</th>
                    <th scope="col">وضعیت</th>
                  </tr>
                </thead>

                <tbody>
                  {recentCustomers.map((customer) => {
                    const lastActivity = getLastActivity(customer, interactions);
                    const isActive = customer.status === "active";

                    return (
                      <tr key={customer.id}>
                        <td>
                          <div className="customer-info">
                            <span className="customer-avatar" aria-hidden="true">
                              {customer.name.trim().charAt(0)}
                            </span>
                            <div>
                              <strong>{customer.name}</strong>
                              <span>{customer.email || customer.phone}</span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className="crm-ltr" dir="ltr">
                            {customer.phone}
                          </span>
                        </td>

                        <td>
                          {lastActivity
                            ? formatShortDate(lastActivity)
                            : "—"}
                        </td>

                        <td>
                          <span
                            className={`customer-status ${
                              isActive ? "active" : "inactive"
                            }`}
                          >
                            <span aria-hidden="true" />
                            {isActive ? "فعال" : "غیرفعال"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="customers-empty">
              <EmptyState
                icon={UsersRound}
                title="مشتری‌ای برای نمایش وجود ندارد"
                description="مشتریان ثبت‌شده در این بخش نمایش داده می‌شوند."
                compact
                action={
                  <Link
                    to="/dashboard/customers?add=1"
                    className="crm-btn crm-btn-primary crm-btn-sm"
                  >
                    <Plus size={16} aria-hidden="true" />
                    افزودن اولین مشتری
                  </Link>
                }
              />
            </div>
          )}
        </article>

        <article className="dashboard-panel interactions-panel">
          <div className="panel-header">
            <div>
              <h2>تعاملات اخیر</h2>
              <p>آخرین ارتباطات با مشتریان</p>
            </div>
          </div>

          {recentInteractions.length > 0 ? (
            <>
              <div className="interaction-list">
                {recentInteractions.map((interaction) => {
                  const type = getInteractionType(interaction.type);
                  const Icon = type.icon;
                  const customer = customerById.get(interaction.customerId);

                  return (
                    <div className="interaction-item" key={interaction.id}>
                      <div className={`interaction-icon ${type.tone}`}>
                        <Icon size={18} aria-hidden="true" />
                      </div>

                      <div className="interaction-details">
                        <strong>
                          {type.label}
                          {customer ? ` با ${customer.name}` : ""}
                        </strong>

                        <span>
                          {interaction.note ||
                            (customer
                              ? "بدون توضیحات"
                              : "مشتری حذف شده است")}
                        </span>

                        <small>
                          <CalendarDays size={12} aria-hidden="true" />
                          {formatShortDate(interaction.date)}
                        </small>
                      </div>
                    </div>
                  );
                })}
              </div>

              <Link
                to="/dashboard/interactions"
                className="interaction-view-all"
              >
                مشاهده تمام تعاملات
                <ArrowLeft size={16} aria-hidden="true" />
              </Link>
            </>
          ) : (
            <div className="interactions-empty">
              <EmptyState
                icon={MessageSquareText}
                title="تعاملاتی ثبت نشده است"
                description={
                  hasCustomers
                    ? "تماس‌ها، پیام‌ها و جلسات ثبت‌شده اینجا نمایش داده می‌شوند."
                    : "پس از افزودن مشتری، می‌توانید تعاملات را ثبت کنید."
                }
                compact
                action={
                  hasCustomers ? (
                    <Link
                      to="/dashboard/interactions?add=1"
                      className="crm-btn crm-btn-primary crm-btn-sm"
                    >
                      <Plus size={16} aria-hidden="true" />
                      ثبت تعامل
                    </Link>
                  ) : (
                    <Link
                      to="/dashboard/customers?add=1"
                      className="crm-btn crm-btn-primary crm-btn-sm"
                    >
                      <Plus size={16} aria-hidden="true" />
                      افزودن مشتری
                    </Link>
                  )
                }
              />
            </div>
          )}
        </article>
      </section>
    </div>
  );
}
