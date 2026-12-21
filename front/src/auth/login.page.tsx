import { Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from './auth.context.ts';
import { AuthForm } from './auth-form.tsx';

export function LoginPage() {
    const { user, notice } = useAuth();
    const [params] = useSearchParams();
    const next = safePath(params.get('next'));

    if (user)
        return <Navigate to={next} replace />;

    return (
        <section className="narrow">
            <h1>Sign in</h1>
            <p className="muted">You can browse movies as a guest. Sign in to reserve seats and see your tickets.</p>
            {notice && <p className="notice">{notice}</p>}
            <div className="panel">
                <AuthForm />
            </div>
        </section>
    );
}

function safePath(value: string | null): string {
    return value && value.startsWith('/') && !value.startsWith('//') ? value : '/';
}
