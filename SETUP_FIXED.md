# EasyShop Fixed Setup

## 1. XAMPP
Start **Apache** and **MySQL** in XAMPP. Make sure database `easyshop` exists. You can import `backend/database.sql`; the backend also creates missing tables automatically when it starts.

## 2. Backend
Open terminal in `EasyShop/backend`:

```powershell
npm.cmd install
npm.cmd start
```

Backend: `http://localhost:5000`
Health check: `http://localhost:5000/api/health`

## 3. Frontend
Open another terminal in `EasyShop/frontend`:

```powershell
npm.cmd install
npm.cmd run dev
```

Frontend normally opens at `http://localhost:5173`.

## 4. Admin
Open `http://localhost:5173/admin` and use the admin credentials supplied for this project.

## 5. Fixed features
- Men/Women/Child dropdown uses exact category + subcategory filtering.
- Existing `Kids` database rows are converted to `Child`.
- Missing `subcategory` column is added automatically.
- Login/Signup uses the existing JWT + MySQL2/promise MVC backend.
- Wishlist and Bag work with the logged-in user.
- Cart has quantity controls and **BUY NOW**.
- Checkout creates an order and clears the bag.
- Product details has image, Add to Bag and Buy Now.
- Login/Signup uses EasyShop pink/Myntra-style accent.
- Admin login is available at `/admin`.
