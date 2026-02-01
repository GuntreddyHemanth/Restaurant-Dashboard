import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { X, Plus, Minus, ShoppingCart } from 'lucide-react';
import { menuAPI } from '../services/api';

const CreateOrderModal = ({ onClose, onSubmit, isLoading }) => {
  const [customerName, setCustomerName] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [orderItems, setOrderItems] = useState([]);

  // Fetch available menu items
  const { data: menuData, isLoading: menuLoading } = useQuery(
    'menuItemsForOrder',
    () => menuAPI.getAll({ available: true, limit: 100 }),
    {
      enabled: true,
    }
  );

  const availableItems = menuData?.data.menuItems || [];
 
  const addItemToOrder = (menuItem) => {
    const existingItem = orderItems.find(item => item.menuItem._id === menuItem._id);

    if (existingItem) {
      setOrderItems(prev =>
        prev.map(item =>
          item.menuItem._id === menuItem._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setOrderItems(prev => [...prev, {
        menuItem,
        quantity: 1,
        price: menuItem.price
      }]);
    }
  };

  const updateItemQuantity = (menuItemId, newQuantity) => {
    if (newQuantity <= 0) {
      setOrderItems(prev => prev.filter(item => item.menuItem._id !== menuItemId));
    } else {
      setOrderItems(prev =>
        prev.map(item =>
          item.menuItem._id === menuItemId
            ? { ...item, quantity: newQuantity }
            : item
        )
      );
    }
  };

  const removeItemFromOrder = (menuItemId) => {
    setOrderItems(prev => prev.filter(item => item.menuItem._id !== menuItemId));
  };

  const calculateTotal = () => {
    return orderItems.reduce((total, item) => total + (item.quantity * item.price), 0);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!customerName.trim()) {
      alert('Please enter customer name');
      return;
    }

    if (!tableNumber || tableNumber < 1) {
      alert('Please enter a valid table number');
      return;
    }

    if (orderItems.length === 0) {
      alert('Please add at least one item to the order');
      return;
    }

    const orderData = {
      customerName: customerName.trim(),
      tableNumber: parseInt(tableNumber),
      items: orderItems.map(item => ({
        menuItem: item.menuItem._id,
        quantity: item.quantity,
        price: item.price
      }))
    };

    onSubmit(orderData);
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Appetizer': 'bg-green-100 text-green-800',
      'Main Course': 'bg-blue-100 text-blue-800',
      'Dessert': 'bg-pink-100 text-pink-800',
      'Beverage': 'bg-yellow-100 text-yellow-800',
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <ShoppingCart className="mr-2" size={24} />
            Create New Order
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {/* Customer Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Customer Name *
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                className="input-field"
                placeholder="Enter customer name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Table Number *
              </label>
              <input
                type="number"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                required
                min="1"
                className="input-field"
                placeholder="Enter table number"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Menu Items Selection */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Available Menu Items</h3>
              {menuLoading ? (
                <div className="text-center py-4">Loading menu items...</div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {availableItems.map((item) => (
                    <div key={item._id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          {item.imageUrl && (
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="w-12 h-12 object-cover rounded"
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                          )}
                          <div>
                            <h4 className="font-medium text-gray-900">{item.name}</h4>
                            <p className="text-sm text-gray-500">{item.description}</p>
                            <div className="flex items-center space-x-2 mt-1">
                              <span className="text-sm font-medium text-green-600">${item.price.toFixed(2)}</span>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(item.category)}`}>
                                {item.category}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => addItemToOrder(item)}
                        className="btn-primary text-sm px-3 py-1"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Order Summary */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Order Summary</h3>
              {orderItems.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No items added yet. Select items from the menu.
                </div>
              ) : (
                <div className="space-y-3">
                  {orderItems.map((item) => (
                    <div key={item.menuItem._id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{item.menuItem.name}</h4>
                        <p className="text-sm text-gray-600">${item.price.toFixed(2)} each</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          type="button"
                          onClick={() => updateItemQuantity(item.menuItem._id, item.quantity - 1)}
                          className="p-1 text-gray-500 hover:text-gray-700"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateItemQuantity(item.menuItem._id, item.quantity + 1)}
                          className="p-1 text-gray-500 hover:text-gray-700"
                        >
                          <Plus size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItemFromOrder(item.menuItem._id)}
                          className="p-1 text-red-500 hover:text-red-700 ml-2"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="border-t pt-4 mt-4">
                    <div className="flex justify-between items-center text-lg font-bold">
                      <span>Total:</span>
                      <span className="text-green-600">${calculateTotal().toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-3 pt-6 border-t mt-6">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={isLoading || orderItems.length === 0}
            >
              {isLoading ? 'Creating Order...' : 'Create Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateOrderModal;