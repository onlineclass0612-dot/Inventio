import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';

export function AdminRoute() {
  const { isAdmin, isLoading } = useAuth();
  const toast = useToast();

  if (isLoading) return null;

  if (!isAdmin) {
    toast.error('Access denied. Administrator privileges required.');
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
