const mongoose = require('mongoose');
const MenuItem = require('./models/MenuItem');
const Order = require('./models/Order');
require('dotenv').config();

const sampleMenuItems = [
  {
    name: 'Caesar Salad',
    description: 'Fresh romaine lettuce with Caesar dressing, croutons, and parmesan cheese',
    category: 'Appetizer',
    price: 12.99,
    ingredients: ['Romaine lettuce', 'Caesar dressing', 'Croutons', 'Parmesan cheese'],
    preparationTime: 10,
    imageUrl: 'https://example.com/caesar-salad.jpg'
  },
  {
    name: 'Grilled Salmon',
    description: 'Atlantic salmon fillet grilled to perfection with lemon herb butter',
    category: 'Main Course',
    price: 24.99,
    ingredients: ['Salmon fillet', 'Lemon', 'Herbs', 'Butter'],
    preparationTime: 20,
    imageUrl: 'https://example.com/grilled-salmon.jpg'
  },
  {
    name: 'Chicken Parmesan',
    description: 'Breaded chicken breast topped with marinara sauce and melted mozzarella',
    category: 'Main Course',
    price: 19.99,
    ingredients: ['Chicken breast', 'Marinara sauce', 'Mozzarella', 'Bread crumbs'],
    preparationTime: 25,
    imageUrl: 'https://example.com/chicken-parmesan.jpg'
  },
  {
    name: 'Chocolate Lava Cake',
    description: 'Warm chocolate cake with molten center, served with vanilla ice cream',
    category: 'Dessert',
    price: 8.99,
    ingredients: ['Chocolate', 'Flour', 'Eggs', 'Vanilla ice cream'],
    preparationTime: 15,
    imageUrl: 'https://example.com/chocolate-lava-cake.jpg'
  },
  {
    name: 'Iced Coffee',
    description: 'Freshly brewed coffee served over ice with milk and sugar',
    category: 'Beverage',
    price: 4.99,
    ingredients: ['Coffee', 'Ice', 'Milk', 'Sugar'],
    preparationTime: 5,
    imageUrl: 'https://example.com/iced-coffee.jpg'
  },
  {
    name: 'Mozzarella Sticks',
    description: 'Golden fried mozzarella cheese sticks with marinara sauce',
    category: 'Appetizer',
    price: 9.99,
    ingredients: ['Mozzarella cheese', 'Bread crumbs', 'Marinara sauce'],
    preparationTime: 12,
    imageUrl: 'https://example.com/mozzarella-sticks.jpg'
  },
  {
    name: 'Ribeye Steak',
    description: '12oz prime ribeye steak cooked to your preference',
    category: 'Main Course',
    price: 32.99,
    ingredients: ['Ribeye steak', 'Seasoning'],
    preparationTime: 18,
    imageUrl: 'https://example.com/ribeye-steak.jpg'
  },
  {
    name: 'Tiramisu',
    description: 'Classic Italian dessert with coffee-soaked ladyfingers and mascarpone',
    category: 'Dessert',
    price: 7.99,
    ingredients: ['Ladyfingers', 'Mascarpone', 'Coffee', 'Cocoa'],
    preparationTime: 10,
    imageUrl: 'https://example.com/tiramisu.jpg'
  },
  {
    name: 'Fresh Orange Juice',
    description: 'Freshly squeezed orange juice made from Valencia oranges',
    category: 'Beverage',
    price: 5.99,
    ingredients: ['Oranges'],
    preparationTime: 3,
    imageUrl: 'https://example.com/orange-juice.jpg'
  },
  {
    name: 'Buffalo Wings',
    description: 'Crispy chicken wings tossed in buffalo sauce with celery and blue cheese',
    category: 'Appetizer',
    price: 14.99,
    ingredients: ['Chicken wings', 'Buffalo sauce', 'Celery', 'Blue cheese'],
    preparationTime: 15,
    imageUrl: 'https://example.com/buffalo-wings.jpg'
  },
  {
    name: 'Pasta Carbonara',
    description: 'Traditional Italian pasta with pancetta, eggs, and parmesan cheese',
    category: 'Main Course',
    price: 16.99,
    ingredients: ['Pasta', 'Pancetta', 'Eggs', 'Parmesan cheese', 'Black pepper'],
    preparationTime: 20,
    imageUrl: 'https://example.com/pasta-carbonara.jpg'
  },
  {
    name: 'Cheesecake',
    description: 'New York style cheesecake with strawberry compote',
    category: 'Dessert',
    price: 6.99,
    ingredients: ['Cream cheese', 'Graham cracker crust', 'Strawberries'],
    preparationTime: 8,
    imageUrl: 'https://example.com/cheesecake.jpg'
  },
  {
    name: 'Cappuccino',
    description: 'Espresso with steamed milk and foam',
    category: 'Beverage',
    price: 4.49,
    ingredients: ['Espresso', 'Milk'],
    preparationTime: 4,
    imageUrl: 'https://example.com/cappuccino.jpg'
  },
  {
    name: 'Calamari Rings',
    description: 'Crispy fried squid rings with chipotle aioli',
    category: 'Appetizer',
    price: 13.99,
    ingredients: ['Squid', 'Flour', 'Chipotle aioli'],
    preparationTime: 12,
    imageUrl: 'https://example.com/calamari.jpg'
  },
  {
    name: 'Vegetable Stir Fry',
    description: 'Mixed vegetables stir-fried with tofu in ginger soy sauce',
    category: 'Main Course',
    price: 15.99,
    ingredients: ['Mixed vegetables', 'Tofu', 'Ginger', 'Soy sauce'],
    preparationTime: 15,
    imageUrl: 'https://example.com/veg-stir-fry.jpg'
  }
];

