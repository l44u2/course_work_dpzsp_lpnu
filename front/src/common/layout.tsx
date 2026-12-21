import type { ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, MapPin, UserRound } from 'lucide-react';
import { useAuth } from '../auth/auth.context.ts';

export function Layout({ children }: { children: ReactNode }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const loginPath = location.pathname === '/login' || (location.pathname === '/' && !location.search)
        ? '/login'
        : `/login?next=${encodeURIComponent(location.pathname + location.search)}`;

    function signOut() {
        navigate('/');
        logout();
    }

    return (
        <>
            <header className="header">
                <div className="container header-inner">
                    <Link to="/" className="brand"><img src="/favicon.svg" alt="" />Hypemoments</Link>
                    <nav className="nav" aria-label="Main">
                        <NavLink to="/" end>Movies</NavLink>
                        <NavLink to="/reservations">My bookings</NavLink>
                        <NavLink to="/tickets">Tickets</NavLink>
                        {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
                    </nav>
                    <div className="account">
                        <span className="location"><MapPin size={16} /> Kyiv</span>
                        {user ? (
                            <>
                                <span className="username">{user.name}</span>
                                <button type="button" className="secondary" onClick={signOut} aria-label="Log out"><LogOut size={16} /><span>Log out</span></button>
                            </>
                        ) : (
                            <Link className="button" to={loginPath}><UserRound size={16} />Sign in</Link>
                        )}
                    </div>
                </div>
            </header>
            <main className="container">{children}</main>
        </>
    );
}
