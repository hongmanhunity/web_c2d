import { FC, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BuyerLayout } from '../../components/layout/BuyerLayout';
import { normalizeProductAssetUrls, PRODUCT_API_URL } from '../../config/api';

interface Product {
  id: number;
  name: string;
  base_price: number;
  rating: number;
  sold_count: number;
  thumbnail_url: string | null;
  shop: {
    id: number;
    name: string;
    rating: number;
  };
}

function mapListingProduct(raw: Record<string, unknown>): Product {
  const n = normalizeProductAssetUrls(raw);
  const images = n.images as Array<{ image_url?: string } | string> | undefined;
  const firstImg =
    typeof images?.[0] === 'object' && images[0] && 'image_url' in images[0]
      ? (images[0] as { image_url: string }).image_url
      : typeof images?.[0] === 'string'
        ? images[0]
        : null;
  const shop = n.shop as { id?: number; name?: string; rating?: unknown } | undefined;
  return {
    id: n.id as number,
    name: n.name as string,
    base_price: Number(n.base_price),
    rating: Number(n.rating ?? 0),
    sold_count: Number(n.sold_count ?? 0),
    thumbnail_url: (n.thumbnail_url as string | null) || firstImg || null,
    shop: {
      id: Number(shop?.id ?? 0),
      name: shop?.name ?? '—',
      rating: Number(shop?.rating ?? 0),
    },
  };
}

export const MarketplacePage: FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${PRODUCT_API_URL}`);
        if (!res.ok) throw new Error('Không tải được danh sách sản phẩm');
        const data = await res.json();
        if (!cancelled) {
          setProducts(Array.isArray(data) ? data.map(mapListingProduct) : []);
        }
      } catch (e) {
        if (!cancelled) setLoadError(e instanceof Error ? e.message : 'Lỗi mạng');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const sortedProducts = useMemo(() => {
    const list = [...products];
    switch (sortBy) {
      case 'newest':
        return list;
      case 'price-low':
        return list.sort((a, b) => a.base_price - b.base_price);
      case 'price-high':
        return list.sort((a, b) => b.base_price - a.base_price);
      case 'rating':
        return list.sort((a, b) => b.rating - a.rating);
      case 'best-seller':
        return list.sort((a, b) => b.sold_count - a.sold_count);
      default:
        return list;
    }
  }, [products, sortBy]);

  const handleViewProduct = (productId: number) => {
    navigate(`/marketplace/product/${productId}`);
  };

  return (
    <BuyerLayout>
      {loadError && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-sm">
          {loadError}
        </div>
      )}
      {/* Filters & Sorting */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Khám phá sản phẩm</h1>
          <p className="text-slate-600">Sản phẩm active từ product_db (qua API)</p>
        </div>
        <div className="flex gap-4">
          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
          >
            <option value="featured">Nổi bật</option>
            <option value="newest">Mới nhất</option>
            <option value="price-low">Giá thấp → Cao</option>
            <option value="price-high">Giá cao → Thấp</option>
            <option value="best-seller">Bán chạy nhất</option>
            <option value="rating">Rating cao nhất</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
        {['Tất cả', 'Thời trang nam', 'Giày dép', 'Sắc đẹp', 'Phụ kiện'].map((cat) => (
          <button
            key={cat}
            className="px-4 py-2 whitespace-nowrap rounded-full bg-slate-100 hover:bg-blue-500 text-slate-700 hover:text-white transition-all text-sm font-medium"
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {sortedProducts.map((product) => (
          <div 
            key={product.id} 
            className="bg-white rounded-lg border border-slate-200 hover:shadow-lg overflow-hidden cursor-pointer transition-all group"
            onClick={() => handleViewProduct(product.id)}
          >
            {/* Image */}
            <div className="relative bg-slate-100 aspect-square overflow-hidden">
              <img 
                src={product.thumbnail_url || 'https://via.placeholder.com/200x200'} 
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
              <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-bold">
                -10%
              </div>
              <button 
                className="absolute top-2 right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center hover:bg-red-50 transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="material-symbols-outlined text-lg text-slate-400">favorite_border</span>
              </button>
            </div>

            {/* Info */}
            <div className="p-4">
              <p className="text-sm text-slate-500 mb-2">{product.shop.name}</p>
              <h3 className="font-semibold text-slate-900 line-clamp-2 mb-3 text-sm h-10">
                {product.name}
              </h3>

              {/* Rating */}
              <div className="flex items-center gap-1 mb-3">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="material-symbols-outlined text-xs text-yellow-500">
                      {i < Math.floor(product.rating) ? 'star' : 'star_border'}
                    </span>
                  ))}
                </div>
                <span className="text-xs text-slate-600">
                  {product.rating} ({product.sold_count.toLocaleString()} bán)
                </span>
              </div>

              {/* Price */}
              <div className="mb-3">
                <div className="text-lg font-bold text-red-600">
                  {(product.base_price * 0.9).toLocaleString('vi-VN')}₫
                </div>
                <div className="text-sm text-slate-500 line-through">
                  {product.base_price.toLocaleString('vi-VN')}₫
                </div>
              </div>

              {/* Add to cart button */}
              <button 
                onClick={(e) => e.stopPropagation()}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded text-sm font-medium transition-colors"
              >
                Thêm vào giỏ
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Load More */}
      <div className="mt-16 text-center">
        <button className="px-8 py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-lg font-medium transition-colors">
          Xem thêm sản phẩm
        </button>
      </div>
    </BuyerLayout>
  );
};

export default MarketplacePage;
