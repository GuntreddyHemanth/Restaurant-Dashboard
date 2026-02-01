import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-hot-toast';
import { Search, Plus, Edit, Trash2, Eye, EyeOff } from 'lucide-react';
import { menuAPI } from '../services/api';
import useDebounce from '../hooks/useDebounce';
import MenuItemModal from '../components/MenuItemModal';
import MenuItemCard from '../components/MenuItemCard';
import LoadingSpinner from '../components/LoadingSpinner';

const MenuManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const queryClient = useQueryClient();
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Fetch menu items
  const { data: menuData, isLoading, error } = useQuery(
    ['menuItems', { page: currentPage, category: selectedCategory, available: availabilityFilter }],
    () => menuAPI.getAll({
      page: currentPage,
      limit: 12,
      category: selectedCategory || undefined,
      available: availabilityFilter || undefined,
    }),
    {
      keepPreviousData: true,
    }
  );
 
  // Search menu items
  const { data: searchData, isLoading: isSearching } = useQuery(
    ['searchMenu', debouncedSearchTerm],
    () => menuAPI.search(debouncedSearchTerm),
    {
      enabled: debouncedSearchTerm.length > 0,
    }
  );

  const displayData =  searchData || menuData;
  console.log(displayData)
  const isLoadingData = isSearching || isLoading;

  // Mutations
  const deleteMutation = useMutation(menuAPI.delete, {
    onSuccess: () => {
      queryClient.invalidateQueries('menuItems');
      toast.success('Menu item deleted successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to delete menu item');
    },
  });

  const toggleAvailabilityMutation = useMutation(menuAPI.toggleAvailability, {
    onSuccess: () => {
      queryClient.invalidateQueries('menuItems');
    },
    onError: (error) => {
      toast.error('Failed to update availability');
    },
  });

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this menu item?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleToggleAvailability = (id) => {
    toggleAvailabilityMutation.mutate(id);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleModalSuccess = () => {
    queryClient.invalidateQueries('menuItems');
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const categories = ['Appetizer', 'Main Course', 'Dessert', 'Beverage'];

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Error loading menu items: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Menu Management</h1>
        <button
          onClick={handleAddNew}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Add Menu Item</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search menu items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="input-field"
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            className="input-field"
          >
            <option value="">All Items</option>
            <option value="true">Available</option>
            <option value="false">Unavailable</option>
          </select>

          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('');
              setAvailabilityFilter('');
              setCurrentPage(1);
            }}
            className="btn-secondary"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Menu Items Grid */}
      {isLoadingData ? (
        <LoadingSpinner />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayData?.data.menuItems?.map((item) => (
              <MenuItemCard
                key={item._id}
                item={item}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggleAvailability={handleToggleAvailability}
              />
            ))}
          </div>

          {/* Pagination */}
          {menuData?.pagination && !searchData && (
            <div className="flex justify-center space-x-2 mt-8">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="btn-secondary disabled:opacity-50"
              >
                Previous
              </button>

              {Array.from({ length: menuData.pagination.pages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-2 rounded-lg ${
                    page === currentPage
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage(Math.min(menuData.pagination.pages, currentPage + 1))}
                disabled={currentPage === menuData.pagination.pages}
                className="btn-secondary disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}

          {displayData?.menuItems?.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">No menu items found</p>
            </div>
          )}
        </>
      )}

      {/* Modal */}
      {isModalOpen && (
        <MenuItemModal
          item={editingItem}
          onClose={handleModalClose}
          onSuccess={handleModalSuccess}
        />
      )}
    </div>
  );
};

export default MenuManagement;