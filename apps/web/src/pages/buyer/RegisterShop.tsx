import { FC, FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BuyerLayout } from '../../components/layout/BuyerLayout';
import { PRODUCT_API_URL } from '../../config/api';
import { mergeSellerContextIntoSession, readSessionUser } from '../../utils/sellerSession';

export const RegisterShopPage: FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('c2c_token');
    if (!token) {
      navigate('/login');
      return;
    }
    const user = readSessionUser();
    if (user?.role === 'admin') {
      navigate('/admin');
      return;
    }
    if (user?.shop) {
      navigate('/seller');
      return;
    }
    if (user?.pendingShop) {
      navigate('/marketplace');
    }
  }, [navigate]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const token = localStorage.getItem('c2c_token');
      const res = await fetch(`${PRODUCT_API_URL}/seller/shop-application`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, description }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const m = data.message;
        const text = Array.isArray(m) ? m.join(', ') : (m || 'Không gửi được đơn đăng ký');
        throw new Error(text);
      }
      await mergeSellerContextIntoSession();
      navigate('/marketplace');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra');
    } finally {
      setLoading(false);
    }
  };

  return (
    <BuyerLayout pageTitle="Đăng ký cửa hàng">
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-bold font-['Plus_Jakarta_Sans'] text-[#0f1d25] mb-2">
          Đăng ký mở cửa hàng
        </h1>
        <p className="text-sm text-slate-600 mb-8">
          Sau khi gửi, đơn của bạn sẽ được admin xem xét. Khi được duyệt, bạn sẽ thấy mục &quot;Cửa hàng&quot;
          trên thanh điều hướng để quản lý bán hàng.
        </p>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl text-sm text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-5 bg-white border border-slate-100 rounded-2xl p-8 shadow-sm">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Tên cửa hàng <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Ví dụ: Tiệm nhà Lan"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Giới thiệu ngắn (tuỳ chọn)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
              placeholder="Mô tả sản phẩm hoặc phong cách cửa hàng..."
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/marketplace')}
              className="flex-1 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Huỷ
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 rounded-xl bg-[#00629d] text-white text-sm font-semibold hover:bg-[#004e7c] disabled:opacity-60"
            >
              {loading ? 'Đang gửi...' : 'Gửi đơn đăng ký'}
            </button>
          </div>
        </form>
      </div>
    </BuyerLayout>
  );
};
