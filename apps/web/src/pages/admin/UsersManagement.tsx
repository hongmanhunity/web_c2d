import { FC, useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '../../components/layout/AdminLayout';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '/api';
const ADMIN_API_URL = `${API_BASE_URL}/admin`;

interface User {
  id: number;
  email: string;
  full_name: string | null;
  phone: string | null;
  role: string | null;
  status: string | null;
  created_at: string | null;
}

export const AdminUsersManagementPage: FC = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterRole, setFilterRole] = useState('all');
  const [searchEmail, setSearchEmail] = useState('');
  const [actionId, setActionId] = useState<number | null>(null);

  const loadUsers = useCallback(async () => {
    const token = localStorage.getItem('c2c_token');
    const res = await fetch(`${ADMIN_API_URL}/users`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setUsers(data);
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
      if (user.role !== 'admin') {
        navigate('/');
      }
    } catch (e) {
      navigate('/login');
    }
  }, [navigate]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        await loadUsers();
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadUsers]);

  const handleToggleStatus = async (userId: number) => {
    setActionId(userId);
    const user = users.find((u) => u.id === userId);
    if (user) {
      const newStatus = user.status === 'active' ? 'blocked' : 'active';
      try {
        const token = localStorage.getItem('c2c_token');
        const res = await fetch(`${ADMIN_API_URL}/users/${userId}/status`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status: newStatus }),
        });
        if (res.ok) await loadUsers();
      } catch {
        /* ignore */
      }
    }
    setActionId(null);
  };

  const filteredUsers = users.filter((u) => {
    const statusMatch = filterStatus === 'all' || u.status === filterStatus;
    const roleMatch = filterRole === 'all' || u.role === filterRole;
    const name = (u.full_name || '').toLowerCase();
    const emailMatch =
      u.email.toLowerCase().includes(searchEmail.toLowerCase()) || name.includes(searchEmail.toLowerCase());
    return statusMatch && roleMatch && emailMatch;
  });

  const stats = {
    total: users.length,
    active: users.filter((u) => u.status === 'active').length,
    blocked: users.filter((u) => u.status === 'blocked').length,
    admin: users.filter((u) => u.role === 'admin').length,
  };

  if (loading && users.length === 0) {
    return (
      <AdminLayout pageTitle="Quản lý người dùng">
        <div className="flex items-center justify-center min-h-64">
          <span className="material-symbols-outlined text-4xl text-slate-400 animate-spin">progress_activity</span>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout pageTitle="Quản lý người dùng">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Quản lý người dùng</h1>
        <p className="text-slate-600">Dữ liệu từ auth_db</p>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-blue-600 text-sm font-medium">Tổng người dùng</p>
          <p className="text-3xl font-bold text-blue-700 mt-2">{stats.total}</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-600 text-sm font-medium">Đang hoạt động</p>
          <p className="text-3xl font-bold text-green-700 mt-2">{stats.active}</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600 text-sm font-medium">Bị khóa</p>
          <p className="text-3xl font-bold text-red-700 mt-2">{stats.blocked}</p>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <p className="text-purple-600 text-sm font-medium">Quản trị viên</p>
          <p className="text-3xl font-bold text-purple-700 mt-2">{stats.admin}</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-lg border border-slate-200 p-4 mb-6 flex gap-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Tìm kiếm email hoặc tên..."
            value={searchEmail}
            onChange={(e) => setSearchEmail(e.target.value)}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="active">Hoạt động</option>
          <option value="blocked">Bị khóa</option>
        </select>
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
        >
          <option value="all">Tất cả vai trò</option>
          <option value="user">Người dùng</option>
          <option value="admin">Quản trị viên</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">ID</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Thông tin</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Email</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Vai trò</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Trạng thái</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Ngày tạo</th>
              <th className="text-center py-4 px-6 font-semibold text-slate-700">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredUsers.map((user) => (
              <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                <td className="py-4 px-6 font-semibold text-slate-900">#{user.id}</td>
                <td className="py-4 px-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                      {(user.full_name || user.email)[0]?.toUpperCase() || '?'}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{user.full_name || user.email}</p>
                      <p className="text-xs text-slate-500">{user.phone || '—'}</p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-6 text-slate-700 text-sm">{user.email}</td>
                <td className="py-4 px-6">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    user.role === 'admin'
                      ? 'bg-purple-100 text-purple-700'
                      : 'bg-slate-100 text-slate-700'
                  }`}>
                    {user.role === 'admin' ? 'Admin' : 'Người dùng'}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    user.status === 'active'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {user.status === 'active' ? 'Hoạt động' : 'Bị khóa'}
                  </span>
                </td>
                <td className="py-4 px-6 text-sm text-slate-600">
                  {user.created_at ? new Date(user.created_at).toLocaleDateString('vi-VN') : '—'}
                </td>
                <td className="py-4 px-6 text-center">
                  <button
                    onClick={() => handleToggleStatus(user.id)}
                    disabled={actionId === user.id}
                    className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                      user.status === 'active'
                        ? 'bg-red-600 hover:bg-red-700 text-white'
                        : 'bg-green-600 hover:bg-green-700 text-white'
                    } disabled:opacity-50`}
                  >
                    {actionId === user.id ? 'Xử lý...' : user.status === 'active' ? 'Khóa' : 'Mở khóa'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredUsers.length === 0 && (
        <div className="text-center py-12">
          <span className="material-symbols-outlined text-4xl text-slate-300 block mb-4">people</span>
          <p className="text-slate-600 font-medium">Không tìm thấy người dùng nào</p>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminUsersManagementPage;
