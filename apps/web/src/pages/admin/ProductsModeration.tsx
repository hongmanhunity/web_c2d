import { FC, useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '../../components/layout/AdminLayout';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '/api';
const ADMIN_API_URL = `${API_BASE_URL}/admin`;

interface ProductRow {
  id: number;
  name: string;
  status: string;
  shop_id: number;
  shop_name: string;
  created_at: string | null;
  base_price: number;
}

export const AdminProductsModerationPage: FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [actionId, setActionId] = useState<number | null>(null);

  const loadProducts = useCallback(async () => {
    const token = localStorage.getItem('c2c_token');
    const res = await fetch(`${ADMIN_API_URL}/products`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setProducts(data);
    }
  }, []);

  useEffect(() => {
    const userStr = localStorage.getItem('c2c_user');
    if (!userStr) {
      navigate('/login');
      return;
    }
    try {
      const user = JSON.parse(userStr);
      if (user.role !== 'admin') navigate('/');
    } catch {
      navigate('/login');
    }
  }, [navigate]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        await loadProducts();
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadProducts]);

  const setStatus = async (productId: number, status: string) => {
    setActionId(productId);
    try {
      const token = localStorage.getItem('c2c_token');
      const res = await fetch(`${ADMIN_API_URL}/products/${productId}/status`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) await loadProducts();
    } finally {
      setActionId(null);
    }
  };

  const filteredProducts =
    filterStatus === 'all' ? products : products.filter((p) => p.status === filterStatus);

  const stats = {
    total: products.length,
    active: products.filter((p) => p.status === 'active').length,
    hidden: products.filter((p) => p.status === 'hidden').length,
    banned: products.filter((p) => p.status === 'banned').length,
  };

  const labelForStatus = (s: string) => {
    if (s === 'active') return 'Hoạt động';
    if (s === 'hidden') return 'Đã ẩn';
    if (s === 'banned') return 'Bị cấm';
    return s;
  };

  if (loading && products.length === 0) {
    return (
      <AdminLayout pageTitle="Kiểm duyệt sản phẩm">
        <div className="flex items-center justify-center min-h-64">
          <span className="material-symbols-outlined text-4xl text-slate-400 animate-spin">progress_activity</span>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout pageTitle="Kiểm duyệt sản phẩm">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Kiểm duyệt sản phẩm</h1>
        <p className="text-slate-600">Dữ liệu từ product_db (trạng thái: active / hidden / banned)</p>
      </header>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
          <p className="text-slate-600 text-sm font-medium">Tổng sản phẩm</p>
          <p className="text-3xl font-bold text-slate-700 mt-2">{stats.total}</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-600 text-sm font-medium">Hoạt động</p>
          <p className="text-3xl font-bold text-green-700 mt-2">{stats.active}</p>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <p className="text-orange-600 text-sm font-medium">Đã ẩn</p>
          <p className="text-3xl font-bold text-orange-700 mt-2">{stats.hidden}</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600 text-sm font-medium">Bị cấm</p>
          <p className="text-3xl font-bold text-red-700 mt-2">{stats.banned}</p>
        </div>
      </div>

      <div className="mb-6 flex gap-2 flex-wrap">
        {['all', 'active', 'hidden', 'banned'].map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filterStatus === status
                ? 'bg-red-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {status === 'all' ? 'Tất cả' : labelForStatus(status)}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden overflow-x-auto">
        <table className="w-full min-w-[800px]">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Sản phẩm</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Cửa hàng</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Giá</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Trạng thái</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Ngày tạo</th>
              <th className="text-center py-4 px-6 font-semibold text-slate-700">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredProducts.map((product) => (
              <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                <td className="py-4 px-6">
                  <div>
                    <p className="font-semibold text-slate-900">{product.name}</p>
                    <p className="text-xs text-slate-500">ID: {product.id}</p>
                  </div>
                </td>
                <td className="py-4 px-6 text-slate-700">{product.shop_name}</td>
                <td className="py-4 px-6 text-sm text-slate-600">
                  {product.base_price.toLocaleString('vi-VN')}₫
                </td>
                <td className="py-4 px-6">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      product.status === 'active'
                        ? 'bg-green-100 text-green-700'
                        : product.status === 'hidden'
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {labelForStatus(product.status)}
                  </span>
                </td>
                <td className="py-4 px-6 text-sm text-slate-600">
                  {product.created_at ? new Date(product.created_at).toLocaleDateString('vi-VN') : '—'}
                </td>
                <td className="py-4 px-6 text-center">
                  <div className="flex gap-2 justify-center flex-wrap">
                    {product.status !== 'active' && (
                      <button
                        type="button"
                        onClick={() => setStatus(product.id, 'active')}
                        disabled={actionId === product.id}
                        className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold rounded disabled:opacity-50"
                      >
                        Hiển thị
                      </button>
                    )}
                    {product.status !== 'hidden' && product.status !== 'banned' && (
                      <button
                        type="button"
                        onClick={() => setStatus(product.id, 'hidden')}
                        disabled={actionId === product.id}
                        className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded disabled:opacity-50"
                      >
                        Ẩn
                      </button>
                    )}
                    {product.status !== 'banned' && (
                      <button
                        type="button"
                        onClick={() => setStatus(product.id, 'banned')}
                        disabled={actionId === product.id}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded disabled:opacity-50"
                      >
                        Cấm
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <span className="material-symbols-outlined text-4xl text-slate-300 block mb-4">inventory_2</span>
          <p className="text-slate-600 font-medium">Không có sản phẩm nào</p>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminProductsModerationPage;
