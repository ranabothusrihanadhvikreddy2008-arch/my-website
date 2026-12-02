# Sri Ganesh Jewellery — Backend API

Production-ready REST API built with **Node.js**, **Express.js**, **PostgreSQL**, and **Prisma ORM**, configured for deployment on **Render** via GitHub.

---

## Tech Stack

- **Runtime**: Node.js (`>=20`) + TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL (no SQLite or local file persistence)
- **ORM**: Prisma (`prisma/schema.prisma`)
- **Validation**: Zod
- **Auth**: JWT (`jsonwebtoken`) + `bcryptjs` password hashing
- **Security & Ops**: `helmet`, `cors`, `morgan`, `/health` DB readiness check

---

## Project Structure

```text
backend/
├── prisma/
│   ├── schema.prisma      # PostgreSQL models & enums
│   └── seed.ts            # Idempotent PostgreSQL seed script
├── src/
│   ├── config/
│   │   ├── env.ts         # Environment variable parsing & validation
│   │   └── prisma.ts      # PrismaClient singleton
│   ├── middleware/
│   │   ├── auth.ts        # JWT auth, optionalAuth, requireAdmin
│   │   └── errorHandler.ts# Zod, Prisma & AppError handlers
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── categories.routes.ts
│   │   ├── enquiries.routes.ts
│   │   ├── goldRates.routes.ts
│   │   ├── notifications.routes.ts
│   │   ├── payments.routes.ts
│   │   ├── products.routes.ts
│   │   ├── schemes.routes.ts
│   │   ├── storefront.routes.ts
│   │   └── subscriptions.routes.ts
│   ├── utils/
│   │   ├── errors.ts
│   │   ├── mappers.ts
│   │   └── validate.ts
│   ├── app.ts             # Express app, CORS, /health & route mounts
│   └── server.ts          # Listens on process.env.PORT & 0.0.0.0
├── .env.example
├── .gitignore
├── package.json
├── render.yaml            # Render Blueprint spec (optional)
└── tsconfig.json
```

---

## Environment Variables

Copy `.env.example` to `.env` for local development:

| Variable | Required | Description | Example |
|---|---|---|---|
| `NODE_ENV` | No | `development` or `production` | `production` |
| `PORT` | No | Automatically injected by Render | `5000` |
| `DATABASE_URL` | **Yes** | PostgreSQL connection string | `postgresql://user:pass@host:5432/db?sslmode=require` |
| `JWT_SECRET` | **Yes (prod)** | Secret key for signing JWT access tokens | `64-char-random-string` |
| `JWT_EXPIRES_IN` | No | JWT token lifetime | `7d` |
| `CORS_ORIGIN` | **Yes** | Comma-separated allowed frontend URLs | `https://your-site.vercel.app,http://localhost:5173` |

---

## Local Development

```bash
cd backend
npm install
cp .env.example .env   # Update DATABASE_URL to your PostgreSQL instance

# Generate Prisma Client & push schema to PostgreSQL
npx prisma generate
npx prisma db push

# Seed initial users, gold rates, rate history, products, schemes & showrooms
npm run prisma:seed

# Start development server with live reload
npm run dev
```

Verify the server is healthy:

```bash
curl http://localhost:5000/health
```

### Seeded Demo Credentials

- **Admin**: `admin@sgbw.com` / `admin123`
- **Customer**: `srihan@example.com` / `customer123`

---

## Deploying to Render (Web Service + PostgreSQL via GitHub)

### Step 1: Push Repository to GitHub
Make sure the `backend/` directory (including `prisma/schema.prisma`, `package.json`, `tsconfig.json`, and `src/`) is pushed to your GitHub repository. Do **not** commit `.env`.

