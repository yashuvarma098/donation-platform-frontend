import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CreateDonation from './pages/CreateDonation';
import MyDonations from './pages/MyDonations';
import NGODashboard from './pages/NGODashboard';
import NGOProfile from './pages/NGOProfile';
import AdminDashboard from './pages/AdminDashboard';
import KPIDashboard from './pages/KPIDashboard';
import Complaints from './pages/Complaints';
import ImpactPage from './pages/ImpactPage';
import NotFound from './pages/NotFound';

const AppLayout = () => {
  const { user } = useAuth();
  return (
    <>
      {user && <Navbar />}
      <Routes>
        {/* Public */}
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Donor */}
        <Route path="/dashboard/donor" element={
          <ProtectedRoute allowedRoles={['donor']}><Dashboard /></ProtectedRoute>
        } />
        <Route path="/create-donation" element={
          <ProtectedRoute allowedRoles={['donor']}><CreateDonation /></ProtectedRoute>
        } />
        <Route path="/my-donations" element={
          <ProtectedRoute allowedRoles={['donor']}><MyDonations /></ProtectedRoute>
        } />

        {/* NGO */}
        <Route path="/dashboard/ngo" element={
          <ProtectedRoute allowedRoles={['ngo']}><NGODashboard /></ProtectedRoute>
        } />
        <Route path="/ngo/profile" element={
          <ProtectedRoute allowedRoles={['ngo']}><NGOProfile /></ProtectedRoute>
        } />

        {/* Shared */}
        <Route path="/complaints" element={
          <ProtectedRoute allowedRoles={['donor', 'ngo']}><Complaints /></ProtectedRoute>
        } />
        <Route path="/impact" element={
          <ProtectedRoute allowedRoles={['donor', 'ngo', 'admin']}><ImpactPage /></ProtectedRoute>
        } />

        {/* Admin */}
        <Route path="/dashboard/admin" element={
          <ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>
        } />
        <Route path="/admin/kpis" element={
          <ProtectedRoute allowedRoles={['admin']}><KPIDashboard /></ProtectedRoute>
        } />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <AppLayout />
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;