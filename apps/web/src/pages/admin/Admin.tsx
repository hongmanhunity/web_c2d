import { FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '../../components/layout/AdminLayout';

interface AdminStats {
  activeUsers: number;
  activeShops: number;
  pendingApplications: number;
}

interface PendingShop {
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

export const AdminDashboard: FC = () => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState('');
  const [stats, setStats] = useState<AdminStats>({
    activeUsers: 0,
    activeShops: 0,
    pendingApplications: 0
  });
  const [pendingShops, setPendingShops] = useState<PendingShop[]>([]);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState<number | null>(null);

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
        navigate('/'); // Redirect non-admins
        return;
      }
      setUserName(user.full_name || user.email.split('@')[0]);
    } catch (e) {
      navigate('/login');
      return;
    }

    // Fetch stats
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('c2c_token');
        const res = await fetch(`${ADMIN_API_URL}/dashboard`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (err) {
        console.error('Stats fetch error', err);
      }
    };

    // Fetch pending applications
    const fetchApplications = async () => {
      try {
        const token = localStorage.getItem('c2c_token');
        const res = await fetch(`${ADMIN_API_URL}/applications`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setPendingShops(data);
        }
      } catch (err) {
        console.error('Applications fetch error', err);
      }
    };

    Promise.all([fetchStats(), fetchApplications()]).finally(() => {
      setLoading(false);
    });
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
        // Remove from list
        setPendingShops(pendingShops.filter(s => s.id !== shopId));
        // Update stats
        setStats(prev => ({
          ...prev,
          pendingApplications: Math.max(0, prev.pendingApplications - 1),
          activeShops: prev.activeShops + 1
        }));
      }
    } catch (err) {
      console.error('Approve error', err);
    } finally {
      setApproving(null);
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
      <header className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0f1d25] tracking-tight font-['Plus_Jakarta_Sans']">
            Xin chào, {userName}! 👋
          </h1>
          <p className="text-[#404751] mt-1 font-medium">Tổng quan hệ thống quản lý nền tảng.</p>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Active Users Card */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-6 rounded-2xl text-white shadow-lg">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-blue-100 text-sm font-medium">Người dùng hoạt động</p>
              <h2 className="text-4xl font-bold mt-2">{stats.activeUsers}</h2>
            </div>
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-md">
              <span className="material-symbols-outlined text-2xl">people</span>
            </div>
          </div>
          <div className="text-blue-100 text-xs font-medium">Người dùng đang hoạt động</div>
        </div>

        {/* Active Shops Card */}
        <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 p-6 rounded-2xl text-white shadow-lg">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-emerald-100 text-sm font-medium">Cửa hàng hoạt động</p>
              <h2 className="text-4xl font-bold mt-2">{stats.activeShops}</h2>
            </div>
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-md">
              <span className="material-symbols-outlined text-2xl">storefront</span>
            </div>
          </div>
          <div className="text-emerald-100 text-xs font-medium">Cửa hàng được phê duyệt</div>
        </div>

        {/* Pending Applications Card */}
        <div className="bg-gradient-to-br from-orange-600 to-orange-700 p-6 rounded-2xl text-white shadow-lg">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-orange-100 text-sm font-medium">Đơn chờ phê duyệt</p>
              <h2 className="text-4xl font-bold mt-2">{stats.pendingApplications}</h2>
            </div>
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-md">
              <span className="material-symbols-outlined text-2xl">pending_actions</span>
            </div>
          </div>
          <div className="text-orange-100 text-xs font-medium">Cần xử lý ngay</div>
        </div>
      </div>

      {/* Pending Applications Section */}
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-100">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-[#0f1d25]">Đơn đăng ký cửa hàng chờ xử lý</h2>
            <p className="text-sm text-slate-500 mt-1">Những ứng dụng cửa hàng đang chờ phê duyệt</p>
          </div>
          <div className="text-right">
            <span className="inline-block bg-orange-100 text-orange-700 px-4 py-2 rounded-full text-sm font-semibold">
              {pendingShops.length} chờ xử lý
            </span>
          </div>
        </div>

        {pendingShops.length === 0 ? (
          <div className="py-12 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                <span className="material-symbols-outlined text-4xl text-green-600">check_circle</span>
              </div>
            </div>
            <p className="text-slate-600 font-medium">Không có đơn chờ phê duyệt</p>
            <p className="text-slate-400 text-sm mt-1">Tất cả các ứng dụng đã được xử lý</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Tên cửa hàng</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Slug</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Chủ cửa hàng</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Trạng thái</th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-700">Ngày tạo</th>
                  <th className="text-center py-3 px-4 font-semibold text-slate-700">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {pendingShops.map((shop) => (
                  <tr key={shop.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-4">
                      <div>
                        <p className="font-medium text-slate-900">{shop.name || 'N/A'}</p>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-slate-600 text-sm">{shop.slug || 'N/A'}</td>
                    <td className="py-4 px-4 text-slate-600 text-sm">
                      {shop.owner_name || (shop.owner_id != null ? `#${shop.owner_id}` : '—')}
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-block bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-semibold">
                        {shop.status || 'pending'}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-600 text-sm">
                      {shop.created_at ? new Date(shop.created_at).toLocaleDateString('vi-VN') : 'N/A'}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <button
                        onClick={() => handleApproveShop(shop.id)}
                        disabled={approving === shop.id}
                        className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {approving === shop.id ? (
                          <>
                            <span className="animate-spin material-symbols-outlined text-lg">hourglass_empty</span>
                            Phê duyệt...
                          </>
                        ) : (
                          <>
                            <span className="material-symbols-outlined">check</span>
                            Phê duyệt
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Info Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-100">
          <h3 className="text-lg font-bold text-[#0f1d25] mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined">info</span>
            Thông tin hệ thống
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-slate-600">Phiên bản hệ thống</span>
              <span className="font-semibold text-slate-900">v1.0.0-beta</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-slate-100">
              <span className="text-slate-600">Trạng thái API</span>
              <span className="inline-block bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-semibold">Hoạt động</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-slate-600">Cơ sở dữ liệu</span>
              <span className="inline-block bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-semibold">Kết nối</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-100">
          <h3 className="text-lg font-bold text-[#0f1d25] mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined">notifications</span>
            Cảnh báo & thông báo
          </h3>
          <div className="space-y-3 text-sm">
            <div className="flex gap-3 py-2 border-b border-slate-100">
              <div className="w-2 h-2 rounded-full bg-orange-500 mt-1 flex-shrink-0"></div>
              <div>
                <p className="font-medium text-slate-900">Có {stats.pendingApplications} đơn đăng ký chờ xử lý</p>
                <p className="text-slate-500 text-xs">Vui lòng kiểm tra phía dưới</p>
              </div>
            </div>
            <div className="flex gap-3 py-2">
              <div className="w-2 h-2 rounded-full bg-green-500 mt-1 flex-shrink-0"></div>
              <div>
                <p className="font-medium text-slate-900">Hệ thống đang hoạt động bình thường</p>
                <p className="text-slate-500 text-xs">Không có vấn đề nào được phát hiện</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
