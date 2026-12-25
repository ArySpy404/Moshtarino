# Mashtrino

**A Modern Full-Stack CRM for Small Businesses**

Mashtrino is a customer relationship management (CRM) application designed to help small businesses organize customer information, manage interactions, track activities, and monitor their business performance through a clean and intuitive dashboard.

## Overview

Managing customer relationships shouldn't be complicated. Mashtrino brings essential CRM tools together in one place, helping businesses keep track of their customers and maintain better relationships.

## Features

- **Authentication:** User registration, login, and session management.
- **Customer Management:** Create, view, update, search, and manage customer records.
- **Interaction Tracking:** Keep a history of customer interactions.
- **Dashboard:** Get an overview of important CRM statistics.
- **Notifications:** Manage reminders and customer-related notifications.
- **Reports:** View business activity and performance reports.
- **Settings:** Manage account and application preferences.
- **Input Validation:** Server-side validation and structured error handling.
- **Security:** Authentication middleware, rate limiting, and protected routes.
- **Responsive UI:** Designed for a consistent experience across different screen sizes.

## Tech Stack

### Frontend

- React
- Vite
- React Router
- Context API
- CSS

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- Session-based Authentication

## Project Structure

```text
Mashtrino/
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│   ├── test/
│   └── package.json
│
├── src/
│   ├── api/
│   ├── components/
│   ├── data/
│   └── styles/
│
├── .env.example
└── package.json
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- MongoDB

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
```

### 4. Configure Environment Variables

Create your environment files using the provided examples:

```bash
# In the project root
cp .env.example .env

# Inside the server directory
cp .env.example .env
```

Configure the required environment variables according to the example files.

### 5. Start the Backend

```bash
cd server
npm run dev
```

### 6. Start the Frontend

Open another terminal in the project root:

```bash
npm run dev
```

## Testing

To run backend tests:

```bash
cd server
npm test
```

## Project Goals

Mashtrino is a portfolio project focused on demonstrating practical full-stack development skills, including:

- RESTful API design
- Backend architecture and separation of concerns
- Database modeling
- Authentication and session management
- Frontend state management
- Form validation and error handling
- Secure API development

## Status

**Development Status:** Active Development

## License

This project is currently developed as a personal portfolio project.
