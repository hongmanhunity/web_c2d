import { FC, ReactNode, useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { mergeSellerContextIntoSession, readSessionUser } from '../../utils/sellerSession';

interface BuyerLayoutProps {
  children: ReactNode;
  pageTitle?: string;
}

export const BuyerLayout: FC<BuyerLayoutProps> = ({ children, pageTitle = 'Marketplace' }) => {
  const navigate = useNavigate();
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<Record<string, unknown> | null>(() => readSessionUser());

  useEffect(() => {
    document.title = pageTitle ? `${pageTitle} · Serene` : 'Serene';
  }, [pageTitle]);

  useEffect(() => {
    const sync = async () => {
      const token = localStorage.getItem('c2c_token');
      if (!token) {
        setUser(readSessionUser());
        return;
      }
      await mergeSellerContextIntoSession();
      setUser(readSessionUser());
    };

    sync();
    const onVis = () => {
      if (document.visibilityState === 'visible') sync();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menuOpen]);

  const handleLogout = () => {
    localStorage.removeItem('c2c_token');
    localStorage.removeItem('c2c_user');
    setMenuOpen(false);
    navigate('/login');
  };

  const email = typeof user?.email === 'string' ? user.email : '';
  const displayName = typeof user?.full_name === 'string' ? user.full_name : email;
  const avatarLetter = (email[0] || (typeof user?.full_name === 'string' ? user.full_name[0] : '') || 'U').toUpperCase();

  const role = user?.role;
  const shop = user?.shop as Record<string, unknown> | null | undefined;
  const pendingShop = user?.pendingShop as Record<string, unknown> | null | undefined;
  const showSellerNav = role !== 'admin' && !!user;

  return (
    <div className="bg-white text-[#0f1d25] min-h-screen font-['Inter']">
      {/* TopNavBar */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-100 z-40 flex items-center justify-between px-8 shadow-sm">
        <div className="flex items-center gap-8 flex-1">
          <div className="flex items-center gap-2 cursor-pointer hover:opacity-80" onClick={() => navigate('/marketplace')}>
            <span className="material-symbols-outlined text-2xl text-blue-600">shopping_bag</span>
            <span className="text-lg font-bold text-blue-600">Serene</span>
          </div>

          <div className="relative w-96">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
            <input 
              type="text" 
              placeholder="Tìm kiếm sản phẩm..." 
              className="w-full bg-slate-50 border border-slate-200 rounded-full pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4 text-slate-600">
            <button type="button" className="hover:text-blue-600 transition-colors relative" title="Giỏ hàng">
              <span className="material-symbols-outlined">shopping_cart</span>
              <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">0</span>
            </button>
            <button type="button" className="hover:text-blue-600 transition-colors" title="Thông báo">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <button type="button" className="hover:text-blue-600 transition-colors" title="Tin nhắn">
              <span className="material-symbols-outlined">mail</span>
            </button>
          </div>

          <div className="h-8 w-px bg-slate-200"></div>

          {showSellerNav && (
            <>
              {shop && (
                <NavLink 
                  to="/seller"
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
                  title="Vào quản lý cửa hàng"
                >
                  Cửa hàng
                </NavLink>
              )}
              {!shop && pendingShop && (
                <span
                  className="px-4 py-2 text-sm font-medium text-amber-700 bg-amber-50 rounded-full border border-amber-100"
                  title="Đơn đăng ký cửa hàng đang chờ admin phê duyệt"
                >
                  Chờ duyệt cửa hàng
                </span>
              )}
              {!shop && !pendingShop && (
                <NavLink
                  to="/buyer/register-shop"
                  className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                >
                  Đăng ký cửa hàng
                </NavLink>
              )}
            </>
          )}

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-haspopup="true"
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-3 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-bold">
                {avatarLetter}
              </div>
              <span className="material-symbols-outlined text-slate-500 text-xl hidden sm:block">
                {menuOpen ? 'expand_less' : 'expand_more'}
              </span>
            </button>

            {menuOpen && (
              <div className="absolute top-12 right-0 bg-white border border-slate-200 rounded-lg shadow-lg py-2 w-52 flex flex-col z-50">
                <div className="px-4 py-2 text-sm font-medium text-slate-900 border-b border-slate-100 truncate max-w-[13rem]">
                  {displayName || 'Khách'}
                </div>
                <button
                  type="button"
                  className="text-left px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-lg">account_circle</span>
                  Tài khoản của tôi
                </button>
                <button
                  type="button"
                  className="text-left px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-lg">shopping_bag</span>
                  Đơn hàng của tôi
                </button>
                <button
                  type="button"
                  className="text-left px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-lg">favorite</span>
                  Yêu thích
                </button>
                <div className="border-t border-slate-100 my-1"></div>
                <button 
                  type="button"
                  onClick={handleLogout}
                  className="text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2 w-full"
                >
                  <span className="material-symbols-outlined text-lg">logout</span>
                  Đăng xuất
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-24 pb-16 px-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-slate-50 border-t border-slate-100 mt-16">
        <div className="max-w-7xl mx-auto px-8 py-12">
          <div className="grid grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-bold text-slate-900 mb-4">Về Serene</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><a href="#" className="hover:text-blue-600">Giới thiệu</a></li>
                <li><a href="#" className="hover:text-blue-600">Tuyên bố riêng tư</a></li>
                <li><a href="#" className="hover:text-blue-600">Điều khoản dịch vụ</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-slate-900 mb-4">Trợ giúp</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><a href="#" className="hover:text-blue-600">Liên hệ hỗ trợ</a></li>
                <li><a href="#" className="hover:text-blue-600">Câu hỏi thường gặp</a></li>
                <li><a href="#" className="hover:text-blue-600">Hướng dẫn mua</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-slate-900 mb-4">Bán hàng</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/buyer/register-shop')}
                    className="hover:text-blue-600 text-left"
                  >
                    Trở thành người bán
                  </button>
                </li>
                <li><a href="#" className="hover:text-blue-600">Hướng dẫn người bán</a></li>
                <li><a href="#" className="hover:text-blue-600">Chương trình bán hàng</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-slate-900 mb-4">Liên hệ</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li><a href="#" className="hover:text-blue-600">Email: support@serene.com</a></li>
                <li><a href="#" className="hover:text-blue-600">Hotline: 1900 xxxx</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-200 pt-8 text-center text-sm text-slate-600">
            <p>&copy; 2026 Serene C2C Platform. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
