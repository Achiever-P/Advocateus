import express from 'express';
import {
  addToCart,
  getCart,
  removeFromCart,
} from '../../controllers/legal/cart.controller.js';
import { verifyJwt } from '../../middlewares/auth/auth.middleware.js';

const router = express.Router();

// Protected routes (require authentication)
router.post('/', verifyJwt, addToCart); // Add item to cart
router.route('/:productId').delete(verifyJwt, removeFromCart);
router.get('/', verifyJwt, getCart);

export default router;
