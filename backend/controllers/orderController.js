import db from '../config/db.js';
export const createOrder = async (req, res) => {
  const connection = await db.getConnection ();
  try {
    const {address, payment_method = 'COD'} = req.body;
    const directItems = Array.isArray (req.body.items) ? req.body.items : null;
    if (!address || String (address).trim ().length < 10)
      return res.status (400).json ({message: 'Delivery address is required'});
    if (!['COD', 'ONLINE'].includes (String (payment_method)))
      return res.status (400).json ({message: 'Invalid payment method'});
    await connection.beginTransaction ();
    let items;
    let fromCart = !directItems;
    if (directItems) {
      const requested = directItems
        .map (item => ({
          product_id: Number (item.product_id),
          quantity: Number (item.quantity),
        }))
        .filter (item => item.product_id > 0 && item.quantity > 0);
      if (!requested.length) {
        await connection.rollback ();
        return res.status (400).json ({message: 'No product selected'});
      }
      const ids = [...new Set (requested.map (item => item.product_id))];
      const placeholders = ids.map (() => '?').join (',');
      const [products] = await connection.query (
        `SELECT product_id, name, price, stock FROM products WHERE product_id IN (${placeholders}) AND is_active=1 FOR UPDATE`,
        ids
      );
      const byId = new Map (products.map (p => [Number (p.product_id), p]));
      items = requested
        .map (item => {
          const p = byId.get (item.product_id);
          return p ? {...p, quantity: item.quantity} : null;
        })
        .filter (Boolean);
      if (items.length !== requested.length) {
        await connection.rollback ();
        return res
          .status (404)
          .json ({message: 'One or more selected products are unavailable'});
      }
    } else {
      const [
        cart,
      ] = await connection.query (
        `SELECT c.cart_id, c.product_id, c.quantity, p.name, p.price, p.stock
         FROM cart c JOIN products p ON p.product_id=c.product_id
         WHERE c.user_id=? AND p.is_active=1 FOR UPDATE`,
        [req.user.user_id]
      );
      items = cart;
    }
    if (!items.length) {
      await connection.rollback ();
      return res.status (400).json ({message: 'Your bag is empty'});
    }
    for (const item of items) {
      if (Number (item.stock) < Number (item.quantity)) {
        await connection.rollback ();
        return res
          .status (409)
          .json ({
            message: item.stock <= 5
              ? `${item.name}: only ${item.stock} pieces left`
              : `${item.name}: insufficient stock`,
          });
      }
    }
    const subtotal = items.reduce (
      (sum, item) => sum + Number (item.price) * Number (item.quantity),
      0
    );
    const shipping = subtotal >= 1000 ? 0 : 60;
    const total = subtotal + shipping;
    const [
      order,
    ] = await connection.query (
      `INSERT INTO orders (user_id, total_amount, address, payment_method, status) VALUES (?, ?, ?, ?, 'Placed')`,
      [req.user.user_id, total, String (address).trim (), payment_method]
    );
    for (const item of items) {
      await connection.query (
        `INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)`,
        [order.insertId, item.product_id, item.quantity, item.price]
      );
      const remaining = Number (item.stock) - Number (item.quantity);
      await connection.query (
        'UPDATE products SET stock=? WHERE product_id=?',
        [remaining, item.product_id]
      );
    }
    if (fromCart)
      await connection.query ('DELETE FROM cart WHERE user_id=?', [
        req.user.user_id,
      ]);
    await connection.commit ();
    res
      .status (201)
      .json ({
        message: 'Order placed successfully',
        order_id: order.insertId,
        subtotal,
        shipping,
        total_amount: total,
      });
  } catch (error) {
    try {
      await connection.rollback ();
    } catch (error) {}
    res.status (500).json ({message: 'Order failed', error: error.message});
  } finally {
    connection.release ();
  }
};
export const getOrders = async (req, res) => {
  try {
    const [
      rows,
    ] = await db.query (
      `SELECT o.order_id, o.total_amount, o.address, o.payment_method, o.status, o.created_at,
              oi.product_id, oi.quantity, oi.price, p.name, p.image
       FROM orders o JOIN order_items oi ON oi.order_id=o.order_id
       JOIN products p ON p.product_id=oi.product_id
       WHERE o.user_id=? ORDER BY o.created_at DESC, o.order_id DESC`,
      [req.user.user_id]
    );
    res.json (rows);
  } catch (error) {
    res
      .status (500)
      .json ({message: 'Orders fetch failed', error: error.message});
  }
};
