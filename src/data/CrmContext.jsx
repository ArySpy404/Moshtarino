import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as customersApi from "../api/customers";
import * as interactionsApi from "../api/interactions";
import * as notificationsApi from "../api/notifications";
import * as settingsApi from "../api/settings";
import { getApiErrorMessage } from "../api/errors";
import { useAuth } from "./AuthContext";

const CrmContext = createContext(null);

const DEFAULT_SETTINGS = {
  ownerName: "",
  businessName: "",
  email: "",
  phone: "",
  notifyOnCustomer: true,
  notifyOnInteraction: true,
};

function createEmptyState(settings = DEFAULT_SETTINGS) {
  return {
    customers: [],
    interactions: [],
    notifications: [],
    settings: { ...DEFAULT_SETTINGS, ...settings },
  };
}

function failure(err, fallback) {
  return {
    ok: false,
    error: getApiErrorMessage(err, fallback),
    status: err?.status ?? 0,
    errors: err?.errors ?? [],
  };
}

async function fetchAllPages(fetcher, key) {
  let page = 1;
  let totalPages = 1;
  const items = [];

  do {
    const data = await fetcher({ page, limit: 100 });
    const batch = Array.isArray(data?.[key]) ? data[key] : [];

    items.push(...batch);

    if (batch.length === 0) break;

    totalPages = data?.pagination?.totalPages ?? page;
    page += 1;
  } while (page <= totalPages);

  return items;
}

