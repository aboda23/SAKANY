import React, { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { supabase } from './lib/supabase';

import { PublicLayout } from './components/layout/PublicLayout';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';

import { HomePage } from './pages/public/HomePage';
import { ExplorePage } from './pages/public/ExplorePage';
import { ListingDetailPage } from './pages/public/ListingDetailPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';
import { NotFoundPage } from './pages/public/NotFoundPage';

import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { AuthCallbackPage } from './pages/auth/AuthCallbackPage';

import { StudentProfilePage } from './pages/student/StudentProfilePage';

import { OwnerOverviewPage } from './pages/owner/OwnerOverviewPage';
import { OwnerListingsPage } from './pages/owner/OwnerListingsPage';
import { OwnerListingFormPage } from './pages/owner/OwnerListingFormPage';
import { OwnerRequestsPage } from './pages/owner/OwnerRequestsPage';
import { OwnerBookingsPage } from './pages/owner/OwnerBookingsPage';
import { OwnerProfilePage } from './pages/owner/OwnerProfilePage';

import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminApprovalsPage } from './pages/admin/AdminApprovalsPage';
import { AdminListingsPage } from './pages/admin/AdminListingsPage';
import { AdminListingFormPage } from './pages/admin/AdminListingFormPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminUserDetailPage } from './pages/admin/AdminUserDetailPage';
import { AdminRequestsPage } from './pages/admin/AdminRequestsPage';
import { AdminBookingsPage } from './pages/admin/AdminBookingsPage';
import { AdminCommissionsPage } from './pages/admin/AdminCommissionsPage';
import { AdminLogsPage } from './pages/admin/AdminLogsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

const AdminPendingContext = React.createContext<() => void>(() => {});

const AdminShell: React.FC = () => {
  const { isSuperAdmin } = useAuth();
  const [pendingCount, setPendingCount] = useState(0);

  const refreshPending = useCallback(async () => {
    if (!isSuperAdmin) return;
    const { count } = await supabase
      .from('apartments')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending_review');
    setPendingCount(count ?? 0);
  }, [isSuperAdmin]);

  useEffect(() => {
    refreshPending();
  }, [refreshPending]);

  return (
    <ProtectedRoute allowedRoles={['super_admin']}>
      <AdminPendingContext.Provider value={refreshPending}>
        <DashboardLayout mode="admin" pendingApprovalsCount={pendingCount} />
      </AdminPendingContext.Provider>
    </ProtectedRoute>
  );
};

const AdminApprovalsWrapper: React.FC = () => {
  const refreshPending = React.useContext(AdminPendingContext);
  return <AdminApprovalsPage onPendingChanged={refreshPending} />;
};

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public Marketplace */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/listings/:id" element={<ListingDetailPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />

              {/* Student Profile */}
              <Route
                path="/student/profile"
                element={
                  <ProtectedRoute allowedRoles={['student', 'super_admin']}>
                    <StudentProfilePage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Auth */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/auth/callback" element={<AuthCallbackPage />} />

            {/* Owner Dashboard */}
            <Route
              path="/owner"
              element={
                <ProtectedRoute allowedRoles={['owner', 'super_admin']}>
                  <DashboardLayout mode="owner" />
                </ProtectedRoute>
              }
            >
              <Route index element={<OwnerOverviewPage />} />
              <Route path="listings" element={<OwnerListingsPage />} />
              <Route path="listings/new" element={<OwnerListingFormPage />} />
              <Route path="listings/:id/edit" element={<OwnerListingFormPage />} />
              <Route path="requests" element={<OwnerRequestsPage />} />
              <Route path="bookings" element={<OwnerBookingsPage />} />
              <Route path="profile" element={<OwnerProfilePage />} />
            </Route>

            {/* Super Admin Dashboard */}
            <Route path="/admin" element={<AdminShell />}>
              <Route index element={<AdminOverviewPage />} />
              <Route path="approvals" element={<AdminApprovalsWrapper />} />
              <Route path="listings" element={<AdminListingsPage />} />
              <Route path="listings/new" element={<AdminListingFormPage />} />
              <Route path="listings/:id/edit" element={<AdminListingFormPage />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="users/:id" element={<AdminUserDetailPage />} />
              <Route path="requests" element={<AdminRequestsPage />} />
              <Route path="bookings" element={<AdminBookingsPage />} />
              <Route path="commissions" element={<AdminCommissionsPage />} />
              <Route path="logs" element={<AdminLogsPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
