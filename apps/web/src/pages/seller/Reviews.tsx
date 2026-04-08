import { FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SellerLayout } from '../../components/layout/SellerLayout';

interface Review {
  id: number;
  user_id: number;
  product_id: number;
  rating: number;
  comment: string | null;
  created_at: string;
  buyer_name: string;
  product_name: string;
  avatar_url?: string;
}

const mockReviews: Review[] = [
  {
    id: 1,
    user_id: 1,
    product_id: 1,
    rating: 5,
    comment: 'Sản phẩm rất tốt, giao hàng nhanh, đóng gói kỹ. Sẽ mua lại!',
    created_at: '2026-04-08T10:00:00Z',
    buyer_name: 'Nguyễn Văn A',
    product_name: 'Áo thun nam basic trắng',
    avatar_url: 'https://via.placeholder.com/50x50.png?text=NA'
  },
  {
    id: 2,
    user_id: 2,
    product_id: 2,
    rating: 4,
    comment: 'Tốt nhưng size hơi rộng, tuy nhiên chất lượng hay',
    created_at: '2026-04-07T15:30:00Z',
    buyer_name: 'Trần Thị B',
    product_name: 'Áo hoodie nam streetwear đen',
    avatar_url: 'https://via.placeholder.com/50x50.png?text=TB'
  },
  {
    id: 3,
    user_id: 3,
    product_id: 1,
    rating: 5,
    comment: 'Chất liệu cotton tốt, thoáng mát, màu không bị phai',
    created_at: '2026-04-06T08:00:00Z',
    buyer_name: 'Lê Văn C',
    product_name: 'Áo thun nam basic trắng',
    avatar_url: 'https://via.placeholder.com/50x50.png?text=LC'
  },
  {
    id: 4,
    user_id: 4,
    product_id: 3,
    rating: 3,
    comment: 'Bình thường, không quá ấn tượng',
    created_at: '2026-04-05T12:00:00Z',
    buyer_name: 'Phạm Thị D',
    product_name: 'Giày sneaker nam RunnerX Pro',
    avatar_url: 'https://via.placeholder.com/50x50.png?text=PD'
  },
];

export const SellerReviewsPage: FC = () => {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState<Review[]>(mockReviews);
  const [filterRating, setFilterRating] = useState('all');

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

  const filteredReviews = filterRating === 'all'
    ? reviews
    : reviews.filter(r => r.rating === parseInt(filterRating));

  const stats = {
    avgRating: (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1),
    total: reviews.length,
    fiveStar: reviews.filter(r => r.rating === 5).length,
    fourStar: reviews.filter(r => r.rating === 4).length,
    threeStar: reviews.filter(r => r.rating === 3).length,
    twoStar: reviews.filter(r => r.rating === 2).length,
    oneStar: reviews.filter(r => r.rating === 1).length,
  };

  return (
    <SellerLayout pageTitle="Đánh giá">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Đánh giá từ khách hàng</h1>
        <p className="text-slate-600">Xem và quản lý tất cả đánh giá về sản phẩm của bạn</p>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-8 mb-8">
        <div className="bg-white border border-slate-200 rounded-lg p-6">
          <p className="text-slate-600 text-sm mb-2">Đánh giá trung bình</p>
          <div className="flex items-baseline gap-3">
            <p className="text-5xl font-bold text-yellow-500">{stats.avgRating}</p>
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <span key={i} className="material-symbols-outlined text-yellow-500">
                  {i < Math.floor(parseFloat(stats.avgRating)) ? 'star' : 'star_border'}
                </span>
              ))}
            </div>
          </div>
          <p className="text-slate-600 text-sm mt-2">Dựa trên {stats.total} đánh giá</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6">
          <p className="text-slate-600 text-sm mb-4">Phân bố đánh giá</p>
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((rating) => {
              const count = rating === 5 ? stats.fiveStar : rating === 4 ? stats.fourStar : rating === 3 ? stats.threeStar : rating === 2 ? stats.twoStar : stats.oneStar;
              const percentage = (count / stats.total) * 100;
              return (
                <div key={rating} className="flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-700 w-8">{rating}⭐</span>
                  <div className="flex-1 bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-yellow-500 h-full" 
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-600 w-8 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex gap-2">
        {['all', 5, 4, 3, 2, 1].map((rating) => (
          <button
            key={rating}
            onClick={() => setFilterRating(rating.toString())}
            className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
              filterRating === rating.toString()
                ? 'bg-yellow-500 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {rating === 'all' ? 'Tất cả' : (
              <>
                <span>{rating}⭐</span>
              </>
            )}
          </button>
        ))}
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filteredReviews.map((review) => (
          <div key={review.id} className="bg-white border border-slate-200 rounded-lg p-6">
            <div className="flex gap-4 mb-4">
              <img 
                src={review.avatar_url || 'https://via.placeholder.com/50x50'}
                alt={review.buyer_name}
                className="w-12 h-12 rounded-full"
              />
              <div className="flex-1">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold text-slate-900">{review.buyer_name}</p>
                    <p className="text-sm text-slate-600">{review.product_name}</p>
                  </div>
                  <span className="text-xs text-slate-500">
                    {new Date(review.created_at).toLocaleDateString('vi-VN')}
                  </span>
                </div>

                <div className="flex mb-2">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="material-symbols-outlined text-yellow-500 text-lg">
                      {i < review.rating ? 'star' : 'star_border'}
                    </span>
                  ))}
                </div>

                {review.comment && (
                  <p className="text-slate-700 text-sm">{review.comment}</p>
                )}
              </div>
            </div>

            <div className="flex gap-2 pt-4 border-t border-slate-200">
              <button className="px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded transition-colors">
                Trả lời
              </button>
              <button className="px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50 rounded transition-colors">
                Báo cáo
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredReviews.length === 0 && (
        <div className="text-center py-12">
          <span className="material-symbols-outlined text-4xl text-slate-300 block mb-4">rate_review</span>
          <p className="text-slate-600 font-medium">Chưa có đánh giá nào</p>
        </div>
      )}
    </SellerLayout>
  );
};

export default SellerReviewsPage;
