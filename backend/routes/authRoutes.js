import express from 'express';
import {
  login,
  signup,
  profile,
  adminLogin,
} from '../controllers/authController.js';
import {authMiddleware} from '../middleware/authMiddleware.js';
const router = express.Router ();
router.post ('/signup', signup);
router.post ('/login', login);
router.post ('/admin-login', adminLogin);
router.get ('/profile', authMiddleware, profile);
export default router;
