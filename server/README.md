# Mashtrino

**A Modern Full-Stack Customer Relationship Management System**

Mashtrino is a full-stack CRM application designed to help small businesses organize customer data, manage customer interactions, track activities, and monitor business performance through a clean and intuitive dashboard.

## Overview

Mashtrino provides a centralized workspace for managing customer relationships. It combines customer management, interaction tracking, notifications, reports, and account settings in one application.

The project is built with React, Node.js, Express, and MongoDB, following a modular backend architecture and a component-based frontend structure.

## Features

- **Authentication & Authorization:** Secure user authentication and protected routes.
- **Customer Management:** Create, update, search, and organize customer records.
- **Interaction Tracking:** Record and manage customer interactions.
- **Dashboard:** Overview of customer and business activity.
- **Notifications:** Manage customer-related notifications and reminders.
- **Reports:** Access business activity and performance reports.
- **Settings:** Manage account and application preferences.
- **Input Validation:** Schema-based validation using Zod.
- **Security:** Password hashing, rate limiting, security headers, and session management.
- **Error Handling:** Centralized backend error handling.
- **Responsive Interface:** Adaptable UI for different screen sizes.

## Tech Stack

### Frontend

- React 19
- Vite 8
- React Router 7
- Context API
- Framer Motion
- Lucide React
- Hugeicons
- CSS
- Oxlint

### Backend

- Node.js
- Express 5
- MongoDB
- Mongoose 9
- Zod
- bcryptjs
- Express Session
- connect-mongo
- Helmet
- express-rate-limit
- Nodemon

## Architecture

The backend follows a modular architecture with clear separation of responsibilities:

- **Config:** Application and database configuration.
- **Controllers:** Handle incoming requests and responses.
- **Services:** Contain business logic.
- **Models:** Define MongoDB data structures.
- **Routes:** Define API endpoints.
- **Middleware:** Handle authentication, validation, rate limiting, and errors.
- **Validators:** Validate incoming request data.
- **Utils:** Shared utility functions.

## Project Structure

```text
Mashtrino/
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── test/
│   ├── test-support/
│   └── package.json
│
├── src/
│   ├── api/
│   ├── components/
│   ├── data/
│   └── styles/
│
├── public/
├── .env.example
├── package.json
└── vite.config.js
```

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB instance

### 1. Clone the Repository

```bash
git clone https://github.com/ArySpy404/Moshtarino.git
cd Moshtarino
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Install Backend Dependencies

```bash
cd server
npm install
cd ..
```

### 4. Configure Environment Variables

Create environment files using the provided examples.

For the frontend:

```bash
cp .env.example .env
```

For the backend:

```bash
cd server
cp .env.example .env
```

Configure the required environment variables, including your MongoDB connection string and session secrets.

### 5. Start the Backend

From the `server` directory:

```bash
npm run dev
```

### 6. Start the Frontend

From the project root, open another terminal:

```bash
npm run dev
```

## Available Scripts

### Frontend

| Command           | Description                   |
| ----------------- | ----------------------------- |
| `npm run dev`     | Start Vite development server |
| `npm run build`   | Build production frontend     |
| `npm run preview` | Preview production build      |
| `npm run lint`    | Run Oxlint                    |

### Backend

| Command       | Description                      |
| ------------- | -------------------------------- |
| `npm run dev` | Start backend with Nodemon       |
| `npm start`   | Start backend in production mode |
| `npm test`    | Run backend tests                |

## Testing

Backend tests use Node.js's built-in test runner.

```bash
cd server
npm test
```

## Project Goals

Mashtrino is a portfolio project focused on demonstrating practical full-stack development skills:

- RESTful API development
- Modular backend architecture
- Database modeling and data management
- Authentication and session management
- Frontend state management
- Request validation and error handling
- API security and middleware design
- Automated backend testing

## License

This project is currently developed as a personal portfolio project.