### Step 2: Create a PostgreSQL Database on Render
1. Log in to [Render Dashboard](https://dashboard.render.com/).
2. Click **New +** -> **PostgreSQL**.
3. Give it a name (e.g., `sri-ganesh-jewellery-db`), select your region and plan (**Free** or paid), and click **Create Database**.
4. Once provisioned, copy the **Internal Database URL** (used by Render services in the same region) or **External Database URL**.

### Step 3: Create a Render Web Service
1. Click **New +** -> **Web Service**.
2. Connect your GitHub repository.
3. Configure the service settings:
   - **Name**: `sri-ganesh-jewellery-api`
   - **Region**: Same region as your PostgreSQL database
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npx prisma db push && npm start` *(or `npx prisma migrate deploy && npm start` once you commit Prisma migrations)*
   - **Health Check Path**: `/health`
4. Add **Environment Variables** in the Render Web Service **Environment** tab:
   - `NODE_ENV` = `production`
   - `DATABASE_URL` = *(paste the PostgreSQL Internal Database URL from Step 2)*
   - `JWT_SECRET` = *(click **Generate** or provide a strong random 64-character secret)*
   - `JWT_EXPIRES_IN` = `7d`
   - `CORS_ORIGIN` = *(your deployed frontend URL, e.g., `https://sri-ganesh-jewellery.vercel.app` — comma-separated if you have multiple domains)*
5. Click **Create Web Service**.

*(Alternative: You can also use **New + -> Blueprint** in Render and point it to `backend/render.yaml`.)*

### Step 4: Seed Initial Data on Render (One-Time)
After the first successful deploy, open the Render Web Service **Shell** tab (or run locally using the **External Database URL**) and run:

```bash
npm run prisma:seed
```

### Step 5: Verify Deployment
Visit `https://<your-render-service>.onrender.com/health`. You should receive HTTP `200`:

```json
{
  "status": "ok",
  "service": "sri-ganesh-jewellery-api",
  "database": "connected",
  "uptimeSeconds": 12,
  "timestamp": "2026-12-02T08:15:00.000Z"
}
```

---

## REST API Endpoints

### Health
- `GET /health` — Server & PostgreSQL connectivity check

### Auth (`/api/auth`)
- `POST /api/auth/register` — Register a new customer (`name`, `email`, `phone`, `password`)
- `POST /api/auth/login` — Login via email or phone (`identifier`, `password`, optional `expectedRole`)
- `POST /api/auth/check-identifier` — Check if an email/phone exists
- `GET /api/auth/me` — Get current user profile *(Auth)*
- `PATCH /api/auth/me` — Update current user profile *(Auth)*
- `GET /api/auth/users` — List all registered users *(Admin)*

### Gold Rates & History (`/api/gold-rates`)
- `GET /api/gold-rates` — Get live 22K, 24K & 999 Silver rates
- `PUT /api/gold-rates` — Calibrate live rates & log history *(Admin)*
- `POST /api/gold-rates/sync` — Sync IBJA live rate & log history *(Admin)*
- `POST /api/gold-rates/reset` — Reset to IBJA official benchmark & log history *(Admin)*
- `GET /api/gold-rates/history` — Get historical rate log (`?source=`, `?limit=`)
- `POST /api/gold-rates/history/:id/restore` — Restore a historical snapshot *(Admin)*
- `DELETE /api/gold-rates/history/:id` — Delete a history record *(Admin)*

### Products & Categories (`/api/products`, `/api/categories`)
- `GET /api/products` — List products with live calculated `priceBreakdown` (`?category=`, `?purity=`, `?featured=`, `?inStock=`, `?search=`)
- `GET /api/products/:id` — Get single product with live `priceBreakdown`
- `POST /api/products` — Create product *(Admin)*
- `PATCH /api/products/:id` — Update product *(Admin)*
- `PATCH /api/products/:id/toggle-featured` — Toggle featured flag *(Admin)*
- `PATCH /api/products/:id/toggle-stock` — Toggle stock flag *(Admin)*
- `DELETE /api/products/:id` — Delete product *(Admin)*
- `GET /api/categories` — List categories
- `POST /api/categories`, `PATCH /api/categories/:id`, `DELETE /api/categories/:id` — Manage categories *(Admin)*

### Schemes, Subscriptions & Payments (`/api/schemes`, `/api/subscriptions`, `/api/payments`)
- `GET /api/schemes`, `GET /api/schemes/:id` — Public Swarna Sanchay scheme plans
- `POST /api/schemes`, `PATCH /api/schemes/:id`, `DELETE /api/schemes/:id` — Manage plans *(Admin)*
- `GET /api/subscriptions`, `GET /api/subscriptions/:id` — List/view subscriptions *(Owner or Admin)*
- `POST /api/subscriptions` — Enroll in a scheme (atomically creates initial receipt & admin notification) *(Auth)*
- `PATCH /api/subscriptions/:id`, `DELETE /api/subscriptions/:id` — Manage subscription *(Admin)*
- `POST /api/subscriptions/:id/redeem` — Redeem matured scheme *(Owner or Admin)*
- `GET /api/payments`, `GET /api/payments/:id` — List/view payment receipts *(Owner or Admin)*
- `POST /api/payments` — Pay installment / record manual payment (atomically updates subscription & creates notification) *(Auth / Admin)*
- `PATCH /api/payments/:id`, `DELETE /api/payments/:id` — Update or delete payment *(Admin)*

### Enquiries, Notifications, Showrooms, Testimonials, Settings & Dashboard
- `POST /api/enquiries` — Submit showroom viewing, price query, or custom bridal design enquiry *(Public)*
- `GET /api/enquiries`, `GET /api/enquiries/:id`, `PATCH /api/enquiries/:id`, `DELETE /api/enquiries/:id` *(Admin)*
- `GET /api/notifications`, `POST /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all`, `DELETE /api/notifications/:id` *(Admin)*
- `GET /api/showrooms` *(Public)*, `POST / PATCH / DELETE /api/showrooms` *(Admin)*
- `GET /api/testimonials` *(Public)*, `POST / PATCH / DELETE /api/testimonials` *(Admin)*
- `GET /api/settings` *(Public)*, `PUT /api/settings` *(Admin)*
- `GET /api/dashboard/summary` — Live PostgreSQL KPI aggregations *(Admin)*
