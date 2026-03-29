# Flowdesk — ticket desk frontend

React + Vite client for a Spring Boot tickets API. JWT login, role-based UI, ticket list/detail/create, comments, and IT admin user management.

## Stack

- **React** 19, **Vite** 8, **React Router** 7
- **ESLint** 9

## Prerequisites

- **Node.js** 20+ (or current LTS)
- Backend serving the API (default dev proxy expects `http://localhost:8080`)

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` if needed (see [Configuration](#configuration)).

## Scripts

| Command        | Description                          |
| -------------- | ------------------------------------ |
| `npm run dev`  | Dev server (default: port 5173)      |
| `npm run build`| Production build → `dist/`           |
| `npm run preview` | Serve `dist/` locally            |
| `npm run lint` | Run ESLint                           |

## Configuration

| Variable        | Description |
| --------------- | ----------- |
| `VITE_API_URL`  | API origin (no trailing slash). **Empty** in dev uses the Vite dev server origin so `/api` is proxied to the backend. For production, set this to your API base URL (e.g. `https://api.example.com`). |

Session tokens are stored in **sessionStorage** (per browser tab).

## Local development with the API

`vite.config.js` proxies `/api` to `http://localhost:8080`. With `VITE_API_URL` unset, run the backend on port 8080 and start the app with `npm run dev`.

## Roles

- **EMPLOYEE** — tickets (list, create, detail, comments). No admin screens.
- **IT_SUPPORT** — same as employee plus **Users** (`/admin/users`): list, create, and delete users (subject to backend rules).

## Routes (authenticated)

| Path              | Page        |
| ----------------- | ----------- |
| `/`               | All tickets |
| `/tickets/new`    | New ticket  |
| `/tickets/:id`    | Ticket detail |
| `/admin/users`    | User admin (IT support only) |
| `/login`          | Sign in     |

## Production build

```bash
npm run build
```

Serve the `dist/` folder with any static host. Set `VITE_API_URL` at build time to your public API URL, and ensure the API allows your frontend origin (CORS) if the app is on a different domain.


