function toPlainObject(doc) {
  if (!doc) return {};
  return typeof doc.toObject === "function" ? doc.toObject() : doc;
}

function toIso(value) {
  if (!value) return value;
  return value instanceof Date ? value.toISOString() : value;
}

function getId(value) {
  if (!value) return value;
  return String(value._id ?? value.id ?? value);
}

export function serializeSettings(user) {
  const source = user?.settings ?? user ?? {};

  return {
    ownerName: source.ownerName ?? "",
    businessName: source.businessName ?? "",
    email: source.email ?? "",
    phone: source.phone ?? "",
    notifyOnCustomer: source.notifyOnCustomer ?? true,
    notifyOnInteraction: source.notifyOnInteraction ?? true,
  };
}

export function serializeUser(doc) {
  const user = toPlainObject(doc);

  return {
    id: getId(user),
    fullName: user.fullName ?? "",
    email: user.email ?? "",
    phone: user.phone ?? "",
    settings: serializeSettings(user),
    createdAt: toIso(user.createdAt),
    updatedAt: toIso(user.updatedAt),
  };
}

export function serializeCustomer(doc) {
  const customer = toPlainObject(doc);

  return {
    id: getId(customer),
    name: customer.name ?? "",
    phone: customer.phone ?? "",
    email: customer.email ?? "",
    status: customer.status ?? "active",
    createdAt: toIso(customer.createdAt),
    updatedAt: toIso(customer.updatedAt),
  };
}

export function serializeInteraction(doc) {
  const interaction = toPlainObject(doc);

  return {
    id: getId(interaction),
    customerId: getId(interaction.customerId),
    type: interaction.type,
    note: interaction.note ?? "",
    date: toIso(interaction.date),
    createdAt: toIso(interaction.createdAt),
    updatedAt: toIso(interaction.updatedAt),
  };
}

export function serializeNotification(doc) {
  const notification = toPlainObject(doc);

  return {
    id: getId(notification),
    type: notification.type,
    title: notification.title ?? "",
    description: notification.description ?? "",
    customerId: notification.customerId
      ? getId(notification.customerId)
      : null,
    href: notification.href ?? null,
    read: Boolean(notification.read),
    createdAt: toIso(notification.createdAt),
    updatedAt: toIso(notification.updatedAt),
  };
}
