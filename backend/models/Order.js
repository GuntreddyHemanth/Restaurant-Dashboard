const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  menuItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MenuItem',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  price: {
    type: Number,
    required: true,
    min: 0
  }
});

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true
  },
  items: [orderItemSchema],
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['Pending', 'Preparing', 'Ready', 'Delivered', 'Cancelled'],
    default: 'Pending',
    index: true
  },
  customerName: {
    type: String,
    required: true,
    trim: true
  },
  tableNumber: {
    type: Number,
    required: true,
    min: 1
  }
}, {
  timestamps: true
});

// Auto-generate order number before saving
orderSchema.pre('save', async function(next) {
  try {
    if (this.isNew && !this.orderNumber) {
      // Use timestamp-based order number to avoid conflicts
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
      this.orderNumber = `ORD-${timestamp}-${random}`;
    }
    next();
  } catch (error) {
    // If there's an error, use a simple timestamp fallback
    if (this.isNew && !this.orderNumber) {
      this.orderNumber = `ORD-${Date.now()}`;
    }
    next();
  }
});

module.exports = mongoose.model('Order', orderSchema);