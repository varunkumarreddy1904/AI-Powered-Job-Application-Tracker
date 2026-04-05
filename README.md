# Job Application Tracker

A full-stack personal CRM for job hunting. Track applications, manage interviews, and visualize your pipeline with a Kanban board.

## Tech Stack

- **Frontend:** React 19 (Vite), Tailwind CSS v4, React Router v7, @hello-pangea/dnd
- **Backend:** Node.js, Express 5, Knex.js (query builder)
- **Database:** PostgreSQL 17
- **Authentication:** JWT (JSON Web Tokens)

## Getting Started

### Prerequisites

- Node.js >= 18
- PostgreSQL running on localhost:5432

### 1. Setup Database

```bash
cd server
npm run setup-db
npm run migrate
```

### 2. Start Backend

```bash
cd server
npm run dev
```

The API will be available at `http://localhost:5000/api`.

### 3. Start Frontend

```bash
cd client
npm run dev
```

The app will open at `http://localhost:5173`.

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| GET | `/api/applications` | Protected | List user's applications |
| POST | `/api/applications` | Protected | Create application |
| PUT | `/api/applications/:id` | Protected | Update application |
| DELETE | `/api/applications/:id` | Protected | Delete application |

## Project Structure

```
├── server/           # Express backend
│   ├── src/
│   │   ├── config/   # Database connection
│   │   ├── middleware/# Auth & error handling
│   │   ├── models/   # Knex query wrappers
│   │   ├── routes/   # API endpoints
│   │   ├── validators/# Request validation
│   │   └── migrations/# Database schema
│   └── server.js     # Entry point
│
├── client/           # React frontend
│   ├── src/
│   │   ├── api/      # Axios configuration
│   │   ├── context/  # Auth context
│   │   ├── hooks/    # Custom hooks
│   │   ├── components/# Reusable UI components
│   │   └── pages/    # Page components
│   └── index.html
```
