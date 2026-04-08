import { FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '../../components/layout/AdminLayout';

export const AdminAnalyticsPage: FC = () => {
  const navigate = useNavigate();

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

  const stats = {
    totalUsers: 5,
    activeShops: 2,
    pendingShops: 1,
    totalProducts: 50,
    totalOrders: 127,
    totalRevenue: 15234000,
    monthlyGrowth: 12.5,
    platformFees: 1523400,
  };

  return (
    <AdminLayout pageTitle="Thống kê hệ thống">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Thống kê hệ thống</h1>
        <p className="text-slate-600">Tổng quan các chỉ số quan trọng của nền tảng</p>
      </header>

      {/* Top Stats */}
      <div className="grid grid-cols-4 gap-6 mb-8">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <p className="text-blue-600 text-sm font-medium">Tổng người dùng</p>
          <h2 className="text-4xl font-bold text-blue-700 mt-2">{stats.totalUsers}</h2>
          <div className="flex items-center gap-2 mt-3 text-xs text-blue-600">
            <span className="material-symbols-outlined">trending_up</span>
            <span>+2 tuần này</span>
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <p className="text-green-600 text-sm font-medium">Cửa hàng hoạt động</p>
          <h2 className="text-4xl font-bold text-green-700 mt-2">{stats.activeShops}</h2>
          <div className="flex items-center gap-2 mt-3 text-xs text-green-600">
            <span className="material-symbols-outlined">trending_up</span>
            <span>+1 tuần này</span>
          </div>
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
          <p className="text-orange-600 text-sm font-medium">Chờ duyệt</p>
          <h2 className="text-4xl font-bold text-orange-700 mt-2">{stats.pendingShops}</h2>
          <div className="flex items-center gap-2 mt-3 text-xs text-orange-600">
            <span className="material-symbols-outlined">schedule</span>
            <span>Cần xử lý</span>
          </div>
        </div>

        <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
          <p className="text-purple-600 text-sm font-medium">Tổng sản phẩm</p>
          <h2 className="text-4xl font-bold text-purple-700 mt-2">{stats.totalProducts}</h2>
          <div className="flex items-center gap-2 mt-3 text-xs text-purple-600">
            <span className="material-symbols-outlined">trending_up</span>
            <span>+15 tuần này</span>
          </div>
        </div>
      </div>

      {/* Financial Stats */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-lg p-6 text-white shadow-lg">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-green-100 text-sm font-medium mb-1">Doanh thu tổng</p>
              <h2 className="text-4xl font-bold">{stats.totalRevenue.toLocaleString('vi-VN')}₫</h2>
            </div>
            <span className="material-symbols-outlined text-4xl text-green-200">trending_up</span>
          </div>
          <div className="flex gap-4 pt-4 border-t border-green-500/30">
            <div>
              <p className="text-xs text-green-100">Tháng này</p>
              <p className="text-lg font-bold">{(stats.totalRevenue * 0.8).toLocaleString('vi-VN')}₫</p>
            </div>
            <div>
              <p className="text-xs text-green-100">Tăng trưởng</p>
              <p className="text-lg font-bold">+{stats.monthlyGrowth}%</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-yellow-600 to-yellow-700 rounded-lg p-6 text-white shadow-lg">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-yellow-100 text-sm font-medium mb-1">Phí nền tảng</p>
              <h2 className="text-4xl font-bold">{stats.platformFees.toLocaleString('vi-VN')}₫</h2>
            </div>
            <span className="material-symbols-outlined text-4xl text-yellow-200">money</span>
          </div>
          <p className="text-xs text-yellow-100 pt-4 border-t border-yellow-500/30">
            10% từ tổng doanh thu các shop
          </p>
        </div>
      </div>

      {/* Orders Stats */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            <span className="material-symbols-outlined text-blue-600">shopping_bag</span>
            Đơn hàng
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-slate-700">Tổng đơn hàng</p>
              <p className="text-2xl font-bold text-slate-900">{stats.totalOrders}</p>
            </div>
            <div className="border-t border-slate-200 pt-4">
              <p className="text-slate-700 mb-3">Trạng thái đơn hàng</p>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Chờ xác nhận</span>
                  <span className="font-medium">12</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div className="bg-orange-500 h-2 rounded-full" style={{ width: '12%' }}></div>
                </div>
              </div>
              <div className="space-y-2 mt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Đã gửi</span>
                  <span className="font-medium">35</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div className="bg-purple-500 h-2 rounded-full" style={{ width: '35%' }}></div>
                </div>
              </div>
              <div className="space-y-2 mt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Đã giao</span>
                  <span className="font-medium">80</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full" style={{ width: '80%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
            <span className="material-symbols-outlined text-emerald-600">insights</span>
            Chỉ số khác
          </h3>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 rounded-lg p-4">
                <p className="text-xs text-slate-600 mb-2">Đánh giá trung bình</p>
                <div className="flex items-baseline gap-2">
                  <p className="text-2xl font-bold text-yellow-500">4.6</p>
                  <span className="material-symbols-outlined text-yellow-500 text-sm">star</span>
                </div>
              </div>
              <div className="bg-slate-50 rounded-lg p-4">
                <p className="text-xs text-slate-600 mb-2">Tỷ lệ hoàn thành</p>
                <p className="text-2xl font-bold text-green-600">98.5%</p>
              </div>
            </div>
            <div className="border-t border-slate-200 pt-4">
              <p className="text-sm font-medium text-slate-900 mb-3">Sức khỏe hệ thống</p>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-700">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    API Gateway
                  </span>
                  <span className="font-medium text-green-600">Bình thường</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-700">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    Database
                  </span>
                  <span className="font-medium text-green-600">Bình thường</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-700">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    Microservices
                  </span>
                  <span className="font-medium text-green-600">Bình thường</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminAnalyticsPage;