const sampleOrders = [
  {
    customerName: 'John Smith',
    tableNumber: 5,
    items: [
      { menuItem: null, quantity: 2 }, // Will be set after menu items are created
      { menuItem: null, quantity: 1 }
    ],
    status: 'Delivered'
  },
  {
    customerName: 'Sarah Johnson',
    tableNumber: 12,
    items: [
      { menuItem: null, quantity: 1 },
      { menuItem: null, quantity: 2 },
      { menuItem: null, quantity: 1 }
    ],
    status: 'Ready'
  },
  {
    customerName: 'Mike Davis',
    tableNumber: 8,
    items: [
      { menuItem: null, quantity: 3 },
      { menuItem: null, quantity: 1 }
    ],
    status: 'Preparing'
  },
  {
    customerName: 'Emma Wilson',
    tableNumber: 3,
    items: [
      { menuItem: null, quantity: 1 },
      { menuItem: null, quantity: 1 },
      { menuItem: null, quantity: 1 }
    ],
    status: 'Pending'
  },
  {
    customerName: 'David Brown',
    tableNumber: 15,
    items: [
      { menuItem: null, quantity: 2 }
    ],
    status: 'Delivered'
  },
  {
    customerName: 'Lisa Garcia',
    tableNumber: 7,
    items: [
      { menuItem: null, quantity: 1 },
      { menuItem: null, quantity: 2 }
    ],
    status: 'Ready'
  },
  {
    customerName: 'Tom Anderson',
    tableNumber: 10,
    items: [
      { menuItem: null, quantity: 4 },
      { menuItem: null, quantity: 1 }
    ],
    status: 'Preparing'
  },
  {
    customerName: 'Anna Martinez',
    tableNumber: 2,
    items: [
      { menuItem: null, quantity: 1 },
      { menuItem: null, quantity: 1 }
    ],
    status: 'Pending'
  },
  {
    customerName: 'Chris Taylor',
    tableNumber: 9,
    items: [
      { menuItem: null, quantity: 2 },
      { menuItem: null, quantity: 1 },
      { menuItem: null, quantity: 1 }
    ],
    status: 'Delivered'
  },
  {
    customerName: 'Rachel Lee',
    tableNumber: 14,
    items: [
      { menuItem: null, quantity: 1 }
    ],
    status: 'Cancelled'
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || '');

    console.log('Connected to MongoDB');

    // Clear existing data - make sure this completes
    console.log('Clearing existing data...');
    await MenuItem.deleteMany({});
    await Order.deleteMany({});

    // Verify data is cleared
    const menuCount = await MenuItem.countDocuments();
    const orderCount = await Order.countDocuments();
    console.log(`Cleared ${menuCount} menu items and ${orderCount} orders`);

    // Insert menu items
    const createdMenuItems = await MenuItem.insertMany(sampleMenuItems);
    console.log(`Created ${createdMenuItems.length} menu items`);

    // Create orders with references to menu items
    const ordersToCreate = sampleOrders.map((order, index) => {
      const menuItemIds = createdMenuItems.map(item => item._id);
      return {
        ...order,
        items: order.items.map((item, itemIndex) => ({
          ...item,
          menuItem: menuItemIds[(index * 2 + itemIndex) % menuItemIds.length],
          price: createdMenuItems[(index * 2 + itemIndex) % menuItemIds.length].price
        })),
        totalAmount: order.items.reduce((total, item, itemIndex) => {
          return total + (item.quantity * createdMenuItems[(index * 2 + itemIndex) % menuItemIds.length].price);
        }, 0)
      };
    });

    // Use create() instead of insertMany() to trigger pre-save middleware
    const createdOrders = await Promise.all(
      ordersToCreate.map(order => Order.create(order))
    );
    console.log(`Created ${createdOrders.length} orders`);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();