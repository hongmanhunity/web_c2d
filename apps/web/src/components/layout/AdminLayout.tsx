import { FC, ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

interface AdminLayoutProps {
  children: ReactNode;
  pageTitle?: string;
}

export const AdminLayout: FC<AdminLayoutProps> = ({ children, pageTitle = 'Admin Panel' }) => {
  const navigate = useNavigate();

  const getNavLinkClass = ({ isActive }: { isActive: boolean }) => 
    `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
      isActive 
        ? 'bg-white dark:bg-slate-800 text-red-700 dark:text-red-300 shadow-sm' 
        : 'text-slate-600 dark:text-slate-400 hover:bg-red-100/50 dark:hover:bg-slate-900/50'
    }`;

  const handleLogout = () => {
    localStorage.removeItem('c2c_token');
    localStorage.removeItem('c2c_user');
    navigate('/login');
  };

  return (
    <div className="bg-[#f5faff] text-[#0f1d25] min-h-screen font-['Inter']">
      {/* SideNavBar */}
      <aside className="w-64 h-screen fixed left-0 top-0 bg-red-50 dark:bg-slate-950 flex flex-col p-4 z-50 border-r border-red-100/50">
        <div className="mb-8 px-4">
          <h1 className="text-xl font-bold text-red-900 dark:text-red-100 font-['Plus_Jakarta_Sans']">{pageTitle}</h1>
          <p className="text-xs text-slate-500 font-medium tracking-wide">Administration</p>
        </div>
        
        <nav className="flex-1 space-y-1 font-medium text-sm">
          <NavLink to="/admin" end className={getNavLinkClass}>
            <span className="material-symbols-outlined">dashboard</span> Dashboard
          </NavLink>
          
          <NavLink to="/admin/applications" className={getNavLinkClass}>
            <span className="material-symbols-outlined">business</span> Applications
          </NavLink>
          
          <NavLink to="/admin/reports" className={getNavLinkClass}>
            <span className="material-symbols-outlined">report</span> Reports
          </NavLink>
          
          <div className="my-2 h-px bg-red-100/50"></div>
          
          <NavLink to="/admin/users" className={getNavLinkClass}>
            <span className="material-symbols-outlined">people</span> Users
          </NavLink>
          
          <NavLink to="/admin/shops" className={getNavLinkClass}>
            <span className="material-symbols-outlined">store</span> Shops
          </NavLink>
          
          <NavLink to="/admin/products" className={getNavLinkClass}>
            <span className="material-symbols-outlined">inventory_2</span> Products
          </NavLink>
          
          <NavLink to="/admin/reviews" className={getNavLinkClass}>
            <span className="material-symbols-outlined">rate_review</span> Reviews
          </NavLink>
          
          <NavLink to="/admin/analytics" className={getNavLinkClass}>
            <span className="material-symbols-outlined">insights</span> Analytics
          </NavLink>
          
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-60">
            <span className="material-symbols-outlined">settings</span> Settings
          </a>
        </nav>
        
        <div className="mt-auto border-t border-red-100/50 pt-4 space-y-2">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 dark:text-red-400 hover:bg-red-100/50 dark:hover:bg-slate-900/50 rounded-lg transition-colors font-medium text-sm"
          >
            <span className="material-symbols-outlined">logout</span> Logout
          </button>
        </div>
      </aside>

      {/* TopNavBar */}
      <header className="fixed top-0 right-0 w-[calc(100%-16rem)] h-16 bg-white/80 backdrop-blur-md z-40 flex items-center justify-between px-8 shadow-sm border-b border-slate-100/50">
        <div className="flex items-center gap-4 flex-1 max-w-xl">
          <div className="relative w-full">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#707882]">search</span>
            <input 
              type="text" 
              placeholder="Tìm kiếm shops, users, reports..." 
              className="w-full bg-[#f0f5fa] border-none rounded-full pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-red-500/20 outline-none"
            />
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4 text-[#707882]">
            <button className="hover:text-red-600 transition-colors" title="Notifications">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <button className="hover:text-red-600 transition-colors" title="Messages">
              <span className="material-symbols-outlined">mail</span>
            </button>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-slate-700"></div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center text-xs font-bold">
              A
            </div>
            <span className="text-sm font-medium text-slate-700">Admin</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="ml-64 pt-24 pb-32 px-8">
        {children}
      </main>
    </div>
  );
};
