import db from '../config/db.js';
export const addToCart = async (req, res) => {
  var _a;
  try {
    const {product_id, quantity = 1} = req.body;
    const qty = Number (quantity);
    if (!product_id || qty < 1)
      return res
        .status (400)
        .json ({message: 'product_id and valid quantity are required'});
    const [
      products,
    ] = await db.query (
      'SELECT product_id, stock FROM products WHERE product_id = ?',
      [product_id]
    );
    if (!products.length)
      return res.status (404).json ({message: 'Product not found'});
    const stock = Number (
      (_a = products[0].stock) !== null && _a !== void 0 ? _a : 0
    );
    if (stock <= 0) return res.status (409).json ({message: 'Out of stock'});
    const [
      existing,
    ] = await db.query (
      'SELECT cart_id, quantity FROM cart WHERE user_id = ? AND product_id = ?',
      [req.user.user_id, product_id]
    );
    const newQty = existing.length ? Number (existing[0].quantity) + qty : qty;
    if (newQty > stock)
      return res
        .status (409)
        .json ({
          message: stock <= 5
            ? `Only ${stock} pieces left`
            : `Only ${stock} pieces available`,
        });
    if (existing.length) {
      await db.query (
        'UPDATE cart SET quantity = quantity + ? WHERE cart_id = ?',
        [qty, existing[0].cart_id]
      );
    } else {
      await db.query (
        'INSERT INTO cart (user_id, product_id, quantity, added_at) VALUES (?, ?, ?, NOW())',
        [req.user.user_id, product_id, qty]
      );
    }
    res
      .status (201)
      .json ({message: 'Product added to cart', cart_count: newQty});
  } catch (error) {
    res
      .status (500)
      .json ({message: 'Add to cart failed', error: error.message});
  }
};
export const getCart = async (req, res) => {
  try {
    const [
      rows,
    ] = await db.query (
      `SELECT c.cart_id, c.user_id, c.product_id, c.quantity, c.added_at,
              p.name, p.price, p.image, p.brand, p.stock, p.category, p.subcategory
       FROM cart c JOIN products p ON p.product_id = c.product_id
       WHERE c.user_id = ? ORDER BY c.added_at DESC`,
      [req.user.user_id]
    );
    res.json (rows);
  } catch (error) {
    res
      .status (500)
      .json ({message: 'Cart fetch failed', error: error.message});
  }
};
export const getCartCount = async (req, res) => {
  var _a;
  try {
    const [
      rows,
    ] = await db.query (
      'SELECT COALESCE(SUM(quantity),0) AS count FROM cart WHERE user_id = ?',
      [req.user.user_id]
    );
    res.json ({
      count: Number (
        ((_a = rows[0]) === null || _a === void 0 ? void 0 : _a.count) || 0
      ),
    });
  } catch (error) {
    res
      .status (500)
      .json ({message: 'Cart count failed', error: error.message});
  }
};
export const updateCart = async (req, res) => {
  try {
    const quantity = Number (req.body.quantity);
    if (quantity < 1)
      return res.status (400).json ({message: 'Quantity must be at least 1'});
    const [
      stockRows,
    ] = await db.query (
      `SELECT p.stock FROM cart c JOIN products p ON p.product_id=c.product_id WHERE c.cart_id=? AND c.user_id=?`,
      [req.params.cartId, req.user.user_id]
    );
    if (!stockRows.length)
      return res.status (404).json ({message: 'Cart item not found'});
    if (quantity > Number (stockRows[0].stock))
      return res
        .status (409)
        .json ({
          message: `Only ${Number (stockRows[0].stock)} pieces available`,
        });
    const [
      result,
    ] = await db.query (
      'UPDATE cart SET quantity = ? WHERE cart_id = ? AND user_id = ?',
      [quantity, req.params.cartId, req.user.user_id]
    );
    if (!result.affectedRows)
      return res.status (404).json ({message: 'Cart item not found'});
    res.json ({message: 'Cart updated'});
  } catch (error) {
    res
      .status (500)
      .json ({message: 'Cart update failed', error: error.message});
  }
};
export const removeFromCart = async (req, res) => {
  try {
    const [
      result,
    ] = await db.query ('DELETE FROM cart WHERE cart_id = ? AND user_id = ?', [
      req.params.cartId,
      req.user.user_id,
    ]);
    if (!result.affectedRows)
      return res.status (404).json ({message: 'Cart item not found'});
    res.json ({message: 'Removed from cart'});
  } catch (error) {
    res.status (500).json ({message: 'Remove failed', error: error.message});
  }
};
