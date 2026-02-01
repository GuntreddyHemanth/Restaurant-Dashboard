import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-hot-toast';
import { Plus } from 'lucide-react';
import { orderAPI, menuAPI } from '../services/api';
import OrderCard from '../components/OrderCard';
import OrderDetailsModal from '../components/OrderDetailsModal';
import CreateOrderModal from '../components/CreateOrderModal';
import LoadingSpinner from '../components/LoadingSpinner';

const OrdersDashboard = () => {
  const [selectedStatus, setSelectedStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const queryClient = useQueryClient();

  // Fetch orders
  const { data: ordersData, isLoading, error } = useQuery(
    ['orders', { page: currentPage, status: selectedStatus }],
    () => orderAPI.getAll({
      page: currentPage,
      limit: 10,
      status: selectedStatus || undefined,
    }),
    {
      keepPreviousData: true,
    }
  );

  // Update order status mutation
  const updateStatusMutation = useMutation(
    ({ id, status }) => orderAPI.updateStatus(id, status),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('orders');
        toast.success('Order status updated successfully');
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to update order status');
      },
    }
  );

  // Create order mutation
  const createOrderMutation = useMutation(orderAPI.create, {
    onSuccess: () => {
      queryClient.invalidateQueries('orders');
      toast.success('Order created successfully');
      setIsCreateModalOpen(false);
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to create order');
    },
  });

  const handleStatusChange = (orderId, newStatus) => {
    updateStatusMutation.mutate({ id: orderId, status: newStatus });
  };

  const handleViewDetails = (order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedOrder(null);
  };

  const handleCreateOrder = () => {
    setIsCreateModalOpen(true);
  };

  const handleCreateModalClose = () => {
    setIsCreateModalOpen(false);
  };

  const handleOrderSubmit = (orderData) => {
    createOrderMutation.mutate(orderData);
  };

  const statuses = ['Pending', 'Preparing', 'Ready', 'Delivered', 'Cancelled'];

  // Calculate order statistics
  const stats = React.useMemo(() => {
    if (!ordersData?.data?.orders) return {};

    const total = ordersData.data.orders.length;
    const pending = ordersData.data.orders.filter(order => order.status === 'Pending').length;
    const preparing = ordersData.data.orders.filter(order => order.status === 'Preparing').length;
    const ready = ordersData.data.orders.filter(order => order.status === 'Ready').length;

    return { total, pending, preparing, ready };
  }, [ordersData]);

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Error loading orders: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Orders Dashboard</h1>
        <button
          onClick={handleCreateOrder}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus size={20} />
          <span>Create Order</span>
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total || 0}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <span className="text-blue-600 text-xl">📋</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pending || 0}</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full">
              <span className="text-yellow-600 text-xl">⏳</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Preparing</p>
              <p className="text-2xl font-bold text-blue-600">{stats.preparing || 0}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <span className="text-blue-600 text-xl">👨‍🍳</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Ready</p>
              <p className="text-2xl font-bold text-green-600">{stats.ready || 0}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <span className="text-green-600 text-xl">✅</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="input-field max-w-xs"
            >
              <option value="">All Orders</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                setSelectedStatus('');
                setCurrentPage(1);
              }}
              className="btn-secondary"
            >
              Clear Filter
            </button>
          </div>
        </div>
      </div>

      {/* Orders List */}
      {isLoading ? (
        <LoadingSpinner message="Loading orders..." />
      ) : (
        <>
          <div className="space-y-4">
            {ordersData?.data.orders?.map((order) => (
              <OrderCard
                key={order._id}
                order={order}
                onStatusChange={handleStatusChange}
                onViewDetails={handleViewDetails}
              />
            ))}
          </div>

          {/* Pagination */}
          {ordersData?.pagination && (
            <div className="flex justify-center space-x-2 mt-8">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="btn-secondary disabled:opacity-50"
              >
                Previous
              </button>

              {Array.from({ length: ordersData.pagination.pages }, (_, i) => i + 1).map((page) => (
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
                onClick={() => setCurrentPage(Math.min(ordersData.pagination.pages, currentPage + 1))}
                disabled={currentPage === ordersData.pagination.pages}
                className="btn-secondary disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}

          {ordersData?.orders?.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">No orders found</p>
            </div>
          )}
        </>
      )}

      {/* Order Details Modal */}
      {isModalOpen && selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={handleModalClose}
          onStatusChange={handleStatusChange}
        />
      )}

      {/* Create Order Modal */}
      {isCreateModalOpen && (
        <CreateOrderModal
          onClose={handleCreateModalClose}
          onSubmit={handleOrderSubmit}
          isLoading={createOrderMutation.isLoading}
        />
      )}
    </div>
  );
};

export default OrdersDashboard;