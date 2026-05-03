// controllers/foodController.js - Food items logic
const FoodItem = require('../../FoodItem');

// @desc    Get all food items
// @route   GET /api/foods
exports.getFoodItems = async (req, res) => {
  try {
    const foodItems = await FoodItem.find();
    res.json(foodItems);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single food item
// @route   GET /api/foods/:id
exports.getFoodItemById = async (req, res) => {
  try {
    const foodItem = await FoodItem.findById(req.params.id);
    if (!foodItem) {
      return res.status(404).json({ message: 'Food item not found' });
    }
    res.json(foodItem);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Seed sample food items (for initial setup)
exports.seedFoodItems = async (req, res) => {
  try {
    // Clear existing items
    await FoodItem.deleteMany({});
    
    const sampleFoods = [
      {
        name: 'Classic Cheeseburger',
        price: 8.99,
        description: 'Juicy beef patty with melted cheese, lettuce, tomato, and special sauce',
        imageUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80'
      },
      {
        name: 'Pepperoni Pizza',
        price: 12.99,
        description: 'Traditional pizza with pepperoni, mozzarella, and tomato sauce',
        imageUrl: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=600&q=80'
      },
      {
        name: 'Creamy Alfredo Pasta',
        price: 10.99,
        description: 'Fettuccine pasta in creamy Alfredo sauce with parmesan cheese',
        imageUrl: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=800&q=80'
      },
      {
        name: 'Garden Fresh Salad',
        price: 7.99,
        description: 'Mixed greens, cherry tomatoes, cucumber, and balsamic dressing',
        imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80'
      },
      {
        name: 'California Sushi Roll',
        price: 14.99,
        description: 'Sushi roll with crab, avocado, and cucumber, served with ginger',
        imageUrl: 'https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=800&q=80'
      },
      {
        name: 'Spicy Chicken Tacos',
        price: 9.99,
        description: 'Three tacos with spicy chicken, salsa, and fresh cilantro',
        imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80'
      }
    ];
    
    await FoodItem.insertMany(sampleFoods);
    res.json({ message: 'Sample food items seeded successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};