import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authService } from './auth.service.ts';
import { AuthContext } from './auth.context.ts';
import type { User } from './entities/user.entity.ts';
import type { LoginDto } from './dto/login.dto.ts';
import type { RegisterDto } from './dto/register.dto.ts';
import { hasToken, onUnauthorized, setToken } from '../common/http.ts';

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(hasToken);
    const [notice, setNotice] = useState('');

    const logout = useCallback(() => {
        setToken(null);
        setUser(null);
    }, []);

    const refreshUser = useCallback(async () => {
        setUser(await authService.me());
    }, []);

    useEffect(() => {
        onUnauthorized(() => {
            logout();
            setNotice('Your session has ended. Please sign in again.');
        });
    }, [logout]);

    useEffect(() => {
        if (!hasToken())
            return;
        let cancelled = false;
        authService.me().then(
            loaded => {
                if (!cancelled)
                    setUser(loaded);
            },
            () => {
                if (!cancelled)
                    logout();
            },
        ).finally(() => {
            if (!cancelled)
                setLoading(false);
        });
        return () => {
            cancelled = true;
        };
    }, [logout]);

    const login = useCallback(async (dto: LoginDto) => {
        const { access_token } = await authService.login(dto);
        setToken(access_token);
        try {
            await refreshUser();
            setNotice('');
        } catch (error) {
            logout();
            throw error;
        }
    }, [refreshUser, logout]);

    const register = useCallback(async (dto: RegisterDto) => {
        await authService.register(dto);
        await login({ email: dto.email, password: dto.password });
    }, [login]);

    const value = useMemo(() => ({ user, loading, notice, login, register, logout, refreshUser }), [user, loading, notice, login, register, logout, refreshUser]);

    return <AuthContext value={value}>{children}</AuthContext>;
}
