import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './homepage';
import MySched from './mysched';
import Profile from './profile';
import Login from './login';
import Register from './register';
import ForgotPass from './forgotPass';
import Settings from './settings';
import NotFound from './NotFound';
import ProtectedRoute from "../../components/ProtectedRoute";

// Clears localStorage and redirects to login
function Logout() {
  localStorage.clear();
  return <Navigate to="/login" replace />;
}

// Also clears localStorage if user navigates to /register after being logged in
function RegisterAndLogout() {
  localStorage.clear();
  return <Register />;
}

function Routing() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/homepage" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/mysched" element={<ProtectedRoute><MySched /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/register" element={<RegisterAndLogout />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgotPass" element={<ForgotPass />} />
        <Route path="/reset-password" element={<ForgotPass />} />
        <Route path="/logout" element={<Logout />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default Routing;
