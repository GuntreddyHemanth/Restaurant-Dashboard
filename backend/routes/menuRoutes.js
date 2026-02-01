const express = require('express');
const { body, param, query, validationResult } = require('express-validator');
const MenuItem = require('../models/MenuItem');

const router = express.Router();

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// GET /api/menu - Get all menu items with optional filters
router.get('/', [
  query('category').optional().isIn(['Appetizer', 'Main Course', 'Dessert', 'Beverage']),
  query('available').optional().isBoolean(),
  query('minPrice').optional().isFloat({ min: 0 }),
  query('maxPrice').optional().isFloat({ min: 0 }),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  handleValidationErrors
], async (req, res) => {
  try {
    const { category, available, minPrice, maxPrice, page = 1, limit = 20 } = req.query;

    let filter = {};

    if (category) filter.category = category;
    if (available !== undefined) filter.isAvailable = available === 'true';
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    const skip = (page - 1) * limit;

    const menuItems = await MenuItem.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await MenuItem.countDocuments(filter);

    res.json({
      menuItems,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/menu/search - Search menu items
router.get('/search', [
  query('q').notEmpty().trim(),
  handleValidationErrors
], async (req, res) => {
  try {
    const { q } = req.query;

    const menuItems = await MenuItem.find({
      $text: { $search: q }
    }, {
      score: { $meta: 'textScore' }
    }).sort({ score: { $meta: 'textScore' } });

    res.json({ menuItems });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/menu/:id - Get single menu item
router.get('/:id', [
  param('id').isMongoId(),
  handleValidationErrors
], async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id);
    if (!menuItem) {
      return res.status(404).json({ error: 'Menu item not found' });
    }
    res.json({ menuItem });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/menu - Create new menu item
router.post('/', [
  body('name').notEmpty().trim().isLength({ min: 2, max: 100 }),
  body('category').isIn(['Appetizer', 'Main Course', 'Dessert', 'Beverage']),
  body('price').isFloat({ min: 0 }),
  body('ingredients').optional().isArray(),
  body('preparationTime').optional().isInt({ min: 0 }),
  body('imageUrl').optional().isURL(),
  handleValidationErrors
], async (req, res) => {
  try {
    const menuItem = new MenuItem(req.body);
    await menuItem.save();
    res.status(201).json({ menuItem });
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ error: 'Menu item name must be unique' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// PUT /api/menu/:id - Update menu item
router.put('/:id', [
  param('id').isMongoId(),
  body('name').optional().trim().isLength({ min: 2, max: 100 }),
  body('category').optional().isIn(['Appetizer', 'Main Course', 'Dessert', 'Beverage']),
  body('price').optional().isFloat({ min: 0 }),
  body('ingredients').optional().isArray(),
  body('preparationTime').optional().isInt({ min: 0 }),
  body('imageUrl').optional().isURL(),
  handleValidationErrors
], async (req, res) => {
  try {
    const menuItem = await MenuItem.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!menuItem) {
      return res.status(404).json({ error: 'Menu item not found' });
    }
    res.json({ menuItem });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/menu/:id - Delete menu item
router.delete('/:id', [
  param('id').isMongoId(),
  handleValidationErrors
], async (req, res) => {
  try {
    const menuItem = await MenuItem.findByIdAndDelete(req.params.id);
    if (!menuItem) {
      return res.status(404).json({ error: 'Menu item not found' });
    }
    res.json({ message: 'Menu item deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/menu/:id/availability - Toggle availability
router.patch('/:id/availability', [
  param('id').isMongoId(),
  handleValidationErrors
], async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id);
    if (!menuItem) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    menuItem.isAvailable = !menuItem.isAvailable;
    await menuItem.save();

    res.json({ menuItem });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;