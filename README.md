# StockFlow

> A full-stack Inventory and Order Management System for small product-based businesses.

StockFlow helps business owners manage products, track stock levels, create customer orders, automatically deduct inventory, and view revenue analytics — all from a single web application.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, JavaScript, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT + bcrypt *(Phase 2)* |
| Charts | Recharts *(later phase)* |
| Animations | GSAP *(later phase)* |

---

## Current Status — Phase 7: UI/UX Redesign ✅

StockFlow has completed Phases 1–7:

**Phase 1 — Foundation**
- ✅ React + Vite + Tailwind CSS frontend
- ✅ Express.js backend (ESM, CORS, env vars)
- ✅ Prisma ORM + Neon PostgreSQL
- ✅ Health check endpoint

**Phase 2 — Authentication**
- ✅ User model & JWT + bcrypt authentication
- ✅ React Register / Login pages, AuthContext, ProtectedRoute

**Phase 3 — Product Management**
- ✅ Product model with per-user isolation and SKU uniqueness
- ✅ Product CRUD endpoints and UI with Decimal(10,2) pricing
- ✅ Product search and filtering

**Phase 4 — Inventory Management**
- ✅ Concurrency-safe atomic stock decrement using database transactions
- ✅ Stock movements (Stock In, Stock Out, Adjustments) and audit log history
- ✅ Low-stock and out-of-stock detection and summary metrics

**Phase 5 — Order Management**
- ✅ Atomic multi-product orders with concurrent overselling protection
- ✅ Order status workflow and cancellation with stock restoration
- ✅ Financial calculations (line total, subtotal) enforced securely on the backend

**Phase 6 — Analytics Dashboard**
- ✅ Revenue analytics, order trends, and top-selling products visualization
- ✅ Integrated Recharts for dynamic responsive charts

**Phase 7 — Premium SaaS UI/UX**
- ✅ Responsive modern UI redesign using Tailwind CSS v4 and Framer Motion
- ✅ Complete production-quality Dark/Light Theme with local storage persistence
- ✅ Clean, professional B2B layouts for all forms and data tables

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [PostgreSQL](https://www.postgresql.org/)

---

### Frontend Setup

```bash
# Navigate to the client directory
cd client

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be available at: **http://localhost:5173**

---

### Backend Setup

```bash
# Navigate to the server directory
cd server

# Install dependencies
npm install
```

#### Configure Environment Variables

```bash
# Copy the example file
cp .env.example .env
```

Open `server/.env` and fill in your values:

```env
# PostgreSQL connection string (Neon or local)
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"

# Server port
PORT=5000

# JWT — generate a secret with:
# node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
JWT_SECRET=your_strong_secret_here
JWT_EXPIRES_IN=7d

# Frontend URL for CORS
CLIENT_URL=http://localhost:5173
```

#### Run Prisma Migration

```bash
npx prisma migrate dev
```

```bash
# Start the backend server
npm start
```

The backend will be available at: **http://localhost:5000**

---

#### Frontend Environment Variables

```bash
# Navigate to the client directory
cd client

# Copy the example file
cp .env.example .env
```

The default `client/.env` sets:

```env
VITE_API_URL=http://localhost:5000
```

## API Endpoints

### Health Check

```
GET /api/health
```

**Response:**

```json
{
  "success": true,
  "message": "StockFlow API is running"
}
```

---

## License

MIT

