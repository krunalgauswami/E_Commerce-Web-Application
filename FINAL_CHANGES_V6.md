# EasyShop – Final Requested Changes

This package contains the requested EasyShop changes only:

1. Admin dashboard cards use soft/light colors, rounded corners and clean shadows.
2. Admin Store Banner page uses the professional EasyShop banner and supports banner management.
3. Product Thumbnails page added to Admin Portal. Admin can upload/delete thumbnails for each product.
4. User product details now shows a vertical Myntra-style thumbnail gallery; clicking a thumbnail changes the main image.
5. Seeded product thumbnails use the matching EasyShop product images, so thumbnails never show a different product.
6. Footer App Store / Google Play badges have no decorative white top/bottom lines. They are buttons only; clicking only highlights them and does not open another page.
7. Buy Now is a direct checkout flow. The selected product is not added to Bag.
8. Buy Now checkout total is calculated from the selected product and quantity; it no longer shows ₹0 while the product is loaded.
9. My Orders highlights each product line total next to its product image and also highlights the order total.
10. Online Payment demo QR window remains open for 30 seconds, then switches to Processing and completes the order flow.
11. Admin-added categories/subcategories are immediately available to the user Home Shop by Category and header dropdowns. Example: adding Women → Sportswear makes Sportswear appear under Women in the header and as a Home category card.
12. Backend startup safely rebuilds category pairs from products and avoids the old duplicate-key category initialization error.
13. Added `product_thumbnails` database table and safe seed data for existing products.

## Run

### Backend
```bash
cd backend
npm install
npm start
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Use MySQL database `easyshop`. For a fresh database, run `backend/database.sql`.
