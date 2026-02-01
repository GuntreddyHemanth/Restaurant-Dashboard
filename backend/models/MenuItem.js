const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    index: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Appetizer', 'Main Course', 'Dessert', 'Beverage'],
    index: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  ingredients: [{
    type: String,
    trim: true
  }],
  isAvailable: {
    type: Boolean,
    default: true,
    index: true
  },
  preparationTime: {
    type: Number,
    min: 0
  },
  imageUrl: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Text index for search functionality
menuItemSchema.index({ name: 'text', ingredients: 'text' });

module.exports = mongoose.model('MenuItem', menuItemSchema);