export function CrmProvider({ children }) {
  const { user, updateUserSettings } = useAuth();
  const userId = user?.id ?? null;
  const userIdRef = useRef(userId);

  const [state, setState] = useState(createEmptyState);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [loadedUserId, setLoadedUserId] = useState(null);
  const [version, setVersion] = useState(0);
  const requestRef = useRef(0);

  const loadData = useCallback(async () => {
    if (!userId) return;

    const requestId = requestRef.current + 1;
    requestRef.current = requestId;
    setLoading(true);
    setLoadError("");

    try {
      const [customers, interactions, notifications, settings] =
        await Promise.all([
          fetchAllPages(customersApi.listCustomers, "customers"),
          fetchAllPages(interactionsApi.listInteractions, "interactions"),
          fetchAllPages(notificationsApi.listNotifications, "notifications"),
          settingsApi.getSettings(),
        ]);

      if (requestRef.current !== requestId) return;

      setState({
        customers,
        interactions,
        notifications,
        settings: { ...DEFAULT_SETTINGS, ...settings },
      });
      setLoadedUserId(userId);
    } catch (err) {
      if (requestRef.current !== requestId) return;

      if (err?.status !== 401) {
        setLoadError(getApiErrorMessage(err, "بارگذاری اطلاعات ممکن نشد."));
      }

      setLoadedUserId(userId);
    } finally {
      if (requestRef.current === requestId) {
        setLoading(false);
      }
    }
  }, [userId]);

  useEffect(() => {
    userIdRef.current = userId;

    if (!userId) {
      requestRef.current += 1;
      setState(createEmptyState());
      setLoading(false);
      setLoadError("");
      setLoadedUserId(null);
      setVersion(0);
      return;
    }

    loadData();
  }, [userId, loadData]);

  const refreshNotificationsQuietly = useCallback(async () => {
    const activeUserId = userIdRef.current;
    if (!activeUserId) return;

    try {
      const notifications = await fetchAllPages(
        notificationsApi.listNotifications,
        "notifications",
      );

      if (userIdRef.current !== activeUserId) return;

      setState((prev) => ({ ...prev, notifications }));
    } catch {
      // The mutation already succeeded; the next full refresh syncs notifications.
    }
  }, []);

  const addCustomer = useCallback(
    async (input) => {
      try {
        const customer = await customersApi.createCustomer({
          name: input.name,
          phone: input.phone,
          email: input.email ?? "",
          status: input.status === "inactive" ? "inactive" : "active",
        });

        setState((prev) => ({
          ...prev,
          customers: [customer, ...prev.customers],
        }));
        setVersion((value) => value + 1);
        await refreshNotificationsQuietly();

        return { ok: true, customer };
      } catch (err) {
        return failure(err, "ثبت مشتری ممکن نشد.");
      }
    },
    [refreshNotificationsQuietly],
  );

  const updateCustomer = useCallback(async (customerId, input) => {
    try {
      const customer = await customersApi.updateCustomer(customerId, {
        name: input.name,
        phone: input.phone,
        email: input.email ?? "",
        status: input.status === "inactive" ? "inactive" : "active",
      });

      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((item) =>
          item.id === customerId ? customer : item,
        ),
      }));
      setVersion((value) => value + 1);

      return { ok: true, customer };
    } catch (err) {
      return failure(err, "ویرایش مشتری ممکن نشد.");
    }
  }, []);

  const deleteCustomer = useCallback(async (customerId) => {
    try {
      await customersApi.deleteCustomer(customerId);

      setState((prev) => ({
        ...prev,
        customers: prev.customers.filter((item) => item.id !== customerId),
        interactions: prev.interactions.filter(
          (item) => item.customerId !== customerId,
        ),
        notifications: prev.notifications.filter(
          (item) => item.customerId !== customerId,
        ),
      }));
      setVersion((value) => value + 1);

      return { ok: true };
    } catch (err) {
      return failure(err, "حذف مشتری ممکن نشد.");
    }
  }, []);

  const addInteraction = useCallback(
    async (input) => {
      try {
        const interaction = await interactionsApi.createInteraction({
          customerId: input.customerId,
          type: input.type,
          note: input.note ?? "",
          date: input.date,
        });

        setState((prev) => ({
          ...prev,
          interactions: [interaction, ...prev.interactions],
        }));
        setVersion((value) => value + 1);
        await refreshNotificationsQuietly();

        return { ok: true, interaction };
      } catch (err) {
        return failure(err, "ثبت تعامل ممکن نشد.");
      }
    },
    [refreshNotificationsQuietly],
  );

  const deleteInteraction = useCallback(async (interactionId) => {
    try {
      await interactionsApi.deleteInteraction(interactionId);

      setState((prev) => ({
        ...prev,
        interactions: prev.interactions.filter(
          (item) => item.id !== interactionId,
        ),
      }));
      setVersion((value) => value + 1);

      return { ok: true };
    } catch (err) {
      return failure(err, "حذف تعامل ممکن نشد.");
    }
  }, []);

  const markNotificationRead = useCallback(async (notificationId) => {
    try {
      const notification =
        await notificationsApi.markNotificationRead(notificationId);

      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((item) =>
          item.id === notificationId ? notification : item,
        ),
      }));

      return { ok: true };
    } catch (err) {
      return failure(err, "علامت‌گذاری اعلان ممکن نشد.");
    }
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    try {
      await notificationsApi.markAllNotificationsRead();

      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((item) =>
          item.read ? item : { ...item, read: true },
        ),
      }));

      return { ok: true };
    } catch (err) {
      return failure(err, "خواندن همه اعلان‌ها ممکن نشد.");
    }
  }, []);

  const deleteNotification = useCallback(async (notificationId) => {
    try {
      await notificationsApi.deleteNotification(notificationId);

      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.filter(
          (item) => item.id !== notificationId,
        ),
      }));

      return { ok: true };
    } catch (err) {
      return failure(err, "حذف اعلان ممکن نشد.");
    }
  }, []);

  const clearNotifications = useCallback(async () => {
    try {
      await notificationsApi.clearNotifications();

      setState((prev) => ({ ...prev, notifications: [] }));

      return { ok: true };
    } catch (err) {
      return failure(err, "پاک کردن اعلان‌ها ممکن نشد.");
    }
  }, []);

  const updateSettings = useCallback(
    async (input) => {
      try {
        const settings = await settingsApi.updateSettings({
          ownerName: input.ownerName ?? "",
          businessName: input.businessName ?? "",
          email: input.email ?? "",
          phone: input.phone ?? "",
          notifyOnCustomer: Boolean(input.notifyOnCustomer),
          notifyOnInteraction: Boolean(input.notifyOnInteraction),
        });

        setState((prev) => ({ ...prev, settings }));
        updateUserSettings(settings);
        setVersion((value) => value + 1);

        return { ok: true, settings };
      } catch (err) {
        return failure(err, "ذخیره تنظیمات ممکن نشد.");
      }
    },
    [updateUserSettings],
  );

  const clearAllData = useCallback(async () => {
    try {
      const result = await settingsApi.clearAllData();
      const settings = { ...DEFAULT_SETTINGS, ...result.settings };

      setState({
        customers: [],
        interactions: [],
        notifications: [],
        settings,
      });
      updateUserSettings(settings);
      setVersion((value) => value + 1);

      return { ok: true, settings };
    } catch (err) {
      return failure(err, "پاک کردن داده‌ها ممکن نشد.");
    }
  }, [updateUserSettings]);

  const unreadCount = useMemo(
    () => state.notifications.filter((item) => !item.read).length,
    [state.notifications],
  );

  const isLoading =
    Boolean(userId) && (loading || loadedUserId !== userId);

  const value = useMemo(
    () => ({
      state,
      customers: state.customers,
      interactions: state.interactions,
      notifications: state.notifications,
      settings: state.settings,
      unreadCount,
      loading: isLoading,
      loadError,
      refresh: loadData,
      dataVersion: version,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      addInteraction,
      deleteInteraction,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      clearNotifications,
      updateSettings,
      clearAllData,
    }),
    [
      state,
      unreadCount,
      isLoading,
      loadError,
      loadData,
      version,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      addInteraction,
      deleteInteraction,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      clearNotifications,
      updateSettings,
      clearAllData,
    ],
  );

  return <CrmContext.Provider value={value}>{children}</CrmContext.Provider>;
}

export function useCrm() {
  const context = useContext(CrmContext);

  if (!context) {
    throw new Error("useCrm must be used inside CrmProvider");
  }

  return context;
}
