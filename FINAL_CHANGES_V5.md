# EasyShop Final v5 Changes

1. Shipping: subtotal >= Rs.1000 = FREE, otherwise Rs.60.
2. Product brand is stored in `products.brand`; product cards no longer show EasyShop as fallback.
3. Brand filters are generated from actual products; clicking a brand filters that brand.
4. Search uses SQL LIKE across name, brand, category and subcategory; header shows live suggestions.
5. Home Shop by Category cards use exact category/subcategory URLs.
6. Footer Men/Women/Child links use exact category filters.
7. All Products has no dropdown in the header.
8. One Shoulder Dress (product 6) is Child / Dresses.
9. Admin credentials:
   Email: krunal17@test.com
   Password: 170725$
   User ID is optional; configured default remains `shreyal`.
10. Run `backend/database_brand_shipping_migration.sql` once if using an old database, or run `backend/database.sql` for a fresh database.
