import express from 'express';
import {
  getProducts,
  getProductById,
  getCategories,
  getProductThumbnails,
} from '../controllers/productController.js';
const router = express.Router ();
router.get ('/categories', getCategories);
router.get ('/:id/thumbnails', getProductThumbnails);
router.get ('/', getProducts);
router.get ('/:id', getProductById);
export default router;
