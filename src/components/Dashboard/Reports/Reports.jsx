import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChartNoAxesCombined,
  MessageSquareText,
  Plus,
  TrendingUp,
  UserCheck,
  UserPlus,
  UsersRound,
} from "lucide-react";
import "../../../styles/Dashboard/Pages.css";
import DashboardLayout from "../DashboardLayout";
import PageHeader from "../../ui/PageHeader";
import EmptyState from "../../ui/EmptyState";
import { useCrm } from "../../../data/CrmContext";
import { DATE_RANGES, getInteractionType } from "../../../data/constants";
import { formatMonth, formatNumber, formatPercent } from "../../../utils/format";
import { getReport } from "../../../api/reports";
import { getApiErrorMessage } from "../../../api/errors";

const faDayFormatter = new Intl.DateTimeFormat("fa-IR", {
  day: "numeric",
  month: "short",
});

function formatSeriesLabel(key) {
  if (!key) return "";

  if (key.length === 10) {
    const [year, month, day] = key.split("-").map(Number);
    return faDayFormatter.format(new Date(year, month - 1, day));
  }

  const [year, month] = key.split("-").map(Number);
  return formatMonth(new Date(year, month - 1, 1));
}

function BarChart({ series, ariaLabel }) {
  const max = Math.max(...series.map((item) => item.count), 1);

  return (
    <div className="crm-chart">
      <div
        className="crm-bars"
        role="img"
        aria-label={ariaLabel}
        style={
          series.length > 8 ? { minWidth: `${series.length * 46}px` } : undefined
        }
      >
        {series.map((item) => (
          <div className="crm-bar-col" key={item.key}>
            <span className="crm-bar-value">{formatNumber(item.count)}</span>

            <div className="crm-bar-track">
              <div
                className={`crm-bar ${item.count === 0 ? "is-zero" : ""}`.trim()}
                style={{
                  height: `${Math.max(
                    (item.count / max) * 100,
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
  );
}

export default function Reports() {
  const { dataVersion } = useCrm();
  const [range, setRange] = useState("30");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError("");
    setReport(null);

    getReport(range)
      .then((data) => {
        if (cancelled) return;
        setReport(data);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setLoading(false);

        if (err?.status === 401) return;

        setError(getApiErrorMessage(err, "بارگذاری گزارش ممکن نشد."));
      });

    return () => {
      cancelled = true;
    };
  }, [range, dataVersion, reloadToken]);

  const rangeConfig =
    DATE_RANGES.find((item) => item.value === range) ?? DATE_RANGES[1];

  const kpisData = report?.kpis ?? {
    totalCustomers: 0,
    activeCustomers: 0,
    inactiveCustomers: 0,
    newCustomersLast30Days: 0,
    totalInteractions: 0,
    rangeCustomers: 0,
    rangeInteractions: 0,
  };

  const stats = {
    total: kpisData.totalCustomers,
    active: kpisData.activeCustomers,
    inactive: kpisData.inactiveCustomers,
    new: kpisData.newCustomersLast30Days,
  };

  const hasCustomers = stats.total > 0;
  const hasInteractions = kpisData.totalInteractions > 0;

  const rangeCustomerCount = kpisData.rangeCustomers;
  const rangeInteractionCount = kpisData.rangeInteractions;

  const customerSeries = useMemo(
    () =>
      (report?.customerSeries ?? []).map((item) => ({
        ...item,
        label: formatSeriesLabel(item.key),
      })),
    [report],
  );

  const interactionSeries = useMemo(
    () =>
      (report?.interactionSeries ?? []).map((item) => ({
        ...item,
        label: formatSeriesLabel(item.key),
      })),
    [report],
  );

  const typeBreakdown = useMemo(
    () =>
      (report?.typeBreakdown ?? []).map((item) => ({
        ...getInteractionType(item.type),
        count: item.count,
      })),
    [report],
  );

  const topCustomers = report?.topCustomers ?? [];

  const activeDegrees = stats.total
    ? Math.round((stats.active / stats.total) * 360)
    : 0;

  const hasRangeCustomers = rangeCustomerCount > 0;
  const hasRangeInteractions = rangeInteractionCount > 0;

  const kpis = [
    {
      key: "rangeCustomers",
      title: "مشتریان ثبت‌شده در بازه",
      icon: UserPlus,
      tone: "",
      value: hasCustomers ? formatNumber(rangeCustomerCount) : "—",
      note: hasCustomers
        ? rangeConfig.label
        : "هنوز مشتری‌ای ثبت نشده است",
    },
    {
      key: "rangeInteractions",
      title: "تعاملات در بازه",
      icon: MessageSquareText,
      tone: "tone-blue",
      value: hasInteractions ? formatNumber(rangeInteractionCount) : "—",
      note: hasInteractions
        ? rangeConfig.label
        : "هنوز تعاملی ثبت نشده است",
    },
    {
      key: "totalCustomers",
      title: "کل مشتریان",
      icon: UsersRound,
      tone: "tone-green",
      value: hasCustomers ? formatNumber(stats.total) : "—",
      note: hasCustomers
        ? `${formatNumber(stats.new)} مشتری جدید در ۳۰ روز اخیر`
        : "هنوز مشتری‌ای ثبت نشده است",
    },
    {
      key: "activeRate",
      title: "نرخ مشتریان فعال",
      icon: UserCheck,
      tone: "tone-orange",
      value: hasCustomers
        ? formatPercent(stats.active, stats.total)
        : "—",
      note: hasCustomers
        ? `${formatNumber(stats.active)} فعال از ${formatNumber(stats.total)} مشتری`
        : "هنوز مشتری‌ای ثبت نشده است",
    },
  ];

  return (
    <DashboardLayout>
      <div className="crm-page">
        <PageHeader
          title="گزارش‌ها و تحلیل‌ها"
          description="تحلیل داده‌های واقعی مشتریان و تعاملات ثبت‌شده"
          breadcrumb={[{ label: "گزارش‌ها" }]}
          actions={
            <div
              className="crm-segmented"
              role="group"
              aria-label="بازه زمانی گزارش"
            >
              {DATE_RANGES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={range === item.value ? "active" : ""}
                  aria-pressed={range === item.value}
                  onClick={() => setRange(item.value)}
                  disabled={loading}
                >
                  {item.label}
                </button>
              ))}
            </div>
          }
        />

        {loading && (
          <div className="crm-notice crm-notice-info" role="status">
            در حال بارگذاری گزارش...
          </div>
        )}

        {!loading && error && (
          <div className="crm-section">
            <div className="crm-notice crm-notice-error" role="alert">
              <span>{error}</span>
            </div>
            <div className="crm-modal-footer">
              <button
                type="button"
                className="crm-btn crm-btn-primary"
                onClick={() => setReloadToken((value) => value + 1)}
              >
                تلاش دوباره
              </button>
            </div>
          </div>
        )}

        {!loading && !error && report && (
          <>
            {!hasCustomers && !hasInteractions && (
              <div className="crm-notice crm-notice-info report-empty-note">
                <ChartNoAxesCombined size={17} aria-hidden="true" />
                <span>
                  هنوز هیچ داده‌ای برای تحلیل وجود ندارد. پس از ثبت مشتری و
                  تعامل، گزارش‌های این صفحه به‌صورت خودکار بر اساس اطلاعات واقعی
                  شما ساخته می‌شوند.
                </span>
              </div>
            )}

            <section className="crm-stats-grid" aria-label="شاخص‌های کلیدی">
              {kpis.map((item) => {
                const Icon = item.icon;

                return (
                  <article className="crm-stat-card" key={item.key}>
                    <div className={`crm-stat-icon ${item.tone}`.trim()}>
                      <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                    </div>

                    <div className="crm-stat-info">
                      <span>{item.title}</span>
                      <strong>{item.value}</strong>
                      <small>{item.note}</small>
                    </div>
                  </article>
                );
              })}
            </section>

            <section className="crm-grid-main-side crm-section">
              <article className="crm-card">
                <div className="crm-card-header">
                  <div>
                    <h2>روند ثبت مشتریان</h2>
                    <p>
                      {rangeConfig.days && rangeConfig.days <= 7
                        ? "تعداد مشتریان ثبت‌شده در هر روز"
                        : range === "all"
                          ? "تعداد مشتریان ثبت‌شده در هر ماه از ابتدا تاکنون"
                          : "تعداد مشتریان ثبت‌شده در هر ماه"}
                    </p>
                  </div>
                </div>

                {hasCustomers ? (
                  <>
                    <BarChart
                      series={customerSeries}
                      ariaLabel={`نمودار ثبت مشتریان - ${rangeConfig.label}`}
                    />

                    {!hasRangeCustomers && (
                      <p className="crm-chart-caption">
                        در {rangeConfig.label} مشتری جدیدی ثبت نشده است؛ برای
                        دیدن داده‌های بیشتر بازه را تغییر دهید.
                      </p>
                    )}
                  </>
                ) : (
                  <EmptyState
                    icon={ChartNoAxesCombined}
                    title="داده‌ای برای نمایش نیست"
                    description="با ثبت اولین مشتری، روند رشد این بخش نمایش داده می‌شود."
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

              <article className="crm-card">
                <div className="crm-card-header">
                  <div>
                    <h2>وضعیت مشتریان</h2>
                    <p>ترکیب فعلی مشتریان بر اساس وضعیت</p>
                  </div>
                </div>

                {hasCustomers ? (
                  <div className="crm-donut-wrap">
                    <div
                      className="crm-donut"
                      role="img"
                      aria-label={`${formatNumber(stats.active)} مشتری فعال از ${formatNumber(stats.total)} مشتری`}
                      style={{
                        background: `conic-gradient(#9c5a42 0deg ${activeDegrees}deg, #eadcd2 ${activeDegrees}deg 360deg)`,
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
                            style={{ background: "#9c5a42" }}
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
                            style={{ background: "#eadcd2" }}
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
                    description="پس از ثبت مشتریان، ترکیب وضعیت آن‌ها اینجا نمایش داده می‌شود."
                    compact
                  />
                )}
              </article>
            </section>

            <section className="crm-grid-2 crm-section">
              <article className="crm-card">
                <div className="crm-card-header">
                  <div>
                    <h2>فعالیت تعاملات</h2>
                    <p>
                      {rangeConfig.days && rangeConfig.days <= 7
                        ? "تعاملات ثبت‌شده در هر روز"
                        : range === "all"
                          ? "تعاملات ثبت‌شده در هر ماه از ابتدا تاکنون"
                          : "تعاملات ثبت‌شده در هر ماه"}
                    </p>
                  </div>
                </div>

                {hasInteractions ? (
                  <>
                    <BarChart
                      series={interactionSeries}
                      ariaLabel={`نمودار فعالیت تعاملات - ${rangeConfig.label}`}
                    />

                    {!hasRangeInteractions && (
                      <p className="crm-chart-caption">
                        در {rangeConfig.label} تعاملی ثبت نشده است.
                      </p>
                    )}
                  </>
                ) : (
                  <EmptyState
                    icon={MessageSquareText}
                    title="تعاملی ثبت نشده است"
                    description="پس از ثبت تماس، پیام یا جلسه، فعالیت تعاملات اینجا نمایش داده می‌شود."
                    compact
                  />
                )}
              </article>

              <article className="crm-card">
                <div className="crm-card-header">
                  <div>
                    <h2>ترکیب انواع تعامل</h2>
                    <p>{rangeConfig.label}</p>
                  </div>

                  {hasInteractions && (
                    <span className="report-total-pill">
                      {formatNumber(rangeInteractionCount)} تعامل
                    </span>
                  )}
                </div>

                {hasRangeInteractions ? (
                  <div className="report-type-list">
                    {typeBreakdown.map((type) => {
                      const Icon = type.icon;
                      const percent = Math.round(
                        (type.count / rangeInteractionCount) * 100,
                      );

                      return (
                        <div className="report-type-row" key={type.value}>
                          <div className="report-type-head">
                            <span className={`crm-badge type-${type.value}`}>
                              <Icon size={13} aria-hidden="true" />
                              {type.label}
                            </span>

                            <strong>
                              {formatNumber(type.count)}{" "}
                              <small>
                                (
                                {formatPercent(
                                  type.count,
                                  rangeInteractionCount,
                                )}
                                )
                              </small>
                            </strong>
                          </div>

                          <div className="report-progress" aria-hidden="true">
                            <span
                              className={`report-progress-bar tone-${type.tone}`}
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState
                    icon={MessageSquareText}
                    title="تعاملی در این بازه نیست"
                    description={
                      hasInteractions
                        ? "برای مشاهده تعاملات، بازه زمانی دیگری انتخاب کنید یا تعامل جدیدی ثبت کنید."
                        : "پس از ثبت اولین تعامل، ترکیب انواع آن اینجا نمایش داده می‌شود."
                    }
                    compact
                  />
                )}
              </article>
            </section>

            <section className="crm-card crm-section">
              <div className="crm-card-header">
                <div>
                  <h2>مشتریان با بیشترین تعامل</h2>
                  <p>بر اساس تعداد تعاملات ثبت‌شده در {rangeConfig.label}</p>
                </div>

                <Link to="/dashboard/customers" className="crm-link">
                  مشاهده همه مشتریان
                </Link>
              </div>

              {topCustomers.length > 0 ? (
                <ol className="report-rank-list">
                  {topCustomers.map((item, index) => (
                    <li className="report-rank-item" key={item.customer.id}>
                      <span className="report-rank-number">
                        {formatNumber(index + 1)}
                      </span>

                      <div className="crm-list-body">
                        <strong>{item.customer.name}</strong>
                        <div className="crm-list-meta">
                          <span>
                            {item.customer.status === "active"
                              ? "فعال"
                              : "غیرفعال"}
                          </span>
                        </div>
                      </div>

                      <span className="crm-badge tone-primary">
                        <TrendingUp size={13} aria-hidden="true" />
                        {formatNumber(item.count)} تعامل
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <EmptyState
                  icon={UsersRound}
                  title="مشتری با تعامل ثبت‌شده وجود ندارد"
                  description={
                    hasInteractions
                      ? "در بازه انتخاب‌شده تعاملی ثبت نشده است؛ بازه را تغییر دهید."
                      : "پس از ثبت تعامل برای مشتریان، رتبه‌بندی این بخش نمایش داده می‌شود."
                  }
                  compact
                />
              )}
            </section>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
