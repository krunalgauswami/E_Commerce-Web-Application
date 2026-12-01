import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import db from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import {getBanners} from './controllers/adminController.js';
import contactRoutes from './routes/contactRoutes.js';
dotenv.config ();
// Ensure existing eZyshop databases receive the brand column.
(async () => {
  try {
    const [cols] = await db.query ("SHOW COLUMNS FROM products LIKE 'brand'");
    if (!cols.length)
      await db.query (
        "ALTER TABLE products ADD COLUMN brand VARCHAR(100) NOT NULL DEFAULT 'eZyshop' AFTER image"
      );
  } catch (e) {
    console.warn ('Brand migration:', e.message);
  }
}) ();
const app = express ();
app.use (cors ());
app.use (express.json ({limit: '10mb'}));
app.get ('/', (req, res) => res.json ({message: 'eZyshop API running'}));
app.get ('/api/banners', getBanners);
app.get ('/api/health', async (req, res) => {
  try {
    await db.query ('SELECT 1');
    res.json ({ok: true, database: 'connected'});
  } catch (error) {
    res
      .status (500)
      .json ({ok: false, database: 'not connected', message: error.message});
  }
});
app.use ('/api/contact', contactRoutes);
app.use ('/api/auth', authRoutes);
app.use ('/api/cart', cartRoutes);
app.use ('/api/products', productRoutes);
app.use ('/api/orders', orderRoutes);
app.use ('/api/admin', adminRoutes);
const ensureDatabase = async () => {
  await db.query (`CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE, password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
  await db.query (`CREATE TABLE IF NOT EXISTS products (
    product_id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(150) NOT NULL,
    price DECIMAL(10,2) NOT NULL, image VARCHAR(255) NOT NULL, brand VARCHAR(100) NOT NULL DEFAULT 'eZyshop',
    category VARCHAR(50) NOT NULL, subcategory VARCHAR(50) NULL, stock INT NOT NULL DEFAULT 20, is_active TINYINT(1) NOT NULL DEFAULT 1, description TEXT NULL, color VARCHAR(50) NULL, discount INT NOT NULL DEFAULT 10,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
  const [cols] = await db.query (
    `SELECT COUNT(*) AS count FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='products' AND COLUMN_NAME='subcategory'`
  );
  if (!Number (cols[0].count))
    await db.query (
      `ALTER TABLE products ADD COLUMN subcategory VARCHAR(50) NULL`
    );
  const [stockCols] = await db.query (
    `SELECT COUNT(*) AS count FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='products' AND COLUMN_NAME='stock'`
  );
  if (!Number (stockCols[0].count))
    await db.query (
      `ALTER TABLE products ADD COLUMN stock INT NOT NULL DEFAULT 20`
    );
  await db.query (`UPDATE products SET stock=20 WHERE stock IS NULL`);
  const [activeCols] = await db.query (
    `SELECT COUNT(*) AS count FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='products' AND COLUMN_NAME='is_active'`
  );
  if (!Number (activeCols[0].count))
    await db.query (
      `ALTER TABLE products ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1 AFTER stock`
    );
  const [descCols] = await db.query (
    `SELECT COUNT(*) AS count FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='products' AND COLUMN_NAME='description'`
  );
  if (!Number (descCols[0].count))
    await db.query (
      `ALTER TABLE products ADD COLUMN description TEXT NULL AFTER stock`
    );
  const [colorCols] = await db.query (
    `SELECT COUNT(*) AS count FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='products' AND COLUMN_NAME='color'`
  );
  if (!Number (colorCols[0].count))
    await db.query (
      `ALTER TABLE products ADD COLUMN color VARCHAR(50) NULL AFTER description`
    );
  const [discountCols] = await db.query (
    `SELECT COUNT(*) AS count FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='products' AND COLUMN_NAME='discount'`
  );
  if (!Number (discountCols[0].count))
    await db.query (
      `ALTER TABLE products ADD COLUMN discount INT NOT NULL DEFAULT 10 AFTER color`
    );
  const [imageType] = await db.query (
    `SELECT DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='products' AND COLUMN_NAME='image'`
  );
  if (
    imageType.length &&
    !['text', 'mediumtext', 'longtext'].includes (
      String (imageType[0].DATA_TYPE).toLowerCase ()
    )
  ) {
    await db.query (
      `ALTER TABLE products MODIFY COLUMN image LONGTEXT NOT NULL`
    );
  }
  const [brandCols] = await db.query (
    `SELECT COUNT(*) AS count FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='products' AND COLUMN_NAME='brand'`
  );
  if (!Number (brandCols[0].count))
    await db.query (
      `ALTER TABLE products ADD COLUMN brand VARCHAR(100) NOT NULL DEFAULT 'eZyshop' AFTER image`
    );
  const brandMap = {
    1: 'SZN',
    2: 'Moda Rapido',
    3: 'KEESOR',
    4: 'MABISH',
    5: 'RARE RABBIT',
    6: 'ER LIFE style',
    7: 'bacca bucci',
    8: 'The Indian Garage Co',
    9: 'BAESD',
    10: 'NEXT',
    11: 'HERE&NOW',
    12: 'CHINRAAG',
    13: 'KEESOR',
    14: 'SF JEANS',
    15: 'PERCH',
    16: 'Bata',
    17: 'FABRIPPLE',
    18: 'Women Rimeline',
    19: 'Paramparik Textile',
    20: 'Denill',
    21: 'Rain & Rainbow',
    22: 'ASIAN',
    23: 'Sahu Trendz',
    24: 'Purple United Kids',
  };
  for (const [id, brand] of Object.entries (brandMap))
    await db.query (
      'UPDATE products SET brand=? WHERE product_id=? AND (brand IS NULL OR brand="eZyshop" OR brand="eZyshop")',
      [brand, id]
    );
  await db.query ('UPDATE products SET brand="eZyshop" WHERE brand="eZyshop"');
  await db.query ('UPDATE products SET category="Kids" WHERE category="Child"');
  await db.query ('UPDATE products SET category="Kids" WHERE category="child"');
  await db.query (`CREATE TABLE IF NOT EXISTS store_banners (
    banner_id INT AUTO_INCREMENT PRIMARY KEY, banner_key VARCHAR(30) NOT NULL UNIQUE, image LONGTEXT NULL,
    eyebrow VARCHAR(100) NULL, title VARCHAR(200) NULL, text VARCHAR(300) NULL, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`);
  await db.query (`INSERT IGNORE INTO store_banners(banner_key,image,eyebrow,title,text) VALUES
    ('hero1','/images/easter.jpg','NEW SEASON','Big Fashion Sale','Fresh styles with up to 70% OFF'),
    ('hero2','/images/online.jpg','eZyshop SPECIAL','Shop More, Save More','Fresh styles • Great prices • Easy shopping'),
    ('hero3','/images/big.avif','BIG SALE','Fashion For Everyone','Men • Women • Kids • New arrivals'),
    ('offer','','LIMITED TIME OFFER','Up to 70% OFF','Fresh fashion • Easy returns • Secure shopping')`);
  await db.query (
    "UPDATE store_banners SET image='/images/store-banner-professional.png' WHERE banner_key='hero1'"
  );
  await db.query (
    "UPDATE store_banners SET eyebrow='eZyshop SPECIAL' WHERE banner_key='hero2' AND eyebrow='EASYSHOP SPECIAL'"
  );
  await db.query (`CREATE TABLE IF NOT EXISTS cart (
    cart_id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, product_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1, added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_user_product(user_id,product_id),
    CONSTRAINT fk_cart_user FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_cart_product FOREIGN KEY(product_id) REFERENCES products(product_id) ON DELETE CASCADE
  )`);
  await db.query (`CREATE TABLE IF NOT EXISTS orders (
    order_id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, total_amount DECIMAL(10,2) NOT NULL,
    address TEXT NOT NULL, payment_method VARCHAR(30) NOT NULL DEFAULT 'COD', status VARCHAR(30) NOT NULL DEFAULT 'Placed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_orders_user FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE
  )`);
  await db.query (`CREATE TABLE IF NOT EXISTS order_items (
    order_item_id INT AUTO_INCREMENT PRIMARY KEY, order_id INT NOT NULL, product_id INT NOT NULL,
    quantity INT NOT NULL, price DECIMAL(10,2) NOT NULL,
    CONSTRAINT fk_items_order FOREIGN KEY(order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    CONSTRAINT fk_items_product FOREIGN KEY(product_id) REFERENCES products(product_id) ON DELETE CASCADE
  )`);
  await db.query (`CREATE TABLE IF NOT EXISTS categories(
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    category VARCHAR(50) NOT NULL,
    subcategory VARCHAR(50) NOT NULL,
    UNIQUE KEY uq_category_subcategory(category,subcategory)
  )`);
  // Normalize legacy category names first.  The old database can contain
  // both Child-Shirts and Kids-Shirts, so never rename category rows in-place.
  // Products are normalized, then the small category-management table is
  // rebuilt from the actual product data. This avoids every legacy duplicate.
  await db.query (
    "UPDATE products SET category='Kids' WHERE LOWER(TRIM(category))='child'"
  );
  // Make sure every existing product has its requested subcategory before
  // categories are synchronized.
  const subcategoryMap = {
    1: 'T-Shirts',
    2: 'Sarees',
    3: 'Shirts',
    4: 'Dresses',
    5: 'Shirts',
    6: 'Dresses',
    7: 'Shoes',
    8: 'Jeans',
    9: 'Shoes',
    10: 'T-Shirts',
    11: 'Kurtas',
    12: 'Footwear',
    13: 'Nightwear',
    14: 'T-Shirts',
    15: 'Shirts',
    16: 'Shoes',
    17: 'Jeans',
    18: 'Dresses',
    19: 'Sarees',
    20: 'Footwear',
    21: 'Dresses',
    22: 'Shoes',
    23: 'Nightwear',
    24: 'Shirts',
  };
  for (const [id, sub] of Object.entries (subcategoryMap)) {
    await db.query (
      "UPDATE products SET subcategory=? WHERE product_id=? AND (subcategory IS NULL OR TRIM(subcategory)='')",
      [sub, id]
    );
  }
  // categories is derived data; rebuilding it is safer than attempting a
  // Child -> Kids UPDATE against its unique key.  This also repairs any old
  // duplicate/case-variant rows left by previous eZyshop versions.
  await db.query ('DELETE FROM categories');
  await db.query (`INSERT INTO categories(category,subcategory)
    SELECT category, subcategory FROM products
    WHERE category IS NOT NULL AND TRIM(category)<>''
      AND subcategory IS NOT NULL AND TRIM(subcategory)<>''
    GROUP BY category, subcategory`);
  const discountMap = {
    1: 10,
    2: 15,
    3: 5,
    4: 20,
    5: 10,
    6: 15,
    7: 20,
    8: 5,
    9: 10,
    10: 15,
    11: 20,
    12: 10,
    13: 5,
    14: 15,
    15: 20,
    16: 10,
    17: 5,
    18: 15,
    19: 20,
    20: 35,
    21: 10,
    22: 15,
    23: 5,
    24: 20,
  };
  const colorMap = {
    1: 'Blue',
    2: 'Pink',
    3: 'Black',
    4: 'Red',
    5: 'Green',
    6: 'Purple',
    7: 'Black',
    8: 'Blue',
    9: 'Black',
    10: 'Teal',
    11: 'Pink',
    12: 'Brown',
    13: 'Purple',
    14: 'Blue',
    15: 'Green',
    16: 'Black',
    17: 'Blue',
    18: 'Pink',
    19: 'Red',
    20: 'Black',
    21: 'Pink',
    22: 'Black',
    23: 'Teal',
    24: 'Green',
  };
  for (const [id, val] of Object.entries (discountMap))
    await db.query (
      'UPDATE products SET discount=? WHERE product_id=? AND (discount IS NULL OR discount=10)',
      [val, id]
    );
  for (const [id, val] of Object.entries (colorMap))
    await db.query (
      'UPDATE products SET color=? WHERE product_id=? AND (color IS NULL OR color="")',
      [val, id]
    );
  await db.query (`CREATE TABLE IF NOT EXISTS contact_messages (
    message_id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NULL, name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL, subject VARCHAR(200) NOT NULL, message TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'New', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_contact_created(created_at), INDEX idx_contact_status(status)
  )`);
  await db.query (`CREATE TABLE IF NOT EXISTS product_thumbnails (
    thumbnail_id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    image LONGTEXT NOT NULL,
    display_order INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_product_thumbnail_order(product_id,display_order),
    CONSTRAINT fk_thumbnail_product FOREIGN KEY(product_id) REFERENCES products(product_id) ON DELETE CASCADE
  )`);
  const thumbnailFiles = {
    1: 'tshirt.png',
    2: 'saree.png',
    3: 'ktop.png',
    4: 'dress.png',
    5: 'shirt.png',
    6: 'kfrok.png',
    7: 'shoes.png',
    8: 'pent.png',
    9: 'kshoes.png',
    10: 'ktshirt.png',
    11: 'frok.png',
    12: 'heels.png',
    13: 'knight.png',
    14: 'mtisht.png',
    15: 'mshirtt.png',
    16: 'mshoess.png',
    17: 'mpent.png',
    18: 'wcholi.png',
    19: 'wsaresss.png',
    20: 'wshoess.png',
    21: 'wdress.png',
    22: 'kbshoes.png',
    23: 'kbnight.png',
    24: 'kbshirt.png',
  };
  for (const [id, file] of Object.entries (thumbnailFiles)) {
    for (let order = 1; order <= 3; order++) {
      await db.query (
        'INSERT IGNORE INTO product_thumbnails(product_id,image,display_order) VALUES(?,?,?)',
        [id, `/images/thumbs/${id}-${order}.jpg`, order]
      );
    }
  }
};
const PORT = process.env.PORT || 5000;
ensureDatabase ()
  .then (() => {
    app.listen (PORT, () =>
      console.log (`eZyshop backend running on port ${PORT}`)
    );
  })
  .catch (error => {
    console.error ('Database initialization failed:', error.message);
    process.exit (1);
  });
