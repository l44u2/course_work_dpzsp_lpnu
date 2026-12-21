import { useState, type FormEvent } from 'react';
import { useAuth } from './auth.context.ts';
import { useAction } from '../common/use-action.ts';

type Mode = 'login' | 'register';

export function AuthForm() {
    const { login, register } = useAuth();
    const { pending, error, run } = useAction();
    const [mode, setMode] = useState<Mode>('login');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        await run(() => mode === 'register' ? register({ name: name.trim(), email, password }) : login({ email, password }));
    }

    return (
        <form className="stack" onSubmit={submit}>
            <div className="tabs">
                <button type="button" className={mode === 'login' ? 'tab active' : 'tab'} onClick={() => setMode('login')}>Sign in</button>
                <button type="button" className={mode === 'register' ? 'tab active' : 'tab'} onClick={() => setMode('register')}>Create account</button>
            </div>
            {mode === 'register' && (
                <label>
                    Name
                    <input value={name} onChange={event => setName(event.target.value)} minLength={2} maxLength={100} required autoComplete="name" />
                </label>
            )}
            <label>
                Email
                <input type="email" value={email} onChange={event => setEmail(event.target.value)} required autoComplete="email" />
            </label>
            <label>
                Password
                <input type="password" value={password} onChange={event => setPassword(event.target.value)} minLength={mode === 'register' ? 8 : undefined} maxLength={72} required autoComplete={mode === 'register' ? 'new-password' : 'current-password'} />
            </label>
            {error && <p className="error">{error}</p>}
            <button type="submit" disabled={pending}>
                {pending ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Sign in'}
            </button>
        </form>
    );
}
