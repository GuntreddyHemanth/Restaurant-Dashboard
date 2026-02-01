import React from 'react';
import { Eye, Clock, User, MapPin } from 'lucide-react';

const OrderCard = ({ order, onStatusChange, onViewDetails }) => {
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

  return (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-gray-900">
              Order #{order.orderNumber}
            </h3>
            <span className={`status-badge ${getStatusColor(order.status)}`}>
              {order.status}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="flex items-center text-gray-600">
              <User size={16} className="mr-2" />
              <span className="text-sm">{order.customerName}</span>
            </div>

            <div className="flex items-center text-gray-600">
              <MapPin size={16} className="mr-2" />
              <span className="text-sm">Table {order.tableNumber}</span>
            </div>

            <div className="flex items-center text-gray-600">
              <Clock size={16} className="mr-2" />
              <span className="text-sm">{formatDate(order.createdAt)}</span>
            </div>
          </div>

          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-1">
              {order.items.length} item{order.items.length !== 1 ? 's' : ''}
            </p>
            <div className="flex flex-wrap gap-1">
              {order.items.slice(0, 3).map((item, index) => (
                <span
                  key={index}
                  className="inline-block bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded"
                >
                  {item.quantity}x {item.menuItem?.name || 'Unknown Item'}
                </span>
              ))}
              {order.items.length > 3 && (
                <span className="inline-block bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
                  +{order.items.length - 3} more
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xl font-bold text-green-600">
              ${order.totalAmount.toFixed(2)}
            </span>

            <div className="flex items-center space-x-2">
              <select
                value={order.status}
                onChange={(e) => onStatusChange(order._id, e.target.value)}
                className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={order.status === 'Delivered' || order.status === 'Cancelled'}
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <button
                onClick={() => onViewDetails(order)}
                className="btn-secondary text-sm px-3 py-1"
              >
                <Eye size={16} className="inline mr-1" />
                Details
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderCard;