import React from 'react';
import { Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import ClientJoinQueue from './components/ClientJoinQueue';
import ClientProtectedRoute from './components/ClientProtectedRoute';
import AdminQueue from './components/AdminQueue';
import ClientMenu from './pages/ClientMenu';
import ClientAuth from './pages/ClientAuth';
import WaitingLine from './pages/WaitingLine';
import HomePage from './pages/HomePage';
import DashboardAdmin from './pages/dashboardAdmin';
import LoginAdmin from './pages/loginAdmin';
import RegisterAdmin from './pages/RegisterAdmin';
import ManageMenu from './pages/ManageMenu';
import Statistics from './pages/Statistics';
import ProtectedRoute from './components/ProtectedRoute';

const AppRoutes = ({ clientNumber }) => {
  return (
    <Routes>
      {/* Routes Client */}
      <Route 
        path="/" 
        element={
          <>
            <HomePage />
          </>
        } 
      />
      <Route path="/client/auth" element={<ClientAuth />} />
      <Route 
        path="/menu" 
        element={
          <ClientProtectedRoute>
            <ClientMenu />
          </ClientProtectedRoute>
        } 
      />
      <Route 
        path="/rejoindre-file" 
        element={
          <ClientProtectedRoute>
            <ClientJoinQueue />
          </ClientProtectedRoute>
        } 
      />
      <Route path="/file-attente" element={<WaitingLine clientNumber={clientNumber} />} />
      
      {/* Routes Admin */}
      <Route 
        path="/admin/login" 
        element={<LoginAdmin />} 
      />
      <Route 
        path="/admin/register" 
        element={<RegisterAdmin />} 
      />
      <Route 
        path="/admin" 
        element={
          <ProtectedRoute>
            <DashboardAdmin />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/admin/menu" 
        element={
          <ProtectedRoute>
            <ManageMenu />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/admin/queue" 
        element={
          <ProtectedRoute>
            <AdminQueue />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/admin/statistics" 
        element={
          <ProtectedRoute>
            <Statistics />
          </ProtectedRoute>
        } 
      />
    </Routes>
  );
};

export default AppRoutes;