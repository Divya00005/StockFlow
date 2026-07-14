# StockFlow — Server

Express.js + Prisma backend for the StockFlow Inventory and Order Management System.

## Setup

```bash
# Install dependencies
npm install

# Copy environment variable template
cp .env.example .env
```

Edit `.env` and fill in your PostgreSQL connection string.

## Running

```bash
# Development (auto-restarts on file changes)
npm run dev

# Production
npm start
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

## Project Structure

```
server/
├── src/
│   ├── config/
│   │   └── prisma.js         ← shared Prisma Client instance
│   ├── controllers/          ← route handler logic (added in later phases)
│   ├── middleware/            ← custom middleware (e.g., auth) added later
│   ├── routes/
│   │   └── health.routes.js  ← GET /api/health
│   ├── services/             ← business logic layer (added later)
│   ├── utils/                ← helper functions (added later)
│   ├── app.js                ← Express app config (middleware, routes)
│   └── server.js             ← HTTP server entry point
├── prisma/
│   └── schema.prisma         ← database schema (models added later)
├── .env.example
└── package.json
```

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `PORT` | Port the server listens on (default: 5000) |
