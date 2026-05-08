import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import Layout from './components/layout/Layout';

import LoginPage           from './pages/LoginPage';
import PendingApprovalPage from './pages/PendingApprovalPage';
import DashboardPage       from './pages/DashboardPage';
import EquipmentPage       from './pages/EquipmentPage';
import MapPage             from './pages/MapPage';
import InventoryPage       from './pages/InventoryPage';
import HRPage              from './pages/HRPage';
import SalesPage           from './pages/SalesPage';
import KeyCheckoutPage     from './pages/KeyCheckoutPage';
import AuditPage           from './pages/AuditPage';
import SettingsPage        from './pages/SettingsPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login"   element={<LoginPage />} />
          <Route path="/pending" element={<PendingApprovalPage />} />

          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard"  element={<DashboardPage />} />
            <Route path="/equipment"  element={<EquipmentPage />} />
            <Route path="/map"        element={<MapPage />} />
            <Route path="/inventory"  element={
              <ProtectedRoute roles={['Admin', 'SiteManager', 'SalesStaff']}>
                <InventoryPage />
              </ProtectedRoute>
            } />
            <Route path="/hr"         element={
              <ProtectedRoute roles={['Admin', 'HRStaff', 'SiteManager']}>
                <HRPage />
              </ProtectedRoute>
            } />
            <Route path="/sales"      element={
              <ProtectedRoute roles={['Admin', 'SalesStaff']}>
                <SalesPage />
              </ProtectedRoute>
            } />
            <Route path="/checkouts"  element={<KeyCheckoutPage />} />
            <Route path="/audit"      element={
              <ProtectedRoute roles={['Admin']}>
                <AuditPage />
              </ProtectedRoute>
            } />
            <Route path="/settings"   element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
