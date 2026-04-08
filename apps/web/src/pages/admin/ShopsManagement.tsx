import { FC, useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '../../components/layout/AdminLayout';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '/api';
const ADMIN_API_URL = `${API_BASE_URL}/admin`;

interface Shop {
  id: number;
  owner_id: number | null;
  name: string | null;
  slug: string | null;
  description: string | null;
  rating: number;
  status: string | null;
  created_at: string | null;
  owner_name: string;
}

export const AdminShopsManagementPage: FC = () => {
  const navigate = useNavigate();
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [actionId, setActionId] = useState<number | null>(null);

  const loadShops = useCallback(async () => {
    const token = localStorage.getItem('c2c_token');
    const qs = filterStatus === 'all' ? '' : `?status=${encodeURIComponent(filterStatus)}`;
    const res = await fetch(`${ADMIN_API_URL}/shops${qs}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setShops(data);
    }
  }, [filterStatus]);

  useEffect(() => {
    const userStr = localStorage.getItem('c2c_user');
    if (!userStr) {
      navigate('/login');
      return;
    }
    try {
      const user = JSON.parse(userStr);
      if (user.role !== 'admin') {
        navigate('/');
        return;
      }
    } catch {
      navigate('/login');
      return;
    }
  }, [navigate]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        await loadShops();
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadShops]);

  const handleApprove = async (shopId: number) => {
    setActionId(shopId);
    try {
      const token = localStorage.getItem('c2c_token');
      const res = await fetch(`${ADMIN_API_URL}/applications/${shopId}/approve`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) await loadShops();
    } finally {
      setActionId(null);
    }
  };

  const handleBanToggle = async (shopId: number, currentStatus: string | null) => {
    setActionId(shopId);
    try {
      const token = localStorage.getItem('c2c_token');
      const next = currentStatus === 'active' ? 'banned' : 'active';
      const res = await fetch(`${ADMIN_API_URL}/shops/${shopId}/status`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: next }),
      });
      if (res.ok) await loadShops();
    } finally {
      setActionId(null);
    }
  };

  const stats = {
    total: shops.length,
    active: shops.filter((s) => s.status === 'active').length,
    pending: shops.filter((s) => s.status === 'pending').length,
    banned: shops.filter((s) => s.status === 'banned').length,
  };

  if (loading && shops.length === 0) {
    return (
      <AdminLayout pageTitle="Quản lý cửa hàng">
        <div className="flex items-center justify-center min-h-64">
          <span className="material-symbols-outlined text-4xl text-slate-400 animate-spin">progress_activity</span>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout pageTitle="Quản lý cửa hàng">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Quản lý cửa hàng</h1>
        <p className="text-slate-600">Dữ liệu từ product_db — đồng bộ với đơn đăng ký và phê duyệt</p>
      </header>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
          <p className="text-slate-600 text-sm font-medium">Tổng cửa hàng</p>
          <p className="text-3xl font-bold text-slate-700 mt-2">{stats.total}</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-600 text-sm font-medium">Hoạt động</p>
          <p className="text-3xl font-bold text-green-700 mt-2">{stats.active}</p>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <p className="text-orange-600 text-sm font-medium">Chờ duyệt</p>
          <p className="text-3xl font-bold text-orange-700 mt-2">{stats.pending}</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600 text-sm font-medium">Bị cấm</p>
          <p className="text-3xl font-bold text-red-700 mt-2">{stats.banned}</p>
        </div>
      </div>

      <div className="mb-6 flex gap-2">
        {['all', 'active', 'pending', 'banned'].map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filterStatus === status
                ? 'bg-red-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {status === 'all' ? 'Tất cả' : status === 'active' ? 'Hoạt động' : status === 'pending' ? 'Chờ duyệt' : 'Bị cấm'}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Cửa hàng</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Chủ cửa hàng</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Slug</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Rating</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Trạng thái</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Ngày tạo</th>
              <th className="text-center py-4 px-6 font-semibold text-slate-700">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {shops.map((shop) => (
              <tr key={shop.id} className="hover:bg-slate-50 transition-colors">
                <td className="py-4 px-6">
                  <div>
                    <p className="font-semibold text-slate-900">{shop.name}</p>
                    <p className="text-xs text-slate-500 line-clamp-2">
                      {shop.description ? `${shop.description.slice(0, 80)}${shop.description.length > 80 ? '…' : ''}` : '—'}
                    </p>
                  </div>
                </td>
                <td className="py-4 px-6 text-slate-700">{shop.owner_name}</td>
                <td className="py-4 px-6 text-slate-600 text-sm">
                  <code className="bg-slate-100 px-2 py-1 rounded">{shop.slug}</code>
                </td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-yellow-500 text-lg">star</span>
                    <span className="font-semibold text-slate-900">{shop.rating}</span>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      shop.status === 'active'
                        ? 'bg-green-100 text-green-700'
                        : shop.status === 'pending'
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {shop.status === 'active' ? 'Hoạt động' : shop.status === 'pending' ? 'Chờ duyệt' : 'Bị cấm'}
                  </span>
                </td>
                <td className="py-4 px-6 text-sm text-slate-600">
                  {shop.created_at ? new Date(shop.created_at).toLocaleDateString('vi-VN') : '—'}
                </td>
                <td className="py-4 px-6 text-center">
                  <div className="flex gap-2 justify-center flex-wrap">
                    {shop.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => handleApprove(shop.id)}
                        disabled={actionId === shop.id}
                        className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold rounded transition-colors disabled:opacity-50"
                      >
                        {actionId === shop.id ? '…' : 'Duyệt'}
                      </button>
                    )}
                    {(shop.status === 'active' || shop.status === 'banned') && (
                      <button
                        type="button"
                        onClick={() => handleBanToggle(shop.id, shop.status)}
                        disabled={actionId === shop.id}
                        className={`px-3 py-1 rounded text-xs font-semibold transition-colors disabled:opacity-50 ${
                          shop.status === 'active'
                            ? 'bg-red-600 hover:bg-red-700 text-white'
                            : 'bg-gray-600 hover:bg-gray-700 text-white'
                        }`}
                      >
                        {actionId === shop.id ? '…' : shop.status === 'active' ? 'Cấm' : 'Mở cấm'}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {shops.length === 0 && (
        <div className="text-center py-12">
          <span className="material-symbols-outlined text-4xl text-slate-300 block mb-4">store</span>
          <p className="text-slate-600 font-medium">Không tìm thấy cửa hàng nào</p>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminShopsManagementPage;
