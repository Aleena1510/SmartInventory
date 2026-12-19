# SmartStock — Smart Inventory & Order Management System

A full-stack MERN application featuring a customer storefront, cash-on-delivery checkout with atomic inventory transactions, email notifications, and an admin workspace with Recharts analytics — styled with an accessible **neumorphic design system**.

## Tech Stack

- **Frontend:** React 18 (Vite), React Router v6, Context API, Axios, Lucide React, Recharts, Lato typography
- **Backend:** Node.js 22+, Express 5, Mongoose, JWT (`httpOnly` cookies), bcryptjs, Multer, Express Validator, Helmet, CORS, Express Rate Limit
- **Database:** MongoDB (with automatic `mongodb-memory-server` replica set fallback when `MONGO_URI` is unset)
- **Email & Media:** Nodemailer (Ethereal fallback when SMTP is unset) and Cloudinary (local `backend/uploads/` fallback when keys are unset)
- **Testing:** Vitest & Supertest

## Zero-Config Local Fallbacks

You can run the full application immediately without external credentials:

1. **Database (`MONGO_URI` blank):** Starts an in-memory MongoDB replica set (`MongoMemoryReplSet`) so Mongoose transactions work out of the box, and automatically seeds 1 admin, 5 categories, and 20 products with local SVG images on startup. *Note: in-memory data resets when the backend restarts.*
2. **Email (`SMTP_*` blank):** Creates a Nodemailer Ethereal test account and logs each email's preview URL to the backend console.
3. **Images (`CLOUDINARY_*` blank):** Saves uploaded images to `backend/uploads/` and serves them at `/uploads`.

Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env` to customize any setting.

## How to Run

### 1. Backend API

```bash
cd backend
npm install
npm run dev
```

The API listens on `http://localhost:5000`. If using a persistent `MONGO_URI`, seed the database once with:

```bash
npm run seed
```

### 2. Frontend App

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Demo Login (Development Only)

- **Admin:** `admin@smartstock.local` / `Admin@12345`
-**Customer:** `aleenamanzar44@gmail.com` / `alina123`
- **Customer:** Register a new account at `/register` (check the backend console for the Ethereal verification link).

## Automated Tests & Build

```bash
# Backend API, security, auth, concurrency & stock tests
cd backend
npm test

# Frontend production build check
cd frontend
npm run build
```

## Key Routes

- **Storefront:** `/`, `/products/:id`, `/cart`, `/styleguide`
- **Auth:** `/register`, `/login`, `/verify-email/:token`, `/forgot-password`, `/reset-password/:token`
- **Customer (protected):** `/checkout`, `/orders`, `/orders/:id`, `/profile`
- **Admin (protected):** `/admin`, `/admin/products`, `/admin/categories`, `/admin/orders`, `/admin/orders/:id`, `/admin/users`, `/admin/users/:id`
