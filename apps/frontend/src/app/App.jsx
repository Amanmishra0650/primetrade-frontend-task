import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "../auth/AuthContext.jsx";
import ProtectedRoute from "../auth/ProtectedRoute.jsx";

import LoginPage from "../pages/LoginPage.jsx";
import RegisterPage from "../pages/RegisterPage.jsx";
import DashboardPage from "../pages/DashboardPage.jsx";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<div className="p-10">404</div>} />
      </Routes>
    </AuthProvider>
  );
}
