import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './auth.context.ts';

export function RequireAuth() {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading)
        return <p className="muted">Loading…</p>;
    if (!user)
        return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
    return <Outlet />;
}
