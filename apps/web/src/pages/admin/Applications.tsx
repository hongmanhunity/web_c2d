import { FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '../../components/layout/AdminLayout';

interface Shop {
  id: number;
  name: string | null;
  slug: string | null;
  owner_id: number | null;
  status: string | null;
  created_at: string | null;
  owner_name?: string;
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '/api';
const ADMIN_API_URL = `${API_BASE_URL}/admin`;

export const AdminApplicationsPage: FC = () => {
  const navigate = useNavigate();
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState<number | null>(null);
  const [rejecting, setRejecting] = useState<number | null>(null);
  const [dashStats, setDashStats] = useState<{ pendingApplications: number; activeShops: number } | null>(null);

  useEffect(() => {
    // Check admin role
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
    } catch (e) {
      navigate('/login');
      return;
    }

    const fetchApplications = async () => {
      try {
        const token = localStorage.getItem('c2c_token');
        const [appRes, dashRes] = await Promise.all([
          fetch(`${ADMIN_API_URL}/applications`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${ADMIN_API_URL}/dashboard`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);
        if (appRes.ok) {
          const data = await appRes.json();
          setShops(data);
        }
        if (dashRes.ok) {
          setDashStats(await dashRes.json());
        }
      } catch (err) {
        console.error('Applications fetch error', err);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [navigate]);

  const handleApproveShop = async (shopId: number) => {
    setApproving(shopId);
    try {
      const token = localStorage.getItem('c2c_token');
      const res = await fetch(`${ADMIN_API_URL}/applications/${shopId}/approve`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (res.ok) {
        setShops(shops.filter(s => s.id !== shopId));
      }
    } catch (err) {
      console.error('Approve error', err);
    } finally {
      setApproving(null);
    }
  };

  const handleRejectShop = async (shopId: number) => {
    setRejecting(shopId);
    try {
      const token = localStorage.getItem('c2c_token');
      const res = await fetch(`${ADMIN_API_URL}/applications/${shopId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setShops(shops.filter((s) => s.id !== shopId));
      }
    } catch (err) {
      console.error('Reject error', err);
    } finally {
      setRejecting(null);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-64">
          <div className="animate-spin">
            <span className="material-symbols-outlined text-4xl text-red-600">hourglass_empty</span>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout pageTitle="Admin Panel">
      {/* Header Section */}
      <header className="mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0f1d25] tracking-tight font-['Plus_Jakarta_Sans']">
            Đơn đăng ký cửa hàng
          </h1>
          <p className="text-[#404751] mt-1 font-medium">Quản lý các ứng dụng đăng ký cửa hàng</p>
        </div>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-4 rounded-lg text-white">
          <p className="text-orange-100 text-sm">Chờ phê duyệt</p>
          <p className="text-3xl font-bold">{shops.length}</p>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-4 rounded-lg text-white">
          <p className="text-blue-100 text-sm">Đơn chờ (dashboard)</p>
          <p className="text-3xl font-bold">{dashStats?.pendingApplications ?? '—'}</p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 p-4 rounded-lg text-white">
          <p className="text-green-100 text-sm">Cửa hàng đang hoạt động</p>
          <p className="text-3xl font-bold">{dashStats?.activeShops ?? '—'}</p>
        </div>
      </div>

      {/* Applications List */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
        {shops.length === 0 ? (
          <div className="py-12 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                <span className="material-symbols-outlined text-4xl text-green-600">check_circle</span>
              </div>
            </div>
            <p className="text-slate-600 font-medium">Không có đơn chờ duyệt</p>
            <p className="text-slate-400 text-sm mt-1">Tất cả các ứng dụng đã được xử lý</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200">
                  <th className="text-left py-4 px-6 font-semibold text-slate-700">#ID</th>
                  <th className="text-left py-4 px-6 font-semibold text-slate-700">Tên cửa hàng</th>
                  <th className="text-left py-4 px-6 font-semibold text-slate-700">Slug</th>
                  <th className="text-left py-4 px-6 font-semibold text-slate-700">Chủ sở hữu</th>
                  <th className="text-left py-4 px-6 font-semibold text-slate-700">Trạng thái</th>
                  <th className="text-left py-4 px-6 font-semibold text-slate-700">Ngày tạo</th>
                  <th className="text-center py-4 px-6 font-semibold text-slate-700">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shops.map((shop) => (
                  <tr key={shop.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">
                        {shop.id}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div>
                        <p className="font-semibold text-slate-900">{shop.name || 'Chưa cập nhật'}</p>
                        <p className="text-xs text-slate-500 mt-1">Shop ID: {shop.id}</p>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-slate-600">
                      <code className="bg-slate-100 px-2 py-1 rounded text-xs">{shop.slug || '-'}</code>
                    </td>
                    <td className="py-4 px-6 text-slate-600">
                      {shop.owner_name || (shop.owner_id != null ? `#${shop.owner_id}` : '—')}
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-block bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-semibold">
                        {shop.status || 'pending'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-slate-600 text-sm">
                      {shop.created_at ? new Date(shop.created_at).toLocaleDateString('vi-VN', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit'
                      }) : 'N/A'}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex justify-center gap-2">
                        <button 
                          onClick={() => handleApproveShop(shop.id)}
                          disabled={approving === shop.id}
                          className="inline-flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {approving === shop.id ? (
                            <>
                              <span className="animate-spin material-symbols-outlined text-sm">hourglass_empty</span>
                            </>
                          ) : (
                            <>
                              <span className="material-symbols-outlined text-sm">check</span>
                              Phê duyệt
                            </>
                          )}
                        </button>
                        <button 
                          onClick={() => handleRejectShop(shop.id)}
                          disabled={rejecting === shop.id}
                          className="inline-flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {rejecting === shop.id ? (
                            <>
                              <span className="animate-spin material-symbols-outlined text-sm">hourglass_empty</span>
                            </>
                          ) : (
                            <>
                              <span className="material-symbols-outlined text-sm">close</span>
                              Từ chối
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminApplicationsPage;
