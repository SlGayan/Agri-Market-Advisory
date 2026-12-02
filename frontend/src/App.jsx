import { Route, Routes, Navigate } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './routes/ProtectedRoute';

import Home from './pages/public/Home';
import About from './pages/public/About';
import MarketPrices from './pages/public/MarketPrices';
import Marketplace from './pages/public/Marketplace';
import ListingDetail from './pages/public/ListingDetail';
import Advisories from './pages/public/Advisories';
import AdvisoryDetail from './pages/public/AdvisoryDetail';
import Weather from './pages/public/Weather';
import { Login, Register, ForgotPassword, ResetPassword } from './pages/public/AuthPages';

import Dashboard from './pages/app/Dashboard';
import Profile from './pages/app/Profile';
import Notifications from './pages/app/Notifications';
import MyListings from './pages/app/MyListings';
import Inquiries from './pages/app/Inquiries';
import AdvisoryManage from './pages/app/AdvisoryManage';
import AnnouncementManage from './pages/app/AnnouncementManage';
import PriceManage from './pages/app/PriceManage';
import AdminUsers from './pages/app/AdminUsers';
import AdminCategories from './pages/app/AdminCategories';
import AdminReports from './pages/app/AdminReports';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/market-prices" element={<MarketPrices />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/marketplace/:id" element={<ListingDetail />} />
        <Route path="/advisories" element={<Advisories />} />
        <Route path="/advisories/:id" element={<AdvisoryDetail />} />
        <Route path="/weather" element={<Weather />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<DashboardLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="notifications" element={<Notifications />} />

          <Route element={<ProtectedRoute roles={['FARMER']} />}>
            <Route path="my-listings" element={<MyListings />} />
          </Route>
          <Route element={<ProtectedRoute roles={['FARMER', 'BUYER', 'ADMIN']} />}>
            <Route path="inquiries" element={<Inquiries />} />
          </Route>
          <Route element={<ProtectedRoute roles={['OFFICER', 'ADMIN']} />}>
            <Route path="advisories" element={<AdvisoryManage />} />
            <Route path="announcements" element={<AnnouncementManage />} />
            <Route path="market-prices" element={<PriceManage />} />
          </Route>
          <Route element={<ProtectedRoute roles={['ADMIN']} />}>
            <Route path="admin/users" element={<AdminUsers />} />
            <Route path="admin/categories" element={<AdminCategories />} />
            <Route path="admin/reports" element={<AdminReports />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<div className="p-10 text-center"><h1 className="text-2xl font-bold">404 - Page not found</h1></div>} />
    </Routes>
  );
}
