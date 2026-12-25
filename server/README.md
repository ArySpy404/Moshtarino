# Moshtarino (MiniCRM) Backend API

Express 5 + MongoDB/Mongoose backend for Moshtarino, using session-based authentication.

## Requirements

- Node.js 20+ (tested on Node 24)
- MongoDB instance reachable through `MONGO_URI`

## Environment Variables

Copy `.env.example` to `.env` and adjust values. Do not commit `.env`.

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | API port. Defaults to `5000`. |
| `NODE_ENV` | No | `development`, `production`, or `test`. Defaults to `development`. |
| `MONGO_URI` | Yes | MongoDB connection string. |
| `CLIENT_URL` | Yes | Allowed CORS origin for the frontend. |
| `SESSION_SECRET` | Yes | Session signing secret, minimum 32 characters. |
| `AUTH_RATE_LIMIT_WINDOW_MS` | No | Auth rate-limit window in milliseconds. Defaults to `900000` (15 min). |
| `AUTH_RATE_LIMIT_MAX` | No | Max auth requests per IP per window. Defaults to `20`. |

## Scripts

Run from `server/`:

```bash
npm run dev    # nodemon development server
npm start      # production start
npm test       # integration tests using an isolated temporary test database
```

## Response Conventions

Successful responses include `"status": "success"` and are serialized to match the frontend data model:

- Records expose `id` (MongoDB `_id` is converted to string).
- Dates are ISO 8601 strings.
- `passwordHash` and internal fields such as `userId` are never returned.

Error responses use:

```json
{
  "status": "fail",
  "message": "Validation failed",
  "errors": [{ "field": "email", "message": "Invalid email address" }]
}
```

Common status codes: `400` validation/bad request, `401` unauthenticated, `404` not found/not owned, `409` conflict/duplicate, `429` rate limited, `500` internal error.

All routes except `/api/health`, `/api/auth/register`, `/api/auth/login`, and `/api/auth/logout` require the session cookie (`moshtarino.sid`).

## Auth

### `POST /api/auth/register`

Rate limited. Creates a user, hashes the password with bcrypt (cost 12), regenerates the session, and logs the user in.

Request:

```json
{
  "fullName": "Ali Rezaei",
  "email": "ali@example.com",
  "phone": "09121234567",
  "password": "Password123!"
}
```

Response `201`:

