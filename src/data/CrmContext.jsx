import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  validateCustomer,
  validateInteraction,
  validateSettings,
} from "./validation";

const CrmContext = createContext(null);

const DEFAULT_SETTINGS = {
  ownerName: "",
  businessName: "",
  email: "",
  phone: "",
  notifyOnCustomer: true,
  notifyOnInteraction: true,
};

function createEmptyState() {
  return {
    customers: [],
    interactions: [],
    notifications: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function CrmProvider({ children }) {
  const [state, setState] = useState(createEmptyState);
  const stateRef = useRef(state);

  const apply = useCallback((next) => {
    stateRef.current = next;
    setState(next);
  }, []);

  const makeNotification = useCallback((data) => {
    return {
      id: createId(),
      type: data.type,
      title: data.title,
      description: data.description,
      customerId: data.customerId ?? null,
      href: data.href ?? null,
      read: false,
      createdAt: new Date().toISOString(),
    };
  }, []);

  const addCustomer = useCallback(
    (input) => {
      const prev = stateRef.current;
      const validation = validateCustomer(input, prev.customers);
      if (!validation.ok) return validation;

      const now = new Date().toISOString();
      const customer = {
        id: createId(),
        ...validation.value,
        createdAt: now,
        updatedAt: now,
      };

      const notifications = prev.settings.notifyOnCustomer
        ? [
            makeNotification({
              type: "customer",
              title: "مشتری جدید ثبت شد",
              description: `«${customer.name}» به فهرست مشتریان اضافه شد.`,
              customerId: customer.id,
              href: "/dashboard/customers",
            }),
            ...prev.notifications,
          ]
        : prev.notifications;

      apply({
        ...prev,
        customers: [customer, ...prev.customers],
        notifications,
      });

      return { ok: true, customer };
    },
    [apply, makeNotification],
  );

  const updateCustomer = useCallback(
    (customerId, input) => {
      const prev = stateRef.current;
      const existing = prev.customers.find(
        (customer) => customer.id === customerId,
      );

      if (!existing) {
        return { ok: false, error: "مشتری موردنظر پیدا نشد." };
      }

      const validation = validateCustomer(input, prev.customers, customerId);
      if (!validation.ok) return validation;

      const updated = {
        ...existing,
        ...validation.value,
        updatedAt: new Date().toISOString(),
      };

      apply({
        ...prev,
        customers: prev.customers.map((customer) =>
          customer.id === customerId ? updated : customer,
        ),
      });

      return { ok: true, customer: updated };
    },
    [apply],
  );

  const deleteCustomer = useCallback(
    (customerId) => {
      const prev = stateRef.current;
      if (!prev.customers.some((customer) => customer.id === customerId)) {
        return { ok: false, error: "مشتری موردنظر پیدا نشد." };
      }

      apply({
        ...prev,
        customers: prev.customers.filter(
          (customer) => customer.id !== customerId,
        ),
        interactions: prev.interactions.filter(
          (interaction) => interaction.customerId !== customerId,
        ),
        notifications: prev.notifications.filter(
          (notification) => notification.customerId !== customerId,
        ),
      });

      return { ok: true };
    },
    [apply],
  );

  const addInteraction = useCallback(
    (input) => {
      const prev = stateRef.current;
      const validation = validateInteraction(input, prev.customers);
      if (!validation.ok) return validation;

      const now = new Date().toISOString();
      const interaction = {
        id: createId(),
        customerId: validation.value.customerId,
        type: validation.value.type,
        note: validation.value.note,
        date: validation.value.date,
        createdAt: now,
      };

      const customer = prev.customers.find(
        (item) => item.id === interaction.customerId,
      );

      const notifications = prev.settings.notifyOnInteraction
        ? [
            makeNotification({
              type: "interaction",
              title: "تعامل جدید ثبت شد",
              description: `تعامل با «${customer?.name ?? "مشتری"}» ثبت شد.`,
              customerId: interaction.customerId,
              href: "/dashboard/interactions",
            }),
            ...prev.notifications,
          ]
        : prev.notifications;

      apply({
        ...prev,
        interactions: [interaction, ...prev.interactions],
        notifications,
      });

      return { ok: true, interaction };
    },
    [apply, makeNotification],
  );

  const deleteInteraction = useCallback(
    (interactionId) => {
      const prev = stateRef.current;
      if (!prev.interactions.some((item) => item.id === interactionId)) {
        return { ok: false, error: "تعامل موردنظر پیدا نشد." };
      }

      apply({
        ...prev,
        interactions: prev.interactions.filter(
          (item) => item.id !== interactionId,
        ),
      });

      return { ok: true };
    },
    [apply],
  );

  const markNotificationRead = useCallback(
    (notificationId) => {
      const prev = stateRef.current;
      const target = prev.notifications.find(
        (item) => item.id === notificationId,
      );
      if (!target || target.read) return;

      apply({
        ...prev,
        notifications: prev.notifications.map((item) =>
          item.id === notificationId ? { ...item, read: true } : item,
        ),
      });
    },
    [apply],
  );

  const markAllNotificationsRead = useCallback(() => {
    const prev = stateRef.current;
    if (!prev.notifications.some((item) => !item.read)) return;

    apply({
      ...prev,
      notifications: prev.notifications.map((item) =>
        item.read ? item : { ...item, read: true },
      ),
    });
  }, [apply]);

  const deleteNotification = useCallback(
    (notificationId) => {
      const prev = stateRef.current;
      apply({
        ...prev,
        notifications: prev.notifications.filter(
          (item) => item.id !== notificationId,
        ),
      });
    },
    [apply],
  );

  const clearNotifications = useCallback(() => {
    const prev = stateRef.current;
    if (prev.notifications.length === 0) return;
    apply({ ...prev, notifications: [] });
  }, [apply]);

  const updateSettings = useCallback(
    (input) => {
      const prev = stateRef.current;
      const validation = validateSettings(input);
      if (!validation.ok) return validation;

      apply({
        ...prev,
        settings: {
          ...prev.settings,
          ...validation.value,
          notifyOnCustomer: Boolean(input.notifyOnCustomer),
          notifyOnInteraction: Boolean(input.notifyOnInteraction),
        },
      });

      return { ok: true };
    },
    [apply],
  );

  const clearAllData = useCallback(() => {
    apply(createEmptyState());
    return { ok: true };
  }, [apply]);

  const unreadCount = useMemo(
    () => state.notifications.filter((item) => !item.read).length,
    [state.notifications],
  );

  const value = useMemo(
    () => ({
      state,
      customers: state.customers,
      interactions: state.interactions,
      notifications: state.notifications,
      settings: state.settings,
      unreadCount,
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
