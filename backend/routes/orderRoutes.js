const express = require('express');
const { body, param, query, validationResult } = require('express-validator');
const Order = require('../models/Order');

const router = express.Router();

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// GET /api/orders - Get all orders with pagination and status filtering
router.get('/', [
  query('status').optional().isIn(['Pending', 'Preparing', 'Ready', 'Delivered', 'Cancelled']),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  handleValidationErrors
], async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    let filter = {};
    if (status) filter.status = status;

    const skip = (page - 1) * limit;

    const orders = await Order.find(filter)
      .populate('items.menuItem', 'name price category')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(filter);

    res.json({
      orders,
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

// GET /api/orders/:id - Get single order with populated menu item details
router.get('/:id', [
  param('id').isMongoId(),
  handleValidationErrors
], async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.menuItem', 'name price category ingredients imageUrl');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/orders - Create new order
router.post('/', [
  body('items').isArray({ min: 1 }),
  body('items.*.menuItem').isMongoId(),
  body('items.*.quantity').isInt({ min: 1 }),
  body('customerName').notEmpty().trim().isLength({ min: 2, max: 100 }),
  body('tableNumber').isInt({ min: 1 }),
  handleValidationErrors
], async (req, res) => {
  try {
    const { items, customerName, tableNumber } = req.body;

    // Calculate total amount and validate menu items exist
    let totalAmount = 0;
    const populatedItems = [];

    for (const item of items) {
      const menuItem = await require('../models/MenuItem').findById(item.menuItem);
      if (!menuItem) {
        return res.status(400).json({ error: `Menu item ${item.menuItem} not found` });
      }
      if (!menuItem.isAvailable) {
        return res.status(400).json({ error: `Menu item ${menuItem.name} is not available` });
      }

      const itemTotal = menuItem.price * item.quantity;
      totalAmount += itemTotal;

      populatedItems.push({
        menuItem: item.menuItem,
        quantity: item.quantity,
        price: menuItem.price
      });
    }

    const order = new Order({
      items: populatedItems,
      totalAmount,
      customerName,
      tableNumber
    });

    await order.save();

    // Populate the response
    await order.populate('items.menuItem', 'name price category');

    res.status(201).json({ order });
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ error: 'Order number must be unique' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// PATCH /api/orders/:id/status - Update order status
router.patch('/:id/status', [
  param('id').isMongoId(),
  body('status').isIn(['Pending', 'Preparing', 'Ready', 'Delivered', 'Cancelled']),
  handleValidationErrors
], async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('items.menuItem', 'name price category');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({ order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/orders/analytics/top-selling - Top 5 selling menu items (BONUS)
router.get('/analytics/top-selling', async (req, res) => {
  try {
    const topSelling = await Order.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.menuItem',
          totalQuantity: { $sum: '$items.quantity' },
          totalRevenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
        }
      },
      { $sort: { totalQuantity: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'menuitems',
          localField: '_id',
          foreignField: '_id',
          as: 'menuItem'
        }
      },
      { $unwind: '$menuItem' },
      {
        $project: {
          _id: 0,
          menuItem: {
            _id: '$menuItem._id',
            name: '$menuItem.name',
            category: '$menuItem.category',
            price: '$menuItem.price'
          },
          totalQuantity: 1,
          totalRevenue: 1
        }
      }
    ]);

    res.json({ topSelling });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;