import { Routes, Route, Navigate } from 'react-router-dom';
import { SellerCenterPage } from '../pages/seller/SellerCenter';
import { ProductManagementPage } from '../pages/seller/ProductManagement';
import { AddProductPage } from '../pages/seller/AddProduct';
import { EditProductPage } from '../pages/seller/EditProduct';
import { LoginPage } from '../pages/auth/Login';
import { RegisterPage } from '../pages/auth/Register';
import { AdminDashboard } from '../pages/admin/Admin';
import { AdminApplicationsPage } from '../pages/admin/Applications';
import { AdminReportsPage } from '../pages/admin/Reports';
import { AdminUsersManagementPage } from '../pages/admin/UsersManagement';
import { AdminShopsManagementPage } from '../pages/admin/ShopsManagement';
import { AdminProductsModerationPage } from '../pages/admin/ProductsModeration';
import { AdminReviewsModerationPage } from '../pages/admin/ReviewsModeration';
import { AdminAnalyticsPage } from '../pages/admin/Analytics';
import { MarketplacePage } from '../pages/buyer/Marketplace';
import { ProductDetailPage } from '../pages/buyer/ProductDetail';
import { RegisterShopPage } from '../pages/buyer/RegisterShop';
import AdminOrdersPage from '../pages/seller/Orders';
import AdminReviewsPage from '../pages/seller/Reviews';
import AdminRevenuePage from '../pages/seller/Revenue';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/marketplace" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Buyer Routes */}
      <Route path="/marketplace" element={<MarketplacePage />} />
      <Route path="/marketplace/product/:id" element={<ProductDetailPage />} />
      <Route path="/buyer/register-shop" element={<RegisterShopPage />} />

      {/* Seller Routes */}
      <Route path="/seller" element={<SellerCenterPage />} />
      <Route path="/seller/products" element={<ProductManagementPage />} />
      <Route path="/seller/add-product" element={<AddProductPage />} />
      <Route path="/seller/edit-product/:id" element={<EditProductPage />} />
      <Route path="/seller/orders" element={<AdminOrdersPage />} />
      <Route path="/seller/reviews" element={<AdminReviewsPage />} />
      <Route path="/seller/revenue" element={<AdminRevenuePage />} />

      {/* Admin Routes */}
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/admin/applications" element={<AdminApplicationsPage />} />
      <Route path="/admin/reports" element={<AdminReportsPage />} />
      <Route path="/admin/users" element={<AdminUsersManagementPage />} />
      <Route path="/admin/shops" element={<AdminShopsManagementPage />} />
      <Route path="/admin/products" element={<AdminProductsModerationPage />} />
      <Route path="/admin/reviews" element={<AdminReviewsModerationPage />} />
      <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />

    </Routes>
  );
}

export default App;
