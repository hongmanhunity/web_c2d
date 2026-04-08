import { FC, useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '../../components/layout/AdminLayout';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '/api';
const ADMIN_API_URL = `${API_BASE_URL}/admin`;

interface ReviewRow {
  id: number;
  user_id: number;
  product_id: number;
  rating: number;
  comment: string | null;
  created_at: string | null;
  product_name: string;
  reviewer_name: string;
}

export const AdminReviewsModerationPage: FC = () => {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterRating, setFilterRating] = useState<'all' | 'low'>('all');

  const loadReviews = useCallback(async () => {
    const token = localStorage.getItem('c2c_token');
    const res = await fetch(`${ADMIN_API_URL}/reviews`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setReviews(data);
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
        await loadReviews();
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadReviews]);

  const filteredReviews = reviews.filter((r) => {
    if (filterRating === 'low') return r.rating <= 2;
    return true;
  });

  if (loading && reviews.length === 0) {
    return (
      <AdminLayout pageTitle="Kiểm duyệt đánh giá">
        <div className="flex items-center justify-center min-h-64">
          <span className="material-symbols-outlined text-4xl text-slate-400 animate-spin">progress_activity</span>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout pageTitle="Kiểm duyệt đánh giá">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Đánh giá sản phẩm</h1>
        <p className="text-slate-600">
          Dữ liệu từ bảng reviews (product_db). Tên người dùng lấy từ auth_db theo user_id.
        </p>
      </header>

      <div className="mb-6 flex gap-2">
        <button
          type="button"
          onClick={() => setFilterRating('all')}
          className={`px-4 py-2 rounded-lg font-medium ${
            filterRating === 'all' ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-700'
          }`}
        >
          Tất cả
        </button>
        <button
          type="button"
          onClick={() => setFilterRating('low')}
          className={`px-4 py-2 rounded-lg font-medium ${
            filterRating === 'low' ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-700'
          }`}
        >
          Đánh giá thấp (≤2 sao)
        </button>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Người đánh giá</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Sản phẩm</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Sao</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Nội dung</th>
              <th className="text-left py-4 px-6 font-semibold text-slate-700">Ngày</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredReviews.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50">
                <td className="py-4 px-6 text-slate-800">{r.reviewer_name}</td>
                <td className="py-4 px-6">
                  <span className="font-medium text-slate-900">{r.product_name}</span>
                  <span className="text-xs text-slate-500 block">SP #{r.product_id}</span>
                </td>
                <td className="py-4 px-6">
                  <span className="font-semibold text-amber-600">{r.rating}</span> / 5
                </td>
                <td className="py-4 px-6 text-sm text-slate-700 max-w-md">{r.comment || '—'}</td>
                <td className="py-4 px-6 text-sm text-slate-600 whitespace-nowrap">
                  {r.created_at ? new Date(r.created_at).toLocaleString('vi-VN') : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredReviews.length === 0 && (
        <div className="text-center py-12 text-slate-600">Chưa có đánh giá nào.</div>
      )}
    </AdminLayout>
  );
};

export default AdminReviewsModerationPage;
