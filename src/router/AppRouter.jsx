import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from '../pages/HomePage';
import ArtisanAuthPage from '../pages/artisan/ArtisanAuthPage';
import ArtisanDashboardPage from '../pages/artisan/ArtisanDashboardPage';
import ProductRegistrationPage from '../pages/artisan/ProductRegistrationPage';
import AdminLoginPage from '../pages/admin/AdminLoginPage';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import ProductReviewPage from '../pages/admin/ProductReviewPage';
import PublicVerificationPage from '../pages/public/PublicVerificationPage';
import { tokenStorage } from '../services/api';

function RequireArtisanAuth({ children }) {
  const token = tokenStorage.getArtisanToken();
  if (!token) {
    return <Navigate to="/artisan/login" replace />;
  }
  return children;
}

function RequireAdminAuth({ children }) {
  const token = tokenStorage.getAdminToken();
  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Provenance Search */}
        <Route path="/" element={<HomePage />} />

        {/* Dedicated Auth Pages */}
        <Route path="/artisan/login" element={<ArtisanAuthPage />} />
        <Route path="/artisan/auth" element={<Navigate to="/artisan/login" replace />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Artisan Surface */}
        <Route
          path="/artisan/dashboard"
          element={
            <RequireArtisanAuth>
              <ArtisanDashboardPage />
            </RequireArtisanAuth>
          }
        />
        <Route
          path="/artisan/products/new"
          element={
            <RequireArtisanAuth>
              <ProductRegistrationPage />
            </RequireArtisanAuth>
          }
        />
        <Route path="/artisan" element={<Navigate to="/artisan/dashboard" replace />} />

        {/* Admin Surface */}
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route
          path="/admin/dashboard"
          element={
            <RequireAdminAuth>
              <AdminDashboardPage />
            </RequireAdminAuth>
          }
        />
        <Route
          path="/admin/review/:id"
          element={
            <RequireAdminAuth>
              <ProductReviewPage />
            </RequireAdminAuth>
          }
        />

        {/* Public Customer Surface */}
        <Route path="/verify/:code" element={<PublicVerificationPage />} />
        <Route path="/verify" element={<PublicVerificationPage />} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
