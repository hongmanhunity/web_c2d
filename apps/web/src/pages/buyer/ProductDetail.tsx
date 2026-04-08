import { FC, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BuyerLayout } from '../../components/layout/BuyerLayout';
import { normalizeProductAssetUrls, PRODUCT_API_URL } from '../../config/api';

interface Product {
  id: number;
  name: string;
  base_price: number;
  rating: number;
  sold_count: number;
  description: string;
  thumbnail_url: string | null;
  images: string[];
  shop: {
    id: number;
    name: string;
    rating: number;
  };
}

export const ProductDetailPage: FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const productId = id ? parseInt(id, 10) : NaN;
  const [product, setProduct] = useState<Product | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [showReportModal, setShowReportModal] = useState(false);

  useEffect(() => {
    if (Number.isNaN(productId)) {
      setLoadError('Sản phẩm không hợp lệ');
      return;
    }
    let cancelled = false;
    (async () => {
      setLoadError(null);
      try {
        const res = await fetch(`${PRODUCT_API_URL}/${productId}`);
        if (!res.ok) {
          if (!cancelled) setLoadError('Không tìm thấy sản phẩm');
          return;
        }
        const raw = await res.json();
        const p = normalizeProductAssetUrls(raw);
        const imgs = (p.images as Array<{ image_url?: string }> | undefined)?.map((i) => i.image_url || '').filter(Boolean) || [];
        const shop = p.shop as { id?: number; name?: string; rating?: unknown } | undefined;
        if (!cancelled) {
          setProduct({
            id: p.id as number,
            name: p.name as string,
            base_price: Number(p.base_price),
            rating: Number(p.rating ?? 0),
            sold_count: Number(p.sold_count ?? 0),
            description: (p.description as string) || '',
            thumbnail_url: (p.thumbnail_url as string | null) || imgs[0] || null,
            images: imgs.length ? imgs : [(p.thumbnail_url as string) || ''].filter(Boolean),
            shop: {
              id: Number(shop?.id ?? 0),
              name: shop?.name ?? '—',
              rating: Number(shop?.rating ?? 0),
            },
          });
        }
      } catch {
        if (!cancelled) setLoadError('Lỗi tải sản phẩm');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [productId]);

  if (loadError) {
    return (
      <BuyerLayout>
        <div className="text-center py-20 text-slate-600">
          <p className="mb-4">{loadError}</p>
          <button type="button" onClick={() => navigate('/marketplace')} className="text-blue-600 hover:underline">
            Về marketplace
          </button>
        </div>
      </BuyerLayout>
    );
  }

  if (!product) {
    return (
      <BuyerLayout>
        <div className="text-center py-20 text-slate-600">Đang tải...</div>
      </BuyerLayout>
    );
  }

  return (
    <BuyerLayout>
      <div className="mb-4">
        <button 
          onClick={() => navigate('/marketplace')}
          className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-sm"
        >
          <span className="material-symbols-outlined text-lg">chevron_left</span>
          Quay lại
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Product Images */}
        <div className="lg:col-span-1 order-2 lg:order-1">
          <div className="bg-slate-100 rounded-lg aspect-square mb-4 overflow-hidden">
            <img 
              src={product.thumbnail_url || 'https://via.placeholder.com/400x400'} 
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {product.images.map((img, idx) => (
              <div key={idx} className="bg-slate-100 rounded-lg aspect-square cursor-pointer hover:ring-2 hover:ring-blue-500">
                <img src={img} alt={`${product.name} ${idx}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="lg:col-span-2 order-1 lg:order-2">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">{product.name}</h1>
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="material-symbols-outlined text-lg text-yellow-500">
                    {i < Math.floor(product.rating) ? 'star' : 'star_border'}
                  </span>
                ))}
              </div>
              <span className="text-slate-600">({product.sold_count.toLocaleString()} bán)</span>
            </div>

            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-4xl font-bold text-red-600">
                {(product.base_price * 0.9).toLocaleString('vi-VN')}₫
              </span>
              <span className="line-through text-slate-500 text-lg">
                {product.base_price.toLocaleString('vi-VN')}₫
              </span>
              <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-sm font-semibold">-10%</span>
            </div>
          </div>

          {/* Shop Info */}
          <div className="bg-slate-50 rounded-lg p-4 mb-6 border border-slate-200">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-slate-600 mb-1">Bán bởi</p>
                <p className="text-lg font-semibold text-slate-900">{product.shop.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className="material-symbols-outlined text-xs text-yellow-500">star</span>
                    ))}
                  </div>
                  <span className="text-sm text-slate-600">{product.shop.rating}</span>
                </div>
              </div>
              <button className="px-6 py-2 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-lg font-medium transition-colors">
                Xem cửa hàng
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="mb-6 p-4 bg-white border border-slate-200 rounded-lg">
            <h3 className="font-bold text-slate-900 mb-2">Chi tiết sản phẩm</h3>
            <p className="text-slate-700 leading-relaxed">{product.description}</p>
          </div>

          {/* Quantity & Actions */}
          <div className="flex gap-4 mb-6">
            <div className="flex items-center gap-2 border border-slate-300 rounded-lg px-3 py-2">
              <button 
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="text-slate-600 hover:text-slate-900"
              >
                <span className="material-symbols-outlined">remove</span>
              </button>
              <input 
                type="number" 
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-12 text-center border-none focus:ring-0 outline-none"
              />
              <button 
                onClick={() => setQuantity(quantity + 1)}
                className="text-slate-600 hover:text-slate-900"
              >
                <span className="material-symbols-outlined">add</span>
              </button>
            </div>

            <button className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2">
              <span className="material-symbols-outlined">shopping_cart</span>
              Thêm vào giỏ hàng
            </button>

            <button className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors">
              Mua ngay
            </button>
          </div>

          {/* Report Button */}
          <button 
            onClick={() => setShowReportModal(true)}
            className="w-full px-4 py-2 border-2 border-red-500 text-red-600 hover:bg-red-50 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined">flag</span>
            Báo cáo sản phẩm này
          </button>
        </div>
      </div>

      {/* Report Modal */}
      {showReportModal && (
        <ReportModal 
          productId={product.id}
          productName={product.name}
          shopId={product.shop.id}
          onClose={() => setShowReportModal(false)}
        />
      )}
    </BuyerLayout>
  );
};

interface ReportModalProps {
  productId: number;
  productName: string;
  shopId: number;
  onClose: () => void;
}

const ReportModal: FC<ReportModalProps> = ({ productId, productName, shopId, onClose }) => {
  const [reportType, setReportType] = useState('product');
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('medium');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason || !description.trim()) {
      alert('Vui lòng điền đầy đủ thông tin');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('c2c_token');
      const user = JSON.parse(localStorage.getItem('c2c_user') || '{}');

      const reportData = {
        reporter_id: user.id,
        target_type: reportType === 'product' ? 'product' : 'shop',
        product_id: reportType === 'product' ? productId : null,
        shop_id: reportType === 'shop' ? shopId : null,
        report_reason_id: 1, // mặc định
        custom_reason: reason,
        title: `Báo cáo ${reportType === 'product' ? 'sản phẩm' : 'cửa hàng'}: ${productName}`,
        description: description,
        severity: severity,
        status: 'pending'
      };

      const res = await fetch('/api/admin/report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(reportData)
      });

      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        throw new Error('Failed to submit report');
      }
    } catch (err) {
      console.error('Report error:', err);
      alert('Lỗi khi gửi báo cáo. Vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-4xl text-green-600">check_circle</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Gửi báo cáo thành công!</h2>
          <p className="text-slate-600 mb-4">Cảm ơn bạn đã báo cáo. Đội ngũ admin sẽ kiểm tra và xử lý báo cáo của bạn trong thời gian sớm nhất.</p>
          <div className="flex justify-center">
            <div className="animate-spin">
              <span className="material-symbols-outlined text-slate-400">schedule</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Báo cáo vấn đề</h2>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Report Type */}
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">Báo cáo loại:</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  value="product"
                  checked={reportType === 'product'}
                  onChange={(e) => setReportType(e.target.value)}
                  className="w-4 h-4"
                />
                <span className="text-slate-700">Sản phẩm</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  value="shop"
                  checked={reportType === 'shop'}
                  onChange={(e) => setReportType(e.target.value)}
                  className="w-4 h-4"
                />
                <span className="text-slate-700">Cửa hàng</span>
              </label>
            </div>
          </div>

          {/* Reason */}
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">Lý do báo cáo:</label>
            <select 
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">-- Chọn lý do --</option>
              <option value="fake">Sản phẩm giả mạo</option>
              <option value="damaged">Hàng hỏng/không đúng mô tả</option>
              <option value="scam">Lừa đảo</option>
              <option value="offensive">Nội dung xúc phạm</option>
              <option value="other">Khác</option>
            </select>
          </div>

          {/* Severity */}
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">Mức độ nghiêm trọng:</label>
            <div className="flex gap-4">
              {['low', 'medium', 'high'].map((level) => (
                <label key={level} className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="radio" 
                    value={level}
                    checked={severity === level}
                    onChange={(e) => setSeverity(e.target.value)}
                    className="w-4 h-4"
                  />
                  <span className="text-slate-700">
                    {level === 'low' ? 'Thấp' : level === 'medium' ? 'Vừa' : 'Cao'}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">Mô tả chi tiết:</label>
            <textarea 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Vui lòng mô tả chi tiết vấn đề bạn gặp phải..."
              rows={5}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <button 
              type="button"
              onClick={onClose}
              className="px-6 py-2 bg-slate-200 hover:bg-slate-300 text-slate-900 rounded-lg font-medium transition-colors"
            >
              Hủy
            </button>
            <button 
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading && <span className="animate-spin material-symbols-outlined text-lg">hourglass_empty</span>}
              Gửi báo cáo
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductDetailPage;
