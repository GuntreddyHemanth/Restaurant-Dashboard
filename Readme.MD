# Restaurant Admin Dashboard

A full-stack restaurant management application built with React, Node.js, Express, and MongoDB. This project demonstrates modern web development practices including RESTful APIs, real-time search with debouncing, optimistic UI updates, and responsive design.

## 🚀 Features

### Menu Management
- **CRUD Operations**: Create, read, update, and delete menu items
- **Advanced Search**: Real-time search with 300ms debouncing using MongoDB text indexing
- **Filtering**: Filter by category and availability status
- **Pagination**: Efficient pagination for large datasets
- **Optimistic UI Updates**: Instant UI feedback for availability toggles
- **Image Support**: Display menu item images with fallback handling

### Orders Dashboard
- **Order Tracking**: View all orders with status management
- **Status Updates**: Update order status through dropdown selections
- **Order Details**: Detailed view of order items with customer information
- **Statistics**: Real-time dashboard statistics
- **Filtering**: Filter orders by status
- **Order Creation**: Create new orders with menu item selection

### Technical Highlights
- **Debounced Search**: 300ms delay prevents excessive API calls
- **MongoDB Aggregation**: Top-selling items analysis (Bonus feature)
- **Optimistic Updates**: UI updates before API confirmation
- **Error Handling**: Comprehensive error handling with user feedback
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Loading States**: Proper loading indicators throughout the app

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern React with hooks
- **React Router** - Client-side routing
- **React Query** - Data fetching and caching
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icons
- **React Hot Toast** - Toast notifications

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **Joi** - Input validation
- **Express Validator** - Request validation
- **CORS** - Cross-origin resource sharing
- **Helmet** - Security middleware

## 📁 Project Structure

```
restaurant-admin-dashboard/
├── backend/
│   ├── models/
│   │   ├── MenuItem.js
│   │   └── Order.js
│   ├── routes/
│   │   ├── menuRoutes.js
│   │   └── orderRoutes.js
│   ├── server.js
│   ├── seed.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   ├── MenuItemCard.js
│   │   │   ├── MenuItemModal.js
│   │   │   ├── OrderCard.js
│   │   │   ├── OrderDetailsModal.js
│   │   │   ├── CreateOrderModal.js
│   │   │   └── LoadingSpinner.js
│   │   ├── hooks/
│   │   │   └── useDebounce.js
│   │   ├── pages/
│   │   │   ├── MenuManagement.js
│   │   │   └── OrdersDashboard.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── .env.example
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment setup:**
   ```bash
   cp .env.example .env
   ```
   Update the `.env` file with your MongoDB connection string:
   ```env
   MONGODB_URI=mongodb://localhost:27017/restaurant-admin
   PORT=5000
   ```

4. **Seed the database (optional):**
   ```bash
   npm run seed
   ```

5. **Start the backend server:**
   ```bash
   npm run dev
   ```
   The server will start on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment setup:**
   ```bash
   cp .env.example .env
   ```
   The default configuration should work for local development.

4. **Start the frontend development server:**
   ```bash
   npm start
   ```
   The app will open at `http://localhost:3000`

## 📡 API Documentation

### Menu Endpoints

#### GET /api/menu
Get all menu items with optional filters
- **Query Parameters:**
  - `category`: Filter by category
  - `available`: Filter by availability (true/false)
  - `minPrice`: Minimum price filter
  - `maxPrice`: Maximum price filter
  - `page`: Page number (default: 1)
  - `limit`: Items per page (default: 20)

#### GET /api/menu/search?q={query}
Search menu items by name or ingredients

#### GET /api/menu/:id
Get single menu item by ID

#### POST /api/menu
Create new menu item
- **Body:** MenuItem object

#### PUT /api/menu/:id
Update menu item
- **Body:** Updated MenuItem object

#### DELETE /api/menu/:id
Delete menu item

#### PATCH /api/menu/:id/availability
Toggle menu item availability

### Order Endpoints

#### GET /api/orders
Get all orders with optional filters
- **Query Parameters:**
  - `status`: Filter by order status
  - `page`: Page number
  - `limit`: Orders per page

#### GET /api/orders/:id
Get single order with populated menu item details

#### POST /api/orders
Create new order
- **Body:** Order object with items, customerName, tableNumber

#### PATCH /api/orders/:id/status
Update order status
- **Body:** `{ "status": "new_status" }`

#### GET /api/orders/analytics/top-selling
Get top 5 selling menu items (Bonus feature)

## 🎯 Key Technical Challenges Implemented

### 1. Search with Debouncing
- Custom `useDebounce` hook with 300ms delay
- Prevents excessive API calls during typing
- Shows loading state during search
- Handles empty search gracefully

### 2. MongoDB Aggregation (Bonus)
- `$unwind` to flatten order items array
- `$group` to count item quantities
- `$lookup` to join with menu items
- `$sort` and `$limit` for top results

### 3. Optimistic UI Updates
- UI updates immediately on user action
- API call happens in background
- Rollback on error with toast notification
- Maintains good user experience



## 📊 Database Schema

### MenuItem Collection
```javascript
{
  name: String (required, indexed),
  description: String,
  category: String (enum: ['Appetizer', 'Main Course', 'Dessert', 'Beverage']),
  price: Number (required),
  ingredients: [String],
  isAvailable: Boolean (default: true),
  preparationTime: Number,
  imageUrl: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Order Collection
```javascript
{
  orderNumber: String (unique, auto-generated),
  items: [{
    menuItem: ObjectId (ref: 'MenuItem'),
    quantity: Number,
    price: Number
  }],
  totalAmount: Number,
  status: String (enum: ['Pending', 'Preparing', 'Ready', 'Delivered', 'Cancelled']),
  customerName: String,
  tableNumber: Number,
  createdAt: Date,
  updatedAt: Date
}
```

## 🧪 Testing

### Sample Data
The application includes a seed script that populates the database with:
- 15 sample menu items across all categories
- 10 sample orders with various statuses

Run the seed script:
```bash
cd backend
npm run seed
```

## 🔧 Available Scripts

### Backend Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run seed` - Seed database with sample data
- `npm test` - Run tests

### Frontend Scripts
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App





**Live Demo:**
- Frontend: [https://sparkly-sunflower-008f14.netlify.app]
- Backend API: [https://food-dashboard-h9pu.onrender.com/]
- Database: MongoDB Atlas
