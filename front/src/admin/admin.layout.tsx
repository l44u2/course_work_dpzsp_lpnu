import { Navigate, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/auth.context.ts';

export function AdminLayout() {
    const { user, loading } = useAuth();

    if (loading)
        return <p className="muted">Loading…</p>;
    if (!user)
        return <Navigate to="/login?next=%2Fadmin" replace />;
    if (user.role !== 'admin')
        return <p className="error">Admin access is required to view this page.</p>;

    return (
        <section className="admin">
            <h1>Admin</h1>
            <nav className="tabs">
                <NavLink to="movies">Movies</NavLink>
                <NavLink to="screenings">Screenings</NavLink>
                <NavLink to="halls">Halls</NavLink>
                <NavLink to="seats">Seats</NavLink>
                <NavLink to="reports">Reports</NavLink>
            </nav>
            <Outlet />
        </section>
    );
}
