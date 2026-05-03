// routes/food.js - Food items routes
const express = require('express');
const router = express.Router();
const { getFoodItems, getFoodItemById, seedFoodItems } = require('./controllers/foodController');
const authMiddleware = require('../../middleware/auth');

router.get('/', getFoodItems);
router.get('/:id', getFoodItemById);
router.post('/seed', seedFoodItems); // Optional seeding endpoint

module.exports = router;