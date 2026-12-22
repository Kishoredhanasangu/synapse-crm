# Synapse — Agentic AI Chief of Staff for Micro-Entrepreneurs

Synapse is a full-stack SaaS platform designed to help micro-entrepreneurs run daily operations through a coordinated system of specialized AI agents accessible from one unified dashboard.

> **Current Stage:** Phase 1 — Foundation & Initial Setup.  
> The dashboard currently renders clearly labeled sample data from `frontend/src/data/sampleData.ts`. Live Firebase authentication, Cloud Firestore persistence, and the AI agents are planned for subsequent phases.

## Planned Agent Architecture

1. **Manager Agent** — Central AI coordinator that interprets user instructions and delegates tasks.
2. **Email Agent** — Handles customer email categorization and reply drafting.
3. **Invoice Agent** — Tracks invoices, pending payments, and overdue reminders.
4. **Scheduler Agent** — Manages meetings and calendar availability.

---

## Technology Stack

### Frontend
- React 18 & TypeScript
- Vite
- Tailwind CSS
- React Router v6
- Axios (centralized API client)
- Lucide React
- Recharts
- Firebase Client SDK (Auth & Firestore — ready for credentials)

### Backend
- Node.js & Express.js
- TypeScript
- Zod (request & environment validation)
- Helmet (security headers)
- Express Rate Limit
- CORS & dotenv
- Firebase Admin SDK (ready for credentials)

### Planned AI Integration (Future Phases)
- Google Gemini API
- LangChain
- LangGraph

### Deployment Targets
- **Frontend:** Vercel (`frontend/`)
- **Backend:** Serverless-compatible host or standalone Node.js service (`backend/`)

---

## Project Structure

```text
.
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/          # Static assets
│   │   ├── components/
│   │   │   ├── common/      # Reusable primitives (Card, Badge, Button, states)
│   │   │   ├── dashboard/   # Overview widgets & command bar
│   │   │   └── layout/      # Sidebar & Topbar
│   │   ├── context/         # AuthContext (Firebase Auth ready)
│   │   ├── data/            # Phase 1 static sample data (isolated from API)
│   │   ├── hooks/           # Custom hooks (useBackendHealth)
│   │   ├── layouts/         # DashboardLayout
│   │   ├── pages/           # Overview, Assistant, Emails, Invoices, Scheduler, History, Settings
│   │   ├── services/        # Axios apiClient, Firebase config, healthService
│   │   ├── types/           # TypeScript interfaces
│   │   └── utils/           # Formatting and class helpers
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
├── backend/
│   ├── src/
│   │   ├── agents/          # Future AI agent registry & types
│   │   ├── config/          # Environment validation (Zod) & Firebase Admin setup
│   │   ├── controllers/     # Express route handlers
│   │   ├── middleware/      # Error handler, 404, rate limiter, Zod validation
│   │   ├── routes/          # API route definitions
│   │   ├── services/        # Firestore service wrapper
│   │   ├── types/           # Shared API response types
│   │   ├── utils/           # AppError, logger, response helpers
│   │   ├── app.ts           # Express app factory
│   │   └── server.ts        # Server entrypoint & graceful shutdown
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites
- Node.js `>= 18` (tested on Node `v22.19.0`)
- npm `>= 9`

### 1. Install Dependencies

Run in two separate steps (or terminals):

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment Variables

Copy the example files and populate values when ready:

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

#### Backend (`backend/.env`)
| Variable | Purpose | Required in Phase 1 |
| --- | --- | --- |
| `NODE_ENV` | `development`, `production`, or `test` | No (defaults to `development`) |
| `PORT` | HTTP server port | No (defaults to `5000`) |
| `CORS_ORIGIN` | Allowed frontend origin(s), comma-separated | No (defaults to `http://localhost:5173`) |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window in ms | No (defaults to `900000`) |
| `RATE_LIMIT_MAX_REQUESTS` | Max API requests per window | No (defaults to `100`) |
| `FIREBASE_PROJECT_ID` | Firebase Admin project ID | Optional until Firebase setup |
| `FIREBASE_CLIENT_EMAIL` | Service account client email | Optional until Firebase setup |
| `FIREBASE_PRIVATE_KEY` | Service account private key (`\n` escaped) | Optional until Firebase setup |
| `GEMINI_API_KEY` | Google Gemini API key (**backend only**) | Future phase |
| `GOOGLE_OAUTH_*` | Future Gmail/Calendar OAuth credentials (**backend only**) | Future phase |

#### Frontend (`frontend/.env`)
| Variable | Purpose | Required in Phase 1 |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Backend API base URL | No (defaults to `/api` via Vite proxy) |
| `VITE_FIREBASE_API_KEY` | Public Firebase Web API key | Optional until Firebase setup |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth domain | Optional until Firebase setup |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID | Optional until Firebase setup |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket | Optional until Firebase setup |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID | Optional until Firebase setup |
| `VITE_FIREBASE_APP_ID` | Firebase web app ID | Optional until Firebase setup |

> **Security Note:** Never put `GEMINI_API_KEY`, Firebase service account private keys, or OAuth client secrets inside `frontend/.env` or any client-side code.

---

## Development Commands

### Run the Backend
```bash
cd backend
npm run dev
```
The API listens on `http://localhost:5000`.  
Verify the health check:
```bash
curl http://localhost:5000/api/health
```
Expected response:
```json
{
  "success": true,
  "message": "Synapse backend is running!"
}
```

### Run the Frontend
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.  
The Vite dev server proxies `/api` requests to `http://localhost:5000`, so the **Backend API** indicator in the sidebar and **Settings** page reports live connectivity automatically.

### Typecheck & Build
```bash
# Backend
cd backend
npm run typecheck
npm run build

# Frontend
cd frontend
npm run typecheck
npm run build
```

---

## Phase 1 Verification Checklist
- [x] Modular `frontend/` and `backend/` architecture
- [x] Responsive light-theme SaaS dashboard with Synapse branding
- [x] Clearly separated sample data with explicit Phase 1 preview banner
- [x] Express + TypeScript backend with Helmet, CORS, rate limiting, Zod validation, and centralized error handling
- [x] `GET /api/health` endpoint
- [x] Firebase client and Admin SDK prepared via environment variables (no hardcoded credentials, no fake auth)
- [x] `.env.example` and `.gitignore` configured
