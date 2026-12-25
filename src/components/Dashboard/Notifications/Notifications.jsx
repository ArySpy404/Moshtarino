import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  Check,
  CheckCheck,
  MessageSquareText,
  Trash2,
  UserPlus,
} from "lucide-react";
import "../../../styles/Dashboard/Pages.css";
import DashboardLayout from "../DashboardLayout";
import PageHeader from "../../ui/PageHeader";
import EmptyState from "../../ui/EmptyState";
import Pagination from "../../ui/Pagination";
import ConfirmDialog from "../../ui/ConfirmDialog";
import { useToast } from "../../ui/Toast";
import { useCrm } from "../../../data/CrmContext";
import { PAGE_SIZE } from "../../../data/constants";
import { formatDate, formatNumber } from "../../../utils/format";

const NOTIFICATION_META = {
  customer: { icon: UserPlus, tone: "tone-orange" },
  interaction: { icon: MessageSquareText, tone: "tone-green" },
};

export default function Notifications() {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    clearNotifications,
  } = useCrm();
  const showToast = useToast();

  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [confirmClear, setConfirmClear] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [pendingIds, setPendingIds] = useState(() => new Set());

  const setPending = (id, busy) => {
    setPendingIds((prev) => {
      const next = new Set(prev);
      if (busy) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const sorted = useMemo(
    () =>
      [...notifications].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [notifications],
  );

  const filtered = useMemo(
    () => (filter === "unread" ? sorted.filter((item) => !item.read) : sorted),
    [sorted, filter],
  );

  useEffect(() => {
    setPage(1);
  }, [filter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visible = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const hasNotifications = notifications.length > 0;

  const handleMarkRead = async (notificationId) => {
    if (pendingIds.has(notificationId)) return;

    setPending(notificationId, true);
    const result = await markNotificationRead(notificationId);
    setPending(notificationId, false);

    if (!result.ok) {
      showToast(result.error || "علامت‌گذاری اعلان ممکن نشد.", "error");
    }
  };

  const handleMarkAll = async () => {
    if (markingAll) return;

    setMarkingAll(true);
    const result = await markAllNotificationsRead();
    setMarkingAll(false);

    if (result.ok) {
      showToast("همه اعلان‌ها خوانده‌شده علامت‌گذاری شدند.");
    } else {
      showToast(result.error || "خواندن همه اعلان‌ها ممکن نشد.", "error");
    }
  };

  const handleDelete = async (item) => {
    if (pendingIds.has(item.id)) return;

    setPending(item.id, true);
    const result = await deleteNotification(item.id);
    setPending(item.id, false);

    if (result.ok) {
      showToast("اعلان حذف شد.");
    } else {
      showToast(result.error || "حذف اعلان ممکن نشد.", "error");
    }
  };

  const handleClearConfirm = async () => {
    if (clearing) return;

    setClearing(true);
    const result = await clearNotifications();
    setClearing(false);
    setConfirmClear(false);

    if (result.ok) {
      showToast("همه اعلان‌ها پاک شدند.");
    } else {
      showToast(result.error || "پاک کردن اعلان‌ها ممکن نشد.", "error");
    }
  };

  return (
    <DashboardLayout>
      <div className="crm-page">
        <PageHeader
          title="اعلان‌ها"
          description="رویدادهای ثبت‌شده در مشترینو، مثل افزودن مشتری و ثبت تعامل"
          breadcrumb={[{ label: "اعلان‌ها" }]}
          actions={
            <>
              <button
                type="button"
                className="crm-btn crm-btn-outline"
                onClick={handleMarkAll}
                disabled={unreadCount === 0 || markingAll}
              >
                <CheckCheck size={17} aria-hidden="true" />
                {markingAll ? "در حال انجام..." : "خواندن همه"}
              </button>

              <button
                type="button"
                className="crm-btn crm-btn-ghost"
                onClick={() => setConfirmClear(true)}
                disabled={!hasNotifications}
              >
                <Trash2 size={16} aria-hidden="true" />
                پاک کردن همه
              </button>
            </>
          }
        />

        <section className="crm-card">
          <div className="crm-card-header">
            <div>
              <h2>صندوق اعلان‌ها</h2>
              <p>
                {hasNotifications
                  ? `${formatNumber(notifications.length)} اعلان، ${formatNumber(
                      unreadCount,
                    )} خوانده‌نشده`
                  : "هنوز اعلانی ثبت نشده است"}
              </p>
            </div>

            {hasNotifications && (
              <div
                className="crm-segmented"
                role="group"
                aria-label="فیلتر اعلان‌ها"
              >
                <button
                  type="button"
                  className={filter === "all" ? "active" : ""}
                  aria-pressed={filter === "all"}
                  onClick={() => setFilter("all")}
                >
                  همه
                </button>
                <button
                  type="button"
                  className={filter === "unread" ? "active" : ""}
                  aria-pressed={filter === "unread"}
                  onClick={() => setFilter("unread")}
                >
                  خوانده‌نشده‌ها
                </button>
              </div>
            )}
          </div>

          {!hasNotifications && (
            <EmptyState
              icon={Bell}
              title="هنوز اعلانی ندارید"
              description="اعلان‌های مربوط به ثبت مشتری جدید و ثبت تعامل، به‌صورت خودکار در این بخش نمایش داده می‌شوند."
            />
          )}

          {hasNotifications && filtered.length === 0 && (
            <EmptyState
              icon={CheckCheck}
              title="اعلان خوانده‌نشده‌ای ندارید"
              description="همه اعلان‌های شما مطالعه شده‌اند."
              action={
                <button
                  type="button"
                  className="crm-btn crm-btn-outline"
                  onClick={() => setFilter("all")}
                >
                  مشاهده همه اعلان‌ها
                </button>
              }
            />
          )}

          {visible.length > 0 && (
            <ul className="notification-list">
              {visible.map((item) => {
                const meta = NOTIFICATION_META[item.type] ?? {
                  icon: Bell,
                  tone: "",
                };
                const Icon = meta.icon;

                return (
                  <li
                    key={item.id}
                    className={`notification-item ${
                      item.read ? "" : "unread"
                    }`.trim()}
                  >
                    <div
                      className={`crm-list-icon ${meta.tone}`.trim()}
                      aria-hidden="true"
                    >
                      <Icon size={18} />
                    </div>

                    <div className="crm-list-body">
                      <strong>
                        {item.title}
                        {!item.read && (
                          <>
                            <span
                              className="notification-unread-dot"
                              aria-hidden="true"
                            />
                            <span className="sr-only">خوانده‌نشده</span>
                          </>
                        )}
                      </strong>

                      {item.description && <p>{item.description}</p>}

                      <div className="crm-list-meta">
                        <span>{formatDate(item.createdAt)}</span>

                        {item.href && (
                          <Link
                            to={item.href}
                            className="crm-link"
                            onClick={() => handleMarkRead(item.id)}
                          >
                            مشاهده
                          </Link>
                        )}
                      </div>
                    </div>

                    <div className="crm-list-aside">
                      {!item.read && (
                        <button
                          type="button"
                          className="crm-icon-btn"
                          title="علامت‌گذاری به‌عنوان خوانده‌شده"
                          aria-label={`خواندن اعلان: ${item.title}`}
                          onClick={() => handleMarkRead(item.id)}
                          disabled={pendingIds.has(item.id)}
                        >
                          <Check size={16} aria-hidden="true" />
                        </button>
                      )}

                      <button
                        type="button"
                        className="crm-icon-btn danger"
                        title="حذف اعلان"
                        aria-label={`حذف اعلان: ${item.title}`}
                        onClick={() => handleDelete(item)}
                        disabled={pendingIds.has(item.id)}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {filtered.length > 0 && (
            <Pagination
              page={safePage}
              pageCount={pageCount}
              onPageChange={setPage}
              total={filtered.length}
              pageSize={PAGE_SIZE}
              itemLabel="اعلان"
            />
          )}
        </section>
      </div>

      {confirmClear && (
        <ConfirmDialog
          title="پاک کردن همه اعلان‌ها"
          confirmLabel="پاک کردن همه"
          message="همه اعلان‌ها (خوانده‌شده و خوانده‌نشده) حذف می‌شوند. اطلاعات مشتریان و تعاملات حذف نمی‌شود. این عملیات قابل بازگشت نیست."
          onConfirm={handleClearConfirm}
          onCancel={() => setConfirmClear(false)}
          loading={clearing}
        />
      )}
    </DashboardLayout>
  );
}
