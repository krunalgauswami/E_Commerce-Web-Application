# EasyShop Backend

1. Create MySQL database by running `database.sql`.
2. Copy `.env.example` to `.env` and set your MySQL credentials and JWT secret.
3. Run `npm install`.
4. Run `npm run dev` or `npm start`.

API: `http://localhost:5000`
- POST `/api/auth/signup`
- POST `/api/auth/login`
- GET `/api/auth/profile` (Bearer token)
- GET `/api/products?search=dress`
- GET `/api/products/:id`
- POST `/api/cart` (Bearer token) body `{ product_id, quantity }`
- GET `/api/cart` (Bearer token)
- PUT `/api/cart/:cartId` (Bearer token)
- DELETE `/api/cart/:cartId` (Bearer token)

All database access uses `db.query` with mysql2/promise and parameterized queries.
