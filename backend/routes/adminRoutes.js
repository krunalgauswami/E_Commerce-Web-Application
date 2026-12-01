import express from 'express';
import {adminMiddleware} from '../middleware/adminMiddleware.js';
import {
  getAdminCategories,
  createAdminCategory,
  createAdminProduct,
  updateAdminProduct,
  updateAdminCategory,
  deleteAdminCategory,
  deleteAdminProduct,
  getAdminOrders,
  updateAdminOrderStatus,
  getAdminUsers,
  getBanners,
  updateBanner,
  getAdminThumbnails,
  createAdminThumbnail,
  updateAdminThumbnail,
  deleteAdminThumbnail,
  getAdminMessages,
  updateAdminMessageStatus,
} from '../controllers/adminController.js';
const r = express.Router ();
r.use (adminMiddleware);
r.get ('/banners', getBanners);
r.put ('/banners/:key', updateBanner);
r.get ('/products', async (req, res) => {
  try {
    const [rows] = await (await import ('../config/db.js')).default.query (
      'SELECT * FROM products WHERE is_active=1 ORDER BY product_id DESC'
    );
    res.json (rows);
  } catch (e) {
    res
      .status (500)
      .json ({message: 'Products fetch failed', error: e.message});
  }
});
r.post ('/products', createAdminProduct);
r.put ('/products/:id', updateAdminProduct);
r.delete ('/products/:id', deleteAdminProduct);
r.get ('/categories', getAdminCategories);
r.post ('/categories', createAdminCategory);
r.put ('/categories/:id', updateAdminCategory);
r.delete ('/categories/:id', deleteAdminCategory);
r.get ('/orders', getAdminOrders);
r.put ('/orders/:id/status', updateAdminOrderStatus);
r.get ('/users', getAdminUsers);
r.get ('/messages', getAdminMessages);
r.put ('/messages/:id/status', updateAdminMessageStatus);
r.get ('/thumbnails', getAdminThumbnails);
r.post ('/thumbnails', createAdminThumbnail);
r.put ('/thumbnails/:id', updateAdminThumbnail);
r.delete ('/thumbnails/:id', deleteAdminThumbnail);
export default r;
