import db from '../config/db.js';
const ensureCats = async () => {
  await db.query (
    `CREATE TABLE IF NOT EXISTS categories(category_id INT AUTO_INCREMENT PRIMARY KEY,category VARCHAR(50) NOT NULL,subcategory VARCHAR(50) NOT NULL,UNIQUE KEY uq_category_subcategory(category,subcategory))`
  );
  await db.query (
    `INSERT IGNORE INTO categories(category,subcategory) SELECT DISTINCT category,subcategory FROM products WHERE category IS NOT NULL AND subcategory IS NOT NULL`
  );
};
export const getAdminCategories = async (req, res) => {
  try {
    await ensureCats ();
    const [r] = await db.query (
      `SELECT c.category_id,c.category,c.subcategory,COUNT(p.product_id) product_count FROM categories c LEFT JOIN products p ON p.is_active=1 AND LOWER(p.category)=LOWER(c.category) AND LOWER(p.subcategory)=LOWER(c.subcategory) GROUP BY c.category_id,c.category,c.subcategory ORDER BY c.category,c.subcategory`
    );
    res.json (r);
  } catch (e) {
    res
      .status (500)
      .json ({message: 'Categories fetch failed', error: e.message});
  }
};
export const createAdminCategory = async (req, res) => {
  try {
    await ensureCats ();
    const mode = String (req.body.mode || 'pair'),
      c = String (req.body.category || '').trim (),
      s = String (req.body.subcategory || '').trim ();
    if (!c) return res.status (400).json ({message: 'Category is required'});
    if (mode === 'category') {
      const [
        existing,
      ] = await db.query (
        'SELECT category_id FROM categories WHERE LOWER(category)=LOWER(?) LIMIT 1',
        [c]
      );
      if (existing.length)
        return res
          .status (409)
          .json ({message: 'This category already exists'});
      await db.query (
        'INSERT INTO categories(category,subcategory) VALUES(?,?)',
        [c, s || 'General']
      );
      return res.status (201).json ({message: 'Category added'});
    }
    if (!s) return res.status (400).json ({message: 'Subcategory is required'});
    await db.query (
      'INSERT INTO categories(category,subcategory) VALUES(?,?)',
      [c, s]
    );
    res.status (201).json ({message: 'Subcategory added'});
  } catch (e) {
    res
      .status (e.code === 'ER_DUP_ENTRY' ? 409 : 500)
      .json ({
        message: e.code === 'ER_DUP_ENTRY'
          ? 'This category/subcategory already exists'
          : 'Category add failed',
        error: e.message,
      });
  }
};
export const updateAdminCategory = async (req, res) => {
  try {
    const mode = String (req.body.mode || 'pair'),
      c = String (req.body.category || '').trim (),
      s = String (req.body.subcategory || '').trim (),
      id = Number (req.params.id);
    const [
      oldRows,
    ] = await db.query (
      'SELECT category,subcategory FROM categories WHERE category_id=?',
      [id]
    );
    if (!oldRows.length)
      return res.status (404).json ({message: 'Category not found'});
    const old = oldRows[0];
    if (!c) return res.status (400).json ({message: 'Category is required'});
    if (mode === 'category') {
      await db.query (
        'UPDATE products SET category=? WHERE LOWER(category)=LOWER(?)',
        [c, old.category]
      );
      await db.query (
        'UPDATE categories SET category=? WHERE LOWER(category)=LOWER(?)',
        [c, old.category]
      );
    } else if (mode === 'subcategory') {
      if (!s)
        return res.status (400).json ({message: 'Subcategory is required'});
      await db.query (
        'UPDATE products SET subcategory=? WHERE LOWER(category)=LOWER(?) AND LOWER(subcategory)=LOWER(?)',
        [s, old.category, old.subcategory]
      );
      await db.query (
        'UPDATE categories SET subcategory=? WHERE category_id=?',
        [s, id]
      );
    } else {
      if (!s)
        return res.status (400).json ({message: 'Subcategory is required'});
      await db.query (
        'UPDATE products SET category=?,subcategory=? WHERE LOWER(category)=LOWER(?) AND LOWER(subcategory)=LOWER(?)',
        [c, s, old.category, old.subcategory]
      );
      await db.query (
        'UPDATE categories SET category=?,subcategory=? WHERE category_id=?',
        [c, s, id]
      );
    }
    res.json ({message: 'Category updated'});
  } catch (e) {
    res
      .status (e.code === 'ER_DUP_ENTRY' ? 409 : 500)
      .json ({
        message: e.code === 'ER_DUP_ENTRY'
          ? 'This category/subcategory already exists'
          : 'Category update failed',
        error: e.message,
      });
  }
};
export const deleteAdminCategory = async (req, res) => {
  try {
    const [
      oldRows,
    ] = await db.query (
      'SELECT category,subcategory FROM categories WHERE category_id=?',
      [req.params.id]
    );
    if (!oldRows.length)
      return res.status (404).json ({message: 'Category not found'});
    const old = oldRows[0];
    const [r] = await db.query ('DELETE FROM categories WHERE category_id=?', [
      req.params.id,
    ]);
    if (!r.affectedRows)
      return res.status (404).json ({message: 'Category not found'});
    res.json ({
      message: 'Category deleted',
      note: 'Existing products were not deleted',
    });
  } catch (e) {
    res
      .status (500)
      .json ({message: 'Category delete failed', error: e.message});
  }
};
export const getAdminOrders = async (req, res) => {
  try {
    const [r] = await db.query (
      `SELECT o.order_id,o.user_id,u.name customer_name,u.email customer_email,o.total_amount,o.address,o.payment_method,o.status,o.created_at,oi.product_id,oi.quantity,oi.price,p.name product_name,p.image FROM orders o JOIN users u ON u.user_id=o.user_id JOIN order_items oi ON oi.order_id=o.order_id JOIN products p ON p.product_id=oi.product_id ORDER BY o.created_at DESC,o.order_id DESC`
    );
    res.json (r);
  } catch (e) {
    res.status (500).json ({message: 'Orders fetch failed', error: e.message});
  }
};
export const updateAdminOrderStatus = async (req, res) => {
  try {
    const allowed = ['Placed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
    if (!allowed.includes (req.body.status))
      return res.status (400).json ({message: 'Invalid order status'});
    const [r] = await db.query ('UPDATE orders SET status=? WHERE order_id=?', [
      req.body.status,
      req.params.id,
    ]);
    if (!r.affectedRows)
      return res.status (404).json ({message: 'Order not found'});
    res.json ({message: 'Order status updated'});
  } catch (e) {
    res.status (500).json ({message: 'Order update failed', error: e.message});
  }
};
export const getAdminMessages = async (req, res) => {
  try {
    await db.query (`CREATE TABLE IF NOT EXISTS contact_messages (
      message_id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NULL, name VARCHAR(100) NOT NULL,
      email VARCHAR(150) NOT NULL, subject VARCHAR(200) NOT NULL, message TEXT NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'New', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_contact_created(created_at), INDEX idx_contact_status(status)
    )`);
    const [
      rows,
    ] = await db.query (`SELECT message_id,user_id,name,email,subject,message,status,created_at
      FROM contact_messages ORDER BY created_at DESC,message_id DESC`);
    res.json (rows);
  } catch (e) {
    res
      .status (500)
      .json ({message: 'Messages fetch failed', error: e.message});
  }
};
export const updateAdminMessageStatus = async (req, res) => {
  try {
    const status = String (req.body.status || '').trim ();
    if (!['New', 'Read'].includes (status))
      return res.status (400).json ({message: 'Invalid message status'});
    const [
      r,
    ] = await db.query (
      'UPDATE contact_messages SET status=? WHERE message_id=?',
      [status, Number (req.params.id)]
    );
    if (!r.affectedRows)
      return res.status (404).json ({message: 'Message not found'});
    res.json ({message: 'Message status updated'});
  } catch (e) {
    res
      .status (500)
      .json ({message: 'Message update failed', error: e.message});
  }
};
export const getAdminUsers = async (req, res) => {
  try {
    const [r] = await db.query (
      `SELECT u.user_id,u.name,u.email,u.created_at,COUNT(DISTINCT o.order_id) order_count,COALESCE(SUM(o.total_amount),0) total_spent FROM users u LEFT JOIN orders o ON o.user_id=u.user_id GROUP BY u.user_id,u.name,u.email,u.created_at ORDER BY u.created_at DESC`
    );
    res.json (r);
  } catch (e) {
    res.status (500).json ({message: 'Users fetch failed', error: e.message});
  }
};
export const createAdminProduct = async (req, res) => {
  try {
    const name = String (req.body.name || '').trim ();
    const price = Number (req.body.price);
    const image = String (req.body.image || '').trim ();
    const brand = String (req.body.brand || 'eZyshop').trim () || 'eZyshop';
    const categoryRaw = String (req.body.category || '').trim ();
    const category = categoryRaw.toLowerCase () === 'child'
      ? 'Kids'
      : categoryRaw;
    const subcategory = String (req.body.subcategory || '').trim ();
    const stock = Math.max (0, Number (req.body.stock || 0));
    const description = String (req.body.description || '').trim ();
    const color = String (req.body.color || '').trim ();
    const discount = Math.min (
      90,
      Math.max (0, Number (req.body.discount || 10))
    );
    if (!name || !Number.isFinite (price) || price <= 0 || !image || !category)
      return res
        .status (400)
        .json ({message: 'Name, price, image and category are required'});
    const [
      r,
    ] = await db.query (
      `INSERT INTO products(name,price,image,brand,category,subcategory,stock,is_active,description,color,discount) VALUES(?,?,?,?,?,?,?,?,?,?,?)`,
      [
        name,
        price,
        image,
        brand,
        category,
        subcategory || null,
        stock,
        1,
        description,
        color,
        discount,
      ]
    );
    res
      .status (201)
      .json ({message: 'Product added successfully', product_id: r.insertId});
  } catch (e) {
    if (e.code === 'ER_BAD_FIELD_ERROR' && /description/i.test (e.message)) {
      try {
        await db.query (
          `ALTER TABLE products ADD COLUMN description TEXT NULL`
        );
        return createAdminProduct (req, res);
      } catch (inner) {}
    }
    res.status (500).json ({message: 'Product add failed', error: e.message});
  }
};
export const updateAdminProduct = async (req, res) => {
  try {
    const id = Number (req.params.id);
    const fields = [
      'name',
      'price',
      'image',
      'brand',
      'category',
      'subcategory',
      'stock',
      'description',
      'color',
      'discount',
    ];
    const data = fields.map (k => req.body[k]);
    if (String (data[4] || '').trim ().toLowerCase () === 'child')
      data[4] = 'Kids';
    if (
      !String (data[0] || '').trim () ||
      !Number (data[1]) ||
      !String (data[2] || '').trim () ||
      !String (data[4] || '').trim ()
    )
      return res
        .status (400)
        .json ({message: 'Name, price, image and category are required'});
    const [
      r,
    ] = await db.query (
      `UPDATE products SET name=?,price=?,image=?,brand=?,category=?,subcategory=?,stock=?,description=?,color=?,discount=? WHERE product_id=?`,
      [
        String (data[0]).trim (),
        Number (data[1]),
        String (data[2]).trim (),
        String (data[3] || 'eZyshop').trim (),
        String (data[4]).trim (),
        String (data[5] || '').trim () || null,
        Math.max (0, Number (data[6] || 0)),
        String (data[7] || '').trim (),
        String (data[8] || '').trim (),
        Math.min (90, Math.max (0, Number (data[9] || 10))),
        id,
      ]
    );
    if (!r.affectedRows)
      return res.status (404).json ({message: 'Product not found'});
    res.json ({message: 'Product updated'});
  } catch (e) {
    res
      .status (500)
      .json ({message: 'Product update failed', error: e.message});
  }
};
export const deleteAdminProduct = async (req, res) => {
  try {
    const id = Number (req.params.id);
    if (!id) {
      return res.status (400).json ({
        message: 'Invalid product ID',
      });
    }
    const [
      result,
    ] = await db.query (
      'UPDATE products SET is_active=0 WHERE product_id = ? AND is_active=1',
      [id]
    );
    if (result.affectedRows === 0) {
      return res.status (404).json ({
        message: 'Product not found',
      });
    }
    res.json ({
      message: 'Product removed successfully',
    });
  } catch (error) {
    console.error ('Delete product error:', error);
    res.status (500).json ({
      message: 'Product delete failed',
      error: error.message,
    });
  }
};
export const getAdminThumbnails = async (req, res) => {
  try {
    await ensureThumbnails ();
    const [
      rows,
    ] = await db.query (`SELECT t.thumbnail_id,t.product_id,t.image,t.display_order,p.name,p.image AS product_image
      FROM product_thumbnails t JOIN products p ON p.product_id=t.product_id
      WHERE p.is_active=1 ORDER BY t.product_id,t.display_order,t.thumbnail_id`);
    res.json (rows);
  } catch (e) {
    res
      .status (500)
      .json ({message: 'Thumbnails fetch failed', error: e.message});
  }
};
export const createAdminThumbnail = async (req, res) => {
  try {
    await ensureThumbnails ();
    const productId = Number (req.body.product_id),
      image = String (req.body.image || '').trim ();
    if (!productId || !image)
      return res
        .status (400)
        .json ({message: 'Product and thumbnail image are required'});
    if (!/^data:image\//i.test (image) && !/^\/images\//i.test (image))
      return res.status (400).json ({message: 'Invalid thumbnail image'});
    const [
      p,
    ] = await db.query (
      'SELECT product_id FROM products WHERE product_id=? AND is_active=1',
      [productId]
    );
    if (!p.length)
      return res.status (404).json ({message: 'Product not found'});
    const [
      maxRows,
    ] = await db.query (
      'SELECT COALESCE(MAX(display_order),0) max_order FROM product_thumbnails WHERE product_id=?',
      [productId]
    );
    const next = Number (maxRows[0].max_order || 0) + 1;
    const [
      r,
    ] = await db.query (
      'INSERT INTO product_thumbnails(product_id,image,display_order) VALUES(?,?,?)',
      [productId, image, next]
    );
    res
      .status (201)
      .json ({message: 'Thumbnail added', thumbnail_id: r.insertId});
  } catch (e) {
    res.status (500).json ({message: 'Thumbnail add failed', error: e.message});
  }
};
export const updateAdminThumbnail = async (req, res) => {
  try {
    await ensureThumbnails ();
    const id = Number (req.params.id);
    const image = String (req.body.image || '').trim ();
    if (!id || !image)
      return res
        .status (400)
        .json ({message: 'Thumbnail and image are required'});
    if (!/^data:image\//i.test (image) && !/^\/images\//i.test (image))
      return res.status (400).json ({message: 'Invalid thumbnail image'});
    const [
      r,
    ] = await db.query (
      'UPDATE product_thumbnails SET image=? WHERE thumbnail_id=?',
      [image, id]
    );
    if (!r.affectedRows)
      return res.status (404).json ({message: 'Thumbnail not found'});
    res.json ({message: 'Thumbnail updated successfully'});
  } catch (e) {
    res
      .status (500)
      .json ({message: 'Thumbnail update failed', error: e.message});
  }
};
export const deleteAdminThumbnail = async (req, res) => {
  try {
    await ensureThumbnails ();
    const id = Number (req.params.id);
    const [
      r,
    ] = await db.query ('DELETE FROM product_thumbnails WHERE thumbnail_id=?', [
      id,
    ]);
    if (!r.affectedRows)
      return res.status (404).json ({message: 'Thumbnail not found'});
    res.json ({message: 'Thumbnail deleted'});
  } catch (e) {
    res
      .status (500)
      .json ({message: 'Thumbnail delete failed', error: e.message});
  }
};
async function ensureThumbnails () {
  await db.query (`CREATE TABLE IF NOT EXISTS product_thumbnails(
    thumbnail_id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    image LONGTEXT NOT NULL,
    display_order INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_product_thumbnail_order(product_id,display_order),
    CONSTRAINT fk_thumbnail_product FOREIGN KEY(product_id) REFERENCES products(product_id) ON DELETE CASCADE
  )`);
}
const defaultBanners = {
  hero1: {
    image: '/images/easter.jpg',
    eyebrow: 'NEW SEASON',
    title: 'Big Fashion Sale',
    text: 'Fresh styles with up to 70% OFF',
  },
  hero2: {
    image: '/images/online.jpg',
    eyebrow: 'eZyshop SPECIAL',
    title: 'Shop More, Save More',
    text: 'Fresh styles • Great prices • Easy shopping',
  },
  hero3: {
    image: '/images/big.avif',
    eyebrow: 'BIG SALE',
    title: 'Fashion For Everyone',
    text: 'Men • Women • Kids • New arrivals',
  },
  offer: {
    image: '',
    eyebrow: 'LIMITED TIME OFFER',
    title: 'Up to 70% OFF',
    text: 'Fresh fashion • Easy returns • Secure shopping',
  },
};
export const getBanners = async (req, res) => {
  try {
    const [rows] = await db.query (
      'SELECT banner_key,image,eyebrow,title,text FROM store_banners ORDER BY banner_key'
    );
    const result = {...defaultBanners};
    for (const row of rows)
      result[row.banner_key] = {
        image: row.image || '',
        eyebrow: row.eyebrow || '',
        title: row.title || '',
        text: row.text || '',
      };
    res.json (result);
  } catch (e) {
    res.status (500).json ({message: 'Banners fetch failed', error: e.message});
  }
};
export const updateBanner = async (req, res) => {
  try {
    const key = String (req.params.key || '').trim ();
    if (!['hero1', 'hero2', 'hero3', 'offer'].includes (key))
      return res.status (400).json ({message: 'Invalid banner key'});
    const image = String (req.body.image || '').trim ();
    const eyebrow = String (req.body.eyebrow || '').trim ();
    const title = String (req.body.title || '').trim ();
    const text = String (req.body.text || '').trim ();
    await db.query (
      `INSERT INTO store_banners(banner_key,image,eyebrow,title,text) VALUES(?,?,?,?,?) ON DUPLICATE KEY UPDATE image=VALUES(image),eyebrow=VALUES(eyebrow),title=VALUES(title),text=VALUES(text)`,
      [key, image, eyebrow, title, text]
    );
    res.json ({message: 'Banner updated successfully'});
  } catch (e) {
    res.status (500).json ({message: 'Banner update failed', error: e.message});
  }
};
