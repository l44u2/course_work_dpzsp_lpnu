import { createContext, useContext } from 'react';
import type { User } from './entities/user.entity.ts';
import type { LoginDto } from './dto/login.dto.ts';
import type { RegisterDto } from './dto/register.dto.ts';

export interface AuthState {
    user: User | null;
    loading: boolean;
    notice: string;
    login(dto: LoginDto): Promise<void>;
    register(dto: RegisterDto): Promise<void>;
    logout(): void;
    refreshUser(): Promise<void>;
}

export const AuthContext = createContext<AuthState | null>(null);

export function useAuth(): AuthState {
    const auth = useContext(AuthContext);
    if (!auth)
        throw new Error('useAuth must be used inside AuthProvider');
    return auth;
}
