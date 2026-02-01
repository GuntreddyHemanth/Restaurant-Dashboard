import React from 'react';
import { Edit, Trash2, Eye, EyeOff, Clock } from 'lucide-react';

const MenuItemCard = ({ item, onEdit, onDelete, onToggleAvailability }) => {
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
    <div className="card hover:shadow-lg transition-shadow">
      {item.imageUrl && (
        <img
          src={item.imageUrl}
          alt={item.name}
          className="w-full h-48 object-cover rounded-t-lg"
          onError={(e) => {
            e.target.style.display = 'none';
          }}
        />
      )}

      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-gray-900 truncate">
            {item.name}
          </h3>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(item.category)}`}>
            {item.category}
          </span>
        </div>

        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {item.description}
        </p>

        <div className="flex items-center justify-between mb-3">
          <span className="text-xl font-bold text-green-600">
            ${item.price.toFixed(2)}
          </span>
          <div className="flex items-center text-gray-500 text-sm">
            <Clock size={14} className="mr-1" />
            {item.preparationTime} min
          </div>
        </div>

        {item.ingredients && item.ingredients.length > 0 && (
          <div className="mb-3">
            <p className="text-xs text-gray-500 mb-1">Ingredients:</p>
            <p className="text-sm text-gray-700 line-clamp-1">
              {item.ingredients.join(', ')}
            </p>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onToggleAvailability(item._id)}
              className={`p-2 rounded-lg transition-colors ${
                item.isAvailable
                  ? 'text-green-600 hover:bg-green-50'
                  : 'text-red-600 hover:bg-red-50'
              }`}
              title={item.isAvailable ? 'Mark as unavailable' : 'Mark as available'}
            >
              {item.isAvailable ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>

            <button
              onClick={() => onEdit(item)}
              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Edit item"
            >
              <Edit size={18} />
            </button>

            <button
              onClick={() => onDelete(item._id)}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete item"
            >
              <Trash2 size={18} />
            </button>
          </div>

          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
            item.isAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {item.isAvailable ? 'Available' : 'Unavailable'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MenuItemCard;