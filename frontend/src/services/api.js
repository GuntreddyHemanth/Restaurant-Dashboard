import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth tokens if needed
api.interceptors.request.use(
  (config) => {
    // Add auth token here if implemented
    // const token = localStorage.getItem('token');
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      console.error('Unauthorized access');
    }
    return Promise.reject(error);
  }
);

export const menuAPI = {
  // Get all menu items with filters
  getAll: (params = {}) => api.get('/menu', { params }),

  // Search menu items
  search: (query) => api.get('/menu/search', { params: { q: query } }),

  // Get single menu item
  getById: (id) => api.get(`/menu/${id}`),

  // Create new menu item
  create: (data) => api.post('/menu', data),

  // Update menu item
  update: (id, data) => api.put(`/menu/${id}`, data),

  // Delete menu item
  delete: (id) => api.delete(`/menu/${id}`),

  // Toggle availability
  toggleAvailability: (id) => api.patch(`/menu/${id}/availability`),
};

export const orderAPI = {
  // Get all orders with filters
  getAll: (params = {}) => api.get('/orders', { params }),

  // Get single order
  getById: (id) => api.get(`/orders/${id}`),

  // Create new order
  create: (data) => api.post('/orders', data),

  // Update order status
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),

  // Get top selling items
  getTopSelling: () => api.get('/orders/analytics/top-selling'),
};

export default api;