import db from '../config/db.js';
export const getProducts = async (req, res) => {
  try {
    const search = String (req.query.search || '').trim ();
    const category = String (req.query.category || '').trim ();
    const subcategory = String (req.query.subcategory || '').trim ();
    const brand = String (req.query.brand || '').trim ();
    const params = [];
    const where = ['is_active=1'];
    if (search) {
      const searchedText = `%${search}%`;
      // Search product/name/brand/category/subcategory with LIKE, so any matching text is returned.
      where.push (
        '(name LIKE ? OR brand LIKE ? OR category LIKE ? OR subcategory LIKE ? OR color LIKE ?)'
      );
      params.push (
        searchedText,
        searchedText,
        searchedText,
        searchedText,
        searchedText
      );
    }
    if (category) {
      where.push ('LOWER(category) = LOWER(?)');
      params.push (category);
    }
    if (subcategory) {
      where.push ('LOWER(subcategory) = LOWER(?)');
      params.push (subcategory);
    }
    if (brand) {
      where.push ('LOWER(brand) = LOWER(?)');
      params.push (brand);
    }
    const sql = `SELECT product_id,name,price,image,brand,category,subcategory,stock,description,color,discount
                 FROM products ${where.length ? 'WHERE ' + where.join (' AND ') : ''}
                 ORDER BY product_id`;
    const [rows] = await db.query (sql, params);
    res.json (rows);
  } catch (error) {
    res
      .status (500)
      .json ({message: 'Products fetch failed', error: error.message});
  }
};
export const getProductById = async (req, res) => {
  try {
    const [
      rows,
    ] = await db.query (
      'SELECT * FROM products WHERE product_id = ? AND is_active=1',
      [req.params.id]
    );
    if (!rows.length)
      return res.status (404).json ({message: 'Product not found'});
    const product = rows[0];
    try {
      const [
        thumbs,
      ] = await db.query (
        `SELECT thumbnail_id,image,display_order FROM product_thumbnails WHERE product_id=? ORDER BY display_order,thumbnail_id`,
        [req.params.id]
      );
      product.thumbnails = thumbs;
    } catch (error) {
      product.thumbnails = [];
    }
    res.json (product);
  } catch (error) {
    res
      .status (500)
      .json ({message: 'Product fetch failed', error: error.message});
  }
};
export const getProductThumbnails = async (req, res) => {
  try {
    await db.query (`CREATE TABLE IF NOT EXISTS product_thumbnails(
      thumbnail_id INT AUTO_INCREMENT PRIMARY KEY, product_id INT NOT NULL, image LONGTEXT NOT NULL,
      display_order INT NOT NULL DEFAULT 1, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_product_thumbnail_order(product_id,display_order),
      CONSTRAINT fk_thumbnail_product FOREIGN KEY(product_id) REFERENCES products(product_id) ON DELETE CASCADE
    )`);
    const [
      rows,
    ] = await db.query (
      `SELECT thumbnail_id,image,display_order FROM product_thumbnails WHERE product_id=? ORDER BY display_order,thumbnail_id`,
      [req.params.id]
    );
    res.json (rows);
  } catch (error) {
    res
      .status (500)
      .json ({
        message: 'Product thumbnails fetch failed',
        error: error.message,
      });
  }
};
export const getCategories = async (req, res) => {
  try {
    const [rows] = await db.query (`
      SELECT category_id, category, subcategory
      FROM categories
      WHERE TRIM(category) <> ''
        AND TRIM(subcategory) <> ''
        AND LOWER(TRIM(subcategory)) <> 'general'
      ORDER BY category ASC, subcategory ASC
    `);
    const [allRows] = await db.query (`
      SELECT DISTINCT category
      FROM categories
      WHERE TRIM(category) <> ''
      ORDER BY category ASC
    `);
    const grouped = {};
    allRows.forEach (row => {
      grouped[row.category] = [];
    });
    rows.forEach (row => {
      const category = String (row.category).toLowerCase () === 'child'
        ? 'Kids'
        : row.category;
      if (!grouped[category]) grouped[category] = [];
      if (!grouped[category].includes (row.subcategory))
        grouped[category].push (row.subcategory);
    });
    const categories = allRows.map (
      r =>
        String (r.category).toLowerCase () === 'child' ? 'Kids' : r.category
    );
    res.json ({rows, categories: [...new Set (categories)], grouped});
  } catch (error) {
    res
      .status (500)
      .json ({message: 'Categories fetch failed', error: error.message});
  }
};
