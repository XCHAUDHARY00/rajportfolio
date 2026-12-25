import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { api } from '../api/client';

export default function ProtectedRoute({ children }) {
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    if (!sessionStorage.getItem('admin_token')) {
      setStatus('signed-out');
      return;
    }
    const controller = new AbortController();
    api.get('/api/auth/session', { signal: controller.signal, timeout: 10000 })
      .then(({ status }) => setStatus(status === 204 ? 'verified' : 'signed-out'))
      .catch(() => {
        if (controller.signal.aborted) return;
        sessionStorage.removeItem('admin_token');
        setStatus('signed-out');
      });
    return () => controller.abort();
  }, []);

  if (status === 'checking') return <p role="status" className="p-6">Checking session…</p>;
  if (status !== 'verified') return <Navigate to="/admin/login" replace />;
  return children;
}
