import React from 'react';
import { X, User, MapPin, Clock, CreditCard } from 'lucide-react';

const OrderDetailsModal = ({ order, onClose, onStatusChange }) => {
  const getStatusColor = (status) => {
    const colors = {
      'Pending': 'status-pending',
      'Preparing': 'status-preparing',
      'Ready': 'status-ready',
      'Delivered': 'status-delivered',
      'Cancelled': 'status-cancelled',
    };
    return colors[status] || 'status-pending';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const statuses = ['Pending', 'Preparing', 'Ready', 'Delivered', 'Cancelled'];

  if (!order) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">
            Order #{order.orderNumber}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          {/* Order Header */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="flex items-center">
              <User className="text-gray-400 mr-3" size={20} />
              <div>
                <p className="text-sm text-gray-500">Customer</p>
                <p className="font-medium">{order.customerName}</p>
              </div>
            </div>

            <div className="flex items-center">
              <MapPin className="text-gray-400 mr-3" size={20} />
              <div>
                <p className="text-sm text-gray-500">Table</p>
                <p className="font-medium">Table {order.tableNumber}</p>
              </div>
            </div>

            <div className="flex items-center">
              <Clock className="text-gray-400 mr-3" size={20} />
              <div>
                <p className="text-sm text-gray-500">Order Time</p>
                <p className="font-medium">{formatDate(order.createdAt)}</p>
              </div>
            </div>
          </div>

          {/* Status Update */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Order Status
            </label>
            <div className="flex items-center space-x-4">
              <select
                value={order.status}
                onChange={(e) => onStatusChange(order._id, e.target.value)}
                className="input-field max-w-xs"
                disabled={order.status === 'Delivered' || order.status === 'Cancelled'}
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <span className={`status-badge ${getStatusColor(order.status)}`}>
                {order.status}
              </span>
            </div>
          </div>

          {/* Order Items */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Order Items</h3>
            <div className="space-y-4">
              {order.items.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-4">
                      {item.menuItem?.imageUrl && (
                        <img
                          src={item.menuItem.imageUrl}
                          alt={item.menuItem.name}
                          className="w-16 h-16 object-cover rounded-lg"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      )}
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {item.menuItem?.name || 'Unknown Item'}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {item.menuItem?.category || 'Unknown Category'}
                        </p>
                        {item.menuItem?.ingredients && (
                          <p className="text-xs text-gray-400 mt-1">
                            {item.menuItem.ingredients.join(', ')}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                    <p className="font-medium text-gray-900">
                      ${item.price.toFixed(2)} each
                    </p>
                    <p className="text-sm font-medium text-green-600">
                      ${(item.quantity * item.price).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="border-t pt-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <CreditCard className="text-gray-400 mr-3" size={20} />
                <span className="text-lg font-medium text-gray-900">Total Amount</span>
              </div>
              <span className="text-2xl font-bold text-green-600">
                ${order.totalAmount.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsModal;