import express from 'express';
import {
  addToCart,
  getCart,
  getCartCount,
  updateCart,
  removeFromCart,
} from '../controllers/cartController.js';
import {authMiddleware} from '../middleware/authMiddleware.js';
const router = express.Router ();
router.use (authMiddleware);
router.get ('/count', getCartCount);
router.post ('/', addToCart);
router.get ('/', getCart);
router.put ('/:cartId', updateCart);
router.delete ('/:cartId', removeFromCart);
export default router;
