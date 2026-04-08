import { FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SellerLayout } from '../../components/layout/SellerLayout';

interface ShopOrder {
  id: number;
  user_id: number;
  shop_id: number;
  total_amount: number;
  status: string;
  payment_status: string;
  created_at: string;
  buyer_name?: string;
  items_count?: number;
}

const mockOrders: ShopOrder[] = [
  {
    id: 1,
    user_id: 1,
    shop_id: 1,
    total_amount: 299000,
    status: 'pending',
    payment_status: 'paid',
    created_at: '2026-04-08T10:00:00Z',
    buyer_name: 'Nguyễn Văn A',
    items_count: 2
  },
  {
    id: 2,
    user_id: 1,
    shop_id: 1,
    total_amount: 450000,
    status: 'confirmed',
    payment_status: 'paid',
    created_at: '2026-04-07T15:30:00Z',
    buyer_name: 'Trần Thị B',
    items_count: 3
  },
  {
    id: 3,
    user_id: 1,
    shop_id: 1,
    total_amount: 125000,
    status: 'shipped',
    payment_status: 'paid',
    created_at: '2026-04-06T08:00:00Z',
    buyer_name: 'Lê Văn C',
    items_count: 1
  },
  {
    id: 4,
    user_id: 1,
    shop_id: 1,
    total_amount: 599000,
    status: 'delivered',
    payment_status: 'paid',
    created_at: '2026-04-05T12:00:00Z',
    buyer_name: 'Phạm Thị D',
    items_count: 1
  },
];

export const SellerOrdersPage: FC = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<ShopOrder[]>(mockOrders);
  const [filterStatus, setFilterStatus] = useState('all');
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    const userStr = localStorage.getItem('c2c_user');
    if (!userStr) {
      navigate('/login');
      return;
    }

    try {
      const user = JSON.parse(userStr);
      if (!user.shop) {
        navigate('/marketplace');
      }
    } catch (e) {
      navigate('/login');
    }
  }, [navigate]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-orange-100 text-orange-700';
      case 'confirmed': return 'bg-blue-100 text-blue-700';
      case 'shipped': return 'bg-purple-100 text-purple-700';
      case 'delivered': return 'bg-green-100 text-green-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getNextStatus = (currentStatus: string) => {
    const flow = ['pending', 'confirmed', 'shipped', 'delivered'];
    const nextIndex = flow.indexOf(currentStatus) + 1;
    return nextIndex < flow.length ? flow[nextIndex] : currentStatus;
  };

  const handleUpdateStatus = async (orderId: number) => {
    setUpdatingId(orderId);
    const order = orders.find(o => o.id === orderId);
    if (order) {
      const newStatus = getNextStatus(order.status);
      setOrders(orders.map(o => 
        o.id === orderId ? { ...o, status: newStatus } : o
      ));
    }
    setUpdatingId(null);
  };

  const filteredOrders = filterStatus === 'all' 
    ? orders 
    : orders.filter(o => o.status === filterStatus);

  const stats = {
    pending: orders.filter(o => o.status === 'pending').length,
    confirmed: orders.filter(o => o.status === 'confirmed').length,
    shipped: orders.filter(o => o.status === 'shipped').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
  };

  return (
    <SellerLayout pageTitle="Quản lý đơn hàng">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Đơn hàng của tôi</h1>
        <p className="text-slate-600">Quản lý và theo dõi tất cả đơn hàng</p>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <p className="text-orange-600 text-sm font-medium">Chờ xác nhận</p>
          <p className="text-3xl font-bold text-orange-700 mt-2">{stats.pending}</p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-blue-600 text-sm font-medium">Đã xác nhận</p>
          <p className="text-3xl font-bold text-blue-700 mt-2">{stats.confirmed}</p>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <p className="text-purple-600 text-sm font-medium">Đã gửi</p>
          <p className="text-3xl font-bold text-purple-700 mt-2">{stats.shipped}</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-600 text-sm font-medium">Đã giao</p>
          <p className="text-3xl font-bold text-green-700 mt-2">{stats.delivered}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex gap-2">
        {['all', 'pending', 'confirmed', 'shipped', 'delivered'].map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filterStatus === status
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {status === 'all' ? 'Tất cả' : status === 'pending' ? 'Chờ xác nhận' : status === 'confirmed' ? 'Đã xác nhận' : status === 'shipped' ? 'Đã gửi' : 'Đã giao'}
          </button>
        ))}
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">#Đơn hàng</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Khách hàng</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Sản phẩm</th>
              <th className="text-right py-4 px-6 font-semibold text-slate-700">Tổng tiền</th>
              <th className="text-center py-4 px-6 font-semibold text-slate-700">Trạng thái</th>
              <th className="text-center py-4 px-6 font-semibold text-slate-700">Ngày tạo</th>
              <th className="text-center py-4 px-6 font-semibold text-slate-700">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredOrders.map((order) => (
              <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                <td className="py-4 px-6 font-semibold text-slate-900">#{order.id}</td>
                <td className="py-4 px-6 text-slate-700">{order.buyer_name}</td>
                <td className="py-4 px-6 text-slate-600 text-sm">{order.items_count} sản phẩm</td>
                <td className="py-4 px-6 text-right font-semibold text-slate-900">
                  {order.total_amount.toLocaleString('vi-VN')}₫
                </td>
                <td className="py-4 px-6 text-center">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                    {order.status === 'pending' ? 'Chờ xác nhận' : 
                     order.status === 'confirmed' ? 'Đã xác nhận' : 
                     order.status === 'shipped' ? 'Đã gửi' : 'Đã giao'}
                  </span>
                </td>
                <td className="py-4 px-6 text-center text-sm text-slate-600">
                  {new Date(order.created_at).toLocaleDateString('vi-VN')}
                </td>
                <td className="py-4 px-6 text-center flex gap-2 justify-center">
                  {order.status !== 'delivered' && order.status !== 'cancelled' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id)}
                      disabled={updatingId === order.id}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded transition-colors disabled:opacity-50"
                    >
                      {updatingId === order.id ? 'Cập nhật...' : 'Tiếp theo'}
                    </button>
                  )}
                  <button className="px-3 py-1 bg-slate-200 hover:bg-slate-300 text-slate-900 text-xs font-semibold rounded transition-colors">
                    Chi tiết
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredOrders.length === 0 && (
        <div className="text-center py-12">
          <span className="material-symbols-outlined text-4xl text-slate-300 block mb-4">folder_open</span>
          <p className="text-slate-600 font-medium">Không có đơn hàng nào</p>
        </div>
      )}
    </SellerLayout>
  );
};

export default SellerOrdersPage;
