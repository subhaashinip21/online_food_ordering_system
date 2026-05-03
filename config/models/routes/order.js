// routes/order.js - Order routes
const express = require('express');
const router = express.Router();
const {
  createOrder,
  getUserOrders,
  getOrderById
} = require('./controllers/orderController');
const authMiddleware = require('../../middleware/auth');

// All order routes require authentication
router.use(authMiddleware);

router.post('/', createOrder);
router.get('/', getUserOrders);
router.get('/:id', getOrderById);

module.exports = router;