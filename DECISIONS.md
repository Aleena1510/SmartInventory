# Architectural & Implementation Decisions

1. **In-Memory MongoDB Replica Set Fallback (`MONGO_URI` missing)**
   - Transactions in `placeOrder` and `updateStatus` require a MongoDB replica set.
   - When `MONGO_URI` is not provided, `backend/src/config/db.js` starts a `MongoMemoryReplSet` (1-node replica set) via `mongodb-memory-server`.
   - Because an in-memory instance is ephemeral and scoped to the running server process, `server.js` automatically runs the idempotent seed (`seedDatabase`) on startup when using the in-memory DB. Data resets on server restart.
   - When `MONGO_URI` is provided, `npm run seed` (`src/seed/seed.js`) can be run standalone against the persistent database.

2. **Email Fallback (`SMTP_HOST` / `SMTP_USER` / `SMTP_PASS` missing)**
   - When SMTP credentials are not configured, `backend/src/utils/sendEmail.js` creates a Nodemailer Ethereal test account (`nodemailer.createTestAccount()`), sends real MIME messages to Ethereal, and logs the preview URL (`nodemailer.getTestMessageUrl(info)`) to stdout.
   - Email failures are caught and logged without rolling back saved users or orders, per the blueprint.
   - All user-supplied strings (names, shipping addresses, etc.) are HTML-escaped before interpolation into email templates.

3. **Image Upload Fallback (`CLOUDINARY_*` missing)**
   - `backend/src/utils/uploadImage.js` provides a unified `uploadImage(buffer, mimetype, originalname)` and `deleteImage(publicId)` interface.
   - When Cloudinary credentials are present, images upload to Cloudinary.
   - When Cloudinary credentials are absent, images are saved to `backend/uploads/` with unique filenames (`publicId: "local:<filename>"`) and served statically at `/uploads`.
   - Seeded product SVGs are stored in `backend/uploads/seed/` and referenced as `/uploads/seed/<slug>.svg` so they are never accidentally deleted if a test deletes a product, or `deleteImage` skips `seed/` files unless explicitly requested.

4. **Security & Auth Decisions**
   - `POST /api/auth/register` ignores any `role` field in the request body and always sets `role: 'user'`.
   - JWT is stored in an `httpOnly` cookie (`sameSite: 'lax'`, `secure: NODE_ENV === 'production'`).
   - `protect` middleware verifies JWT, checks `user.isActive`, and rejects tokens issued before `user.passwordChangedAt`.
   - `express-rate-limit` is applied to `/api/auth` (50 requests per 15 minutes in production/dev; configurable or skipped only in unit tests if needed, though tests can stay well under 50).
   - `helmet` is configured with `crossOriginResourcePolicy: { policy: 'cross-origin' }` so the frontend on `:5173` can load product images from `:5000/uploads/...`.

5. **Order & Stock Control**
   - `placeOrder` runs inside `mongoose.connection.transaction(...)`, using atomic `Product.findOneAndUpdate({ _id, quantity: { $gte: qty } }, { $inc: { quantity: -qty } }, { new: true, session })`.
   - Prices and totals are always computed server-side from the database `Product.price`.
   - `updateStatus` enforces allowed transitions: `Pending -> [Processing, Cancelled]`, `Processing -> [Shipped, Cancelled]`, `Shipped -> [Delivered]`, `Delivered -> []`, `Cancelled -> []`.
   - Cancelling an order atomically restores stock for each item inside the transaction and can only happen once because `Cancelled` has no outgoing transitions.

6. **Frontend & Design System**
   - Built with React (Vite), `react-router-dom`, `axios`, `lucide-react`, and `recharts`.
   - Typography uses Google Fonts `Lato` (300, 400, 700, 900).
   - Neumorphic design tokens (`--bg: #EEF1F4`, `--primary: #0188CB`, `--primary-dark: #016A9F`, etc.) are defined in `frontend/src/styles/index.css` and showcased on `/styleguide`.
   - Cart is persisted in `localStorage` and cleared on successful order placement and logout.