```json
{
  "status": "success",
  "user": {
    "id": "...",
    "fullName": "Ali Rezaei",
    "email": "ali@example.com",
    "phone": "09121234567",
    "settings": {
      "ownerName": "Ali Rezaei",
      "businessName": "",
      "email": "",
      "phone": "",
      "notifyOnCustomer": true,
      "notifyOnInteraction": true
    },
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

Duplicate email/phone returns `409`. Persian/Arabic digits and spaces, parentheses, or hyphens in phone numbers are normalized.

### `POST /api/auth/login`

Rate limited. Accepts email or phone via `identifier`, or the compatibility fields `email` / `phone`. Regenerates the session before setting the authenticated user.

```json
{
  "identifier": "ali@example.com",
  "password": "Password123!"
}
```

Equivalent forms: `{ "email": "..." }` or `{ "phone": "09121234567" }`.

Invalid credentials return `401` with `{ "message": "Invalid credentials" }`.

### `POST /api/auth/logout`

Destroys the server session and clears the session cookie. Returns `200` with `{ "status": "success", "message": "Logged out successfully" }`.

### `GET /api/auth/me`

Requires authentication. Returns the current public user object: `{ "status": "success", "user": { ... } }`.

## Customers

All routes require authentication and are scoped to the current user.

### `POST /api/customers`

```json
{
  "name": "Sara Ahmadi",
  "phone": "09121234567",
  "email": "sara@example.com",
  "status": "active"
}
```

- `name`: required, 2–100 characters.
- `phone`: required, normalized and validated (`^\+?\d{7,15}$` after normalization), unique per user.
- `email`: optional valid email, lowercased.
- `status`: `active` or `inactive`, defaults to `active`.

Returns `201` with `{ "status": "success", "customer": { ... } }`. Creates a `customer` notification when enabled in user settings.

### `GET /api/customers`

Query parameters:

| Parameter | Values | Default |
|---|---|---|
| `page` | integer >= 1 | `1` |
| `limit` | integer 1–100 | `10` |
| `search` | string, matches name/phone/email | `""` |
| `status` | `all`, `active`, `inactive` | `all` |
| `group` | `all`, `new` (created in last 30 days) | `all` |
| `sortBy` | `createdAt`, `name`, `status` | `createdAt` |
| `sortDir` | `asc`, `desc` | `desc` |

Response:

```json
{
  "status": "success",
  "customers": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 0,
    "totalPages": 0,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

### `GET /api/customers/:id`

Returns `200` `{ "status": "success", "customer": { ... } }`, or `404` if missing or owned by another user.

### `PATCH /api/customers/:id` / `PUT /api/customers/:id`

Partial update of any provided field (`name`, `phone`, `email`, `status`). At least one field is required. Duplicate phone returns `409`.

### `DELETE /api/customers/:id`

Deletes the customer and cascades deletion of the user's interactions and notifications referencing that customer. Returns `200` with the deleted customer.

## Interactions

All routes require authentication and are scoped to the current user. The referenced customer must belong to the same user.

### `POST /api/interactions`

```json
{
  "customerId": "24-char-object-id",
  "type": "call",
  "note": "Follow up next week",
  "date": "2026-01-15T12:00:00.000Z"
}
```

- `customerId`: required valid ObjectId owned by current user.
- `type`: `call`, `meeting`, `message`, or `email`.
- `note`: optional string, max 600 characters.
- `date`: required valid date string.

Returns `201` with `{ "status": "success", "interaction": { ... } }`. Creates an `interaction` notification when enabled in user settings.

### `GET /api/interactions`

Query parameters: `page`, `limit`, `type` (`all` or one of the interaction types), `customerId` (`all` or ObjectId), `search` (matches note or customer name), `sortDir` (`asc`/`desc`, default `desc` by date).

Response includes `interactions` and `pagination` matching the customers pagination shape.

### `GET /api/interactions/:id`

Returns the interaction or `404`.

### `PATCH /api/interactions/:id` / `PUT /api/interactions/:id`

Partial update of `customerId`, `type`, `note`, `date`. At least one field required. Reassigning to another user's customer returns `404`.

### `DELETE /api/interactions/:id`

Deletes the interaction and returns it.

## Dashboard

### `GET /api/dashboard`

Returns real database aggregates for the authenticated user:

```json
{
  "status": "success",
  "dashboard": {
    "stats": {
      "totalCustomers": 0,
      "activeCustomers": 0,
      "inactiveCustomers": 0,
      "newCustomersLast30Days": 0,
      "totalInteractions": 0
    },
    "recentCustomers": [],
    "recentInteractions": [],
    "customerGrowth": [
      { "key": "2026-07", "year": 2026, "month": 7, "count": 0 }
    ],
    "interactionTypeBreakdown": [
      { "type": "call", "count": 0 },
      { "type": "meeting", "count": 0 },
      { "type": "message", "count": 0 },
      { "type": "email", "count": 0 }
    ]
  }
}
```

`recentCustomers` is limited to 5, `recentInteractions` to 4, and `customerGrowth` covers the last 6 UTC calendar months.

## Reports

### `GET /api/reports?range=30`

`range` accepts `7`, `30`, `90`, or `all` (default `30`). Returns:

```json
{
  "status": "success",
  "report": {
    "range": "30",
    "days": 30,
    "kpis": {
      "totalCustomers": 0,
      "activeCustomers": 0,
      "inactiveCustomers": 0,
      "newCustomersLast30Days": 0,
      "totalInteractions": 0,
      "rangeCustomers": 0,
      "rangeInteractions": 0
    },
    "customerSeries": [{ "key": "2026-12", "count": 0 }],
    "interactionSeries": [{ "key": "2026-12", "count": 0 }],
    "typeBreakdown": [{ "type": "call", "count": 0 }],
    "topCustomers": [{ "customer": { "...": "..." }, "count": 0 }]
  }
}
```

- `range=7` returns 7 daily UTC buckets (`YYYY-MM-DD`).
- `range=30` and `range=90` return the last 6 monthly buckets (`YYYY-MM`) clipped to the range.
- `range=all` returns monthly buckets from the earliest record to the current month (or 6 empty buckets when there is no data).
- `topCustomers` returns up to 5 customers ordered by interaction count in range.

## Notifications

All routes require authentication and are scoped to the current user. Records are created automatically on customer/interaction creation when the corresponding setting is enabled.

| Method and path | Description |
|---|---|
| `GET /api/notifications` | List notifications. Query: `page`, `limit`, `filter=all\|unread`. Returns `notifications`, `unreadCount`, `pagination`. |
| `GET /api/notifications/:id` | Get one notification. |
| `PATCH /api/notifications/:id/read` | Mark one notification as read. |
| `PATCH /api/notifications/read-all` | Mark all notifications as read. Returns `modifiedCount`. |
| `DELETE /api/notifications/:id` | Delete one notification. |
| `DELETE /api/notifications` | Clear all notifications. Returns `deletedCount`. |

Notification shape:

```json
{
  "id": "...",
  "type": "customer",
  "title": "مشتری جدید ثبت شد",
  "description": "«Sara Ahmadi» به فهرست مشتریان اضافه شد.",
  "customerId": "...",
  "href": "/dashboard/customers",
  "read": false,
  "createdAt": "...",
  "updatedAt": "..."
}
```

## Settings

### `GET /api/settings`

Returns `{ "status": "success", "settings": { ... } }`.

### `PATCH /api/settings` / `PUT /api/settings`

Partial update of any of:

- `ownerName` (max 60)
- `businessName` (max 80)
- `email` (optional valid email, lowercased)
- `phone` (optional valid phone, normalized)
- `notifyOnCustomer` (boolean)
- `notifyOnInteraction` (boolean)

At least one field is required.

### `DELETE /api/settings/data`

Deletes all customers, interactions, and notifications owned by the authenticated user and resets their settings to defaults. Returns `{ "status": "success", "settings": { ... }, "deletedCounts": { "customers": 0, "interactions": 0, "notifications": 0 } }`. Other users' data is never affected.

## Security Notes

- Passwords are hashed with bcrypt cost 12 and `passwordHash` is excluded from queries by default and stripped from all responses.
- Sessions are stored in MongoDB via `connect-mongo`, regenerated on login/register, and destroyed on logout. Cookie is `HttpOnly`, `SameSite=Lax`, and `Secure` in production.
- Rate limiting is applied to login and register endpoints.
- All customer, interaction, dashboard, report, notification, and settings queries are scoped by authenticated user ownership.
- Search input is regex-escaped before querying MongoDB; pagination limits are bounded.
- Helmet and credentialed CORS for `CLIENT_URL` are enabled.

## Testing

`npm test` uses Node's built-in test runner and makes real HTTP requests against an Express server connected to an isolated test database derived from the configured `MONGO_URI` (named `<existing-db>_test_<pid>_<timestamp>`). The test database is dropped after each test file. The configured development/production database is never cleared.

Tests cover authentication, session lifecycle, rate limiting, customer CRUD/search/filter/pagination, ownership isolation, interaction CRUD/filtering, cascade deletes, notifications, settings, dashboard/report aggregation, invalid inputs, unauthorized requests, and error responses.
