import { useEffect, useState } from "react";
import { Database, Info, Trash2 } from "lucide-react";
import "../../../styles/Dashboard/Pages.css";
import DashboardLayout from "../DashboardLayout";
import PageHeader from "../../ui/PageHeader";
import ConfirmDialog from "../../ui/ConfirmDialog";
import { useToast } from "../../ui/Toast";
import { useCrm } from "../../../data/CrmContext";
import { formatNumber } from "../../../utils/format";

export default function Settings() {
  const {
    settings,
    customers,
    interactions,
    notifications,
    updateSettings,
    clearAllData,
  } = useCrm();
  const showToast = useToast();

  const [form, setForm] = useState({ ...settings });
  const [error, setError] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const [saving, setSaving] = useState(false);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    setForm({ ...settings });
  }, [settings]);

  const hasAnyData =
    customers.length > 0 || interactions.length > 0 || notifications.length > 0;

  const handleChange = (event) => {
    const { name, type, checked, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    setError("");
    setSaving(true);
    const result = await updateSettings(form);
    setSaving(false);

    if (!result.ok) {
      setError(result.error || "ذخیره تنظیمات ممکن نشد.");
      return;
    }

    showToast("تنظیمات با موفقیت ذخیره شد.");
  };

  const handleClearConfirm = async () => {
    if (clearing) return;

    setClearing(true);
    const result = await clearAllData();
    setClearing(false);
    setConfirmClear(false);

    if (!result.ok) {
      showToast(result.error || "پاک کردن داده‌ها ممکن نشد.", "error");
      return;
    }

    setError("");
    showToast("همه داده‌ها از حساب کاربری حذف شدند.");
  };

  return (
    <DashboardLayout>
      <div className="crm-page">
        <PageHeader
          title="تنظیمات"
          description="اطلاعات حساب، اعلان‌ها و مدیریت داده‌های فعلی"
          breadcrumb={[{ label: "تنظیمات" }]}
        />

        <form className="settings-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="crm-notice crm-notice-error" role="alert">
              {error}
            </div>
          )}

          <div className="settings-grid">
            <section className="crm-card">
              <div className="crm-card-header">
                <div>
                  <h2>اطلاعات حساب و کسب‌وکار</h2>
                  <p>
                    این اطلاعات در نوار بالای داشبورد و پیام خوش‌آمدگویی نمایش
                    داده می‌شود.
                  </p>
                </div>
              </div>

              <div className="crm-form-stack">
                <div className="crm-field">
                  <label htmlFor="settings-owner-name">نام مدیر</label>
                  <input
                    id="settings-owner-name"
                    name="ownerName"
                    type="text"
                    value={form.ownerName}
                    onChange={handleChange}
                    placeholder="مثلاً علی رضایی"
                    autoComplete="name"
                    maxLength={60}
                  />
                </div>

                <div className="crm-field">
                  <label htmlFor="settings-business-name">نام کسب‌وکار</label>
                  <input
                    id="settings-business-name"
                    name="businessName"
                    type="text"
                    value={form.businessName}
                    onChange={handleChange}
                    placeholder="مثلاً فروشگاه رضایی"
                    maxLength={80}
                  />
                </div>

                <div className="crm-form-grid">
                  <div className="crm-field">
                    <label htmlFor="settings-email">ایمیل</label>
                    <input
                      id="settings-email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="example@email.com"
                      autoComplete="email"
                    />
                  </div>

                  <div className="crm-field">
                    <label htmlFor="settings-phone">شماره تماس</label>
                    <input
                      id="settings-phone"
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                      autoComplete="tel"
                      inputMode="tel"
                    />
                  </div>
                </div>
              </div>
            </section>

            <section className="crm-card">
              <div className="crm-card-header">
                <div>
                  <h2>اعلان‌ها</h2>
                  <p>انتخاب کنید چه رویدادهایی در صندوق اعلان‌ها ثبت شوند.</p>
                </div>
              </div>

              <div className="settings-checks">
                <label className="settings-check" htmlFor="notify-customer">
                  <input
                    id="notify-customer"
                    name="notifyOnCustomer"
                    type="checkbox"
                    className="crm-checkbox"
                    checked={form.notifyOnCustomer}
                    onChange={handleChange}
                  />
                  <span>
                    <strong>اعلان ثبت مشتری جدید</strong>
                    <small>
                      هنگام افزودن مشتری، یک اعلان در صندوق اعلان‌ها ساخته
                      می‌شود.
                    </small>
                  </span>
                </label>

                <label className="settings-check" htmlFor="notify-interaction">
                  <input
                    id="notify-interaction"
                    name="notifyOnInteraction"
                    type="checkbox"
                    className="crm-checkbox"
                    checked={form.notifyOnInteraction}
                    onChange={handleChange}
                  />
                  <span>
                    <strong>اعلان ثبت تعامل جدید</strong>
                    <small>
                      هنگام ثبت تماس، جلسه، پیام یا ایمیل، یک اعلان در صندوق
                      اعلان‌ها ساخته می‌شود.
                    </small>
                  </span>
                </label>

                <p className="crm-field-hint">
                  غیرفعال کردن این گزینه‌ها فقط ساخت اعلان‌های جدید را متوقف
                  می‌کند و اعلان‌های قبلی را حذف نمی‌کند.
                </p>
              </div>
            </section>
          </div>

          <div className="settings-save-bar">
            <span className="crm-field-hint">
              این تنظیمات در حساب کاربری شما ذخیره می‌شود و در دستگاه‌های دیگر
              نیز در دسترس است.
            </span>

            <button
              type="submit"
              className="crm-btn crm-btn-primary"
              disabled={saving}
            >
              {saving ? "در حال ذخیره..." : "ذخیره تنظیمات"}
            </button>
          </div>
        </form>

        <section className="crm-card crm-section">
          <div className="crm-card-header">
            <div>
              <h2>مدیریت داده‌ها</h2>
              <p>وضعیت داده‌های فعلی و پاک‌سازی آن‌ها</p>
            </div>
          </div>

          <div className="crm-notice crm-notice-info">
            <Info size={17} aria-hidden="true" />
            <span>
              اطلاعات مشتریان، تعاملات و اعلان‌ها در پایگاه‌داده سرور نگه‌داری
              می‌شود و با ورود به حساب کاربری از هر دستگاهی در دسترس است.
            </span>
          </div>

          <div className="settings-counts" aria-label="خلاصه داده‌های فعلی">
            <div className="settings-count">
              <span>مشتریان</span>
              <strong>{formatNumber(customers.length)}</strong>
            </div>
            <div className="settings-count">
              <span>تعاملات</span>
              <strong>{formatNumber(interactions.length)}</strong>
            </div>
            <div className="settings-count">
              <span>اعلان‌ها</span>
              <strong>{formatNumber(notifications.length)}</strong>
            </div>
          </div>

          <div className="settings-data-actions">
            <button
              type="button"
              className="crm-btn crm-btn-danger"
              onClick={() => setConfirmClear(true)}
              disabled={!hasAnyData || clearing}
            >
              <Trash2 size={16} aria-hidden="true" />
              پاک کردن همه داده‌ها
            </button>
          </div>

          {!hasAnyData && (
            <p className="crm-field-hint settings-empty-hint">
              <Database size={14} aria-hidden="true" />
              در حال حاضر داده‌ای ذخیره نشده است.
            </p>
          )}
        </section>
      </div>

      {confirmClear && (
        <ConfirmDialog
          title="پاک کردن همه داده‌ها"
          confirmLabel="پاک کردن همه داده‌ها"
          message="تمام مشتریان، تعاملات و اعلان‌های حساب شما از پایگاه‌داده حذف می‌شوند و تنظیمات به حالت پیش‌فرض بازمی‌گردد. این عملیات قابل بازگشت نیست."
          onConfirm={handleClearConfirm}
          onCancel={() => setConfirmClear(false)}
          loading={clearing}
        />
      )}
    </DashboardLayout>
  );
}